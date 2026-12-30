/**
 * Flow Canvas Engine
 * Coordinates continuous Catmull-Rom path routing, viewport landmarks,
 * sketch waypoint injection, scroll milestone latching, and 60fps canvas rendering.
 */

import { sampleSpline } from './spline.js';
import { getSketchPointsForStage } from './sketches.js';

export function initFlowCanvas() {
  const flowCanvas = document.getElementById('flow-line-canvas');
  if (!flowCanvas) return;

  const ctx = flowCanvas.getContext('2d');
  let width = 0;
  let height = 0;
  let isMobile = false;
  let strokeColor = '#d97706';
  let cachedHeaderBottom = 0;
  let cachedFooterTopPage = Infinity;
  let animationFrameId = null;
  let pathPoints = [];
  let pathDistances = [];
  let totalPathLength = 0;

  let targetHeadDist = 0;
  let currentHeadDist = 0;
  let lastTime = performance.now();
  let isUserScrolling = false;
  let scrollTimeout = null;
  let currentSegLen = 850;
  let needsRedraw = true;
  let lastRenderedScrollY = -1;
  let lastRenderedScrollX = -1;
  let lastRenderedHeadDist = -1;
  let lastRenderedSegLen = -1;
  let lastDrawBounds = null;

  let sketchMilestones = [];
  let scrollMilestones = [];

  const siteHeaderEl = document.querySelector('.site-header');
  const siteFooterEl = document.querySelector('.site-footer');

  function updateThemeColor() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    strokeColor = isDark ? '#f59e0b' : '#d97706';
  }
  updateThemeColor();

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    return; // Respect reduced motion preference; canvas is hidden via CSS
  }

  // Image frame trace (when cover image is present)
  function getImageFramePoints(rect) {
    const pad = 12;
    const x1 = rect.left - pad;
    const y1 = rect.top - pad;
    const x2 = rect.right + pad;
    const y2 = rect.bottom + pad;
    return [
      { x: x1, y: y1 },
      { x: x2, y: y1 },
      { x: x2, y: y2 },
      { x: x1, y: y2 },
      { x: x1, y: y1 + 30 }
    ];
  }

  // Lead-in for a line arriving from the right at a sketch that starts on its left:
  // pass above the sketch and come down beside it, so that the line never crosses the drawing
  function getOverheadLeadIn(sketchPts, isMobile) {
    const gap = isMobile ? 14 : 24;
    const run = isMobile ? 18 : 35;
    const xs = sketchPts.map(p => p.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const overY = Math.min(...sketchPts.map(p => p.y)) - gap;

    // Arrive along the direction in which the sketch starts
    const pStart = sketchPts[0];
    const pNext = sketchPts[Math.min(sketchPts.length - 1, 3)];
    const inDx = pNext.x - pStart.x;
    const inDy = pNext.y - pStart.y;
    const inLen = Math.hypot(inDx, inDy) || 1;
    const approach = { x: pStart.x - (inDx / inLen) * run, y: pStart.y - (inDy / inLen) * run };

    const points = [{ x: maxX, y: overY }];
    if (approach.y - overY > gap * 2) {
      const sideX = Math.min(minX, approach.x) - gap * 0.5;
      points.push({ x: sideX + gap, y: overY });
      points.push({ x: sideX, y: overY + gap });
      points.push({ x: sideX, y: approach.y - gap });
    }
    points.push(approach);
    return points;
  }

  // Helper to get element bounds in page coordinates
  function getPageBounds(el) {
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const scrollY = window.scrollY || window.pageYOffset;
    const scrollX = window.scrollX || window.pageXOffset;
    return {
      top: rect.top + scrollY,
      bottom: rect.bottom + scrollY,
      left: rect.left + scrollX,
      right: rect.right + scrollX,
      width: rect.width,
      height: rect.height,
      centerX: rect.left + scrollX + rect.width * 0.5,
      centerY: rect.top + scrollY + rect.height * 0.5
    };
  }

  // Build the complete continuous path
  function buildPath() {
    const winW = window.innerWidth;
    const isMobile = winW < 800;

    const heroHeader = document.querySelector('.hero-flow-header, .blog-flow-header');
    const heroActions = document.querySelector('.hero-monolith-actions, .blog-flow-actions, .blog-category-filter-bar');
    const clearingHero = document.querySelector('.line-clearing-hero');
    const postElements = Array.from(document.querySelectorAll('.flow-post-entry'));
    const aboutSection = document.getElementById('about');
    const paginationNav = document.querySelector('.flow-pagination, nav[aria-label="Pagination"]');
    const archiveBar = document.querySelector('.flow-archive-bar');
    const sectionHeader = document.querySelector('.flow-section-header');
    const categoryMatrix = document.querySelector('.category-matrix-panel, .category-matrix-section');
    const siteFooter = document.querySelector('.site-footer');

    const heroBounds = getPageBounds(heroHeader);
    const actionsBounds = getPageBounds(heroActions);
    const clearingHeroBounds = getPageBounds(clearingHero);
    const aboutBounds = getPageBounds(aboutSection);
    const sectionHeaderBounds = getPageBounds(sectionHeader);
    const footerBounds = getPageBounds(siteFooter);
    cachedHeaderBottom = siteHeaderEl ? Math.max(0, siteHeaderEl.getBoundingClientRect().bottom) : 0;
    cachedFooterTopPage = footerBounds ? footerBounds.top : Infinity;

    const waypoints = [];
    const recordedSketches = [];

    const onAsyncSketchLoaded = () => {
      buildPath();
      // The placeholder's distances are stale now: without this, the sketch stays incomplete until the next scroll
      targetHeadDist = getTargetDistForScroll(window.scrollY || window.pageYOffset);
      requestRender(true);
    };

    // 1. Multi-Post Index / Blog List Page / Category Flow Page
    if (postElements.length > 0) {
      const categoryStage = document.querySelector('.category-sketch-stage');
      const categoryImgCard = document.querySelector('.category-image-card');
      const catStageBounds = getPageBounds(categoryStage);

      if (catStageBounds) {
        // Category Flow Page Header
        if (isMobile) {
          waypoints.push({ x: winW + 15, y: 10 });
          waypoints.push({ x: winW * 0.90, y: 35 });
        } else {
          waypoints.push({ x: winW + 25, y: 15 });
          waypoints.push({ x: winW * 0.86, y: 45 });
        }

        if (categoryImgCard) {
          const catImgBounds = getPageBounds(categoryImgCard);
          if (catImgBounds) {
            const framePts = getImageFramePoints(catImgBounds);
            if (framePts.length > 0) {
              const pStart = framePts[0];
              const pNext = framePts[1];
              const inDx = pNext.x - pStart.x;
              const inDy = pNext.y - pStart.y;
              const inLen = Math.hypot(inDx, inDy) || 1;
              waypoints.push({ x: pStart.x - (inDx / inLen) * 35, y: pStart.y - (inDy / inLen) * 35 });
              waypoints.push(...framePts);

              const pLast = framePts[framePts.length - 1];
              const pPrev = framePts[framePts.length - 2];
              const outDx = pLast.x - pPrev.x;
              const outDy = pLast.y - pPrev.y;
              const outLen = Math.hypot(outDx, outDy) || 1;
              waypoints.push({ x: pLast.x + (outDx / outLen) * 30, y: pLast.y + (outDy / outLen) * 30 });
              waypoints.push({ x: pLast.x + (outDx / outLen) * 65, y: pLast.y + (outDy / outLen) * 65 });

              recordedSketches.push({
                isCategory: true,
                postIndex: -1,
                startPt: pStart,
                endPt: pLast,
                isImage: true
              });
            }
          }
        } else {
          const maxW = catStageBounds.width * (isMobile ? 0.65 : 0.75);
          const maxH = catStageBounds.height * (isMobile ? 0.65 : 0.72);
          const sketchPts = getSketchPointsForStage(categoryStage, maxW, maxH, onAsyncSketchLoaded, getPageBounds);

          if (sketchPts.length > 0) {
            const pStart = sketchPts[0];
            waypoints.push(...getOverheadLeadIn(sketchPts, isMobile));
            waypoints.push(...sketchPts);

            const pLast = sketchPts[sketchPts.length - 1];
            const pPrev = sketchPts[Math.max(0, sketchPts.length - 4)];
            const outDx = pLast.x - pPrev.x;
            const outDy = pLast.y - pPrev.y;
            const outLen = Math.hypot(outDx, outDy) || 1;
            const dirX = outDx / outLen;
            const dirY = outDy / outLen;
            waypoints.push({ x: pLast.x + dirX * 30, y: pLast.y + dirY * 30 });
            waypoints.push({ x: pLast.x + dirX * 65, y: pLast.y + dirY * 65 });

            recordedSketches.push({
              isCategory: true,
              postIndex: -1,
              startPt: pStart,
              endPt: pLast,
              isImage: false
            });
          }
        }

        // Hero Clearing
        if (clearingHeroBounds) {
          const firstPost = postElements[0];
          const firstStage = firstPost ? firstPost.querySelector('.flow-sketch-stage') : null;
          const firstStageBounds = getPageBounds(firstStage);

          if (isMobile) {
            waypoints.push({ x: winW * 0.75, y: clearingHeroBounds.centerY - 20 });
            waypoints.push({ x: winW * 0.50, y: clearingHeroBounds.centerY + 20 });
          } else {
            waypoints.push({ x: winW * 0.70, y: clearingHeroBounds.centerY - 20 });
            waypoints.push({ x: winW * 0.45, y: clearingHeroBounds.centerY + 15 });
            if (firstStageBounds) {
              waypoints.push({ x: firstStageBounds.centerX, y: clearingHeroBounds.centerY + 45 });
            }
          }
        }
      } else {
        // Entry at top
        if (isMobile) {
          waypoints.push({ x: winW + 15, y: 10 });
          waypoints.push({ x: winW * 0.90, y: 35 });
          waypoints.push({ x: winW * 0.94, y: heroBounds ? heroBounds.top + 40 : 120 });
          waypoints.push({ x: winW * 0.88, y: heroBounds ? heroBounds.bottom - 10 : 240 });
        } else {
          waypoints.push({ x: winW + 25, y: 15 });
          waypoints.push({ x: winW * 0.86, y: 45 });
          if (heroBounds) {
            waypoints.push({ x: Math.min(winW - 50, heroBounds.right + 60), y: heroBounds.top + 40 });
            waypoints.push({ x: Math.min(winW - 60, heroBounds.right + 25), y: heroBounds.bottom + 10 });
          } else {
            waypoints.push({ x: winW * 0.85, y: 180 });
          }
        }

        if (actionsBounds) {
          if (isMobile) {
            waypoints.push({ x: winW * 0.92, y: actionsBounds.centerY });
          } else {
            waypoints.push({ x: Math.min(winW - 50, actionsBounds.right + 45), y: actionsBounds.centerY + 10 });
          }
        }

        if (sectionHeaderBounds) {
          if (isMobile) {
            waypoints.push({ x: winW * 0.90, y: sectionHeaderBounds.centerY });
          } else {
            waypoints.push({ x: Math.min(winW - 60, sectionHeaderBounds.right + 60), y: sectionHeaderBounds.centerY });
          }
        }

        if (clearingHeroBounds) {
          const firstPost = postElements[0];
          const firstStage = firstPost ? firstPost.querySelector('.flow-sketch-stage') : null;
          const firstStageBounds = getPageBounds(firstStage);

          if (isMobile) {
            waypoints.push({ x: winW * 0.75, y: clearingHeroBounds.centerY - 20 });
            waypoints.push({ x: winW * 0.50, y: clearingHeroBounds.centerY + 20 });
          } else {
            waypoints.push({ x: winW * 0.75, y: clearingHeroBounds.centerY - 20 });
            waypoints.push({ x: winW * 0.48, y: clearingHeroBounds.centerY + 15 });
            if (firstStageBounds) {
              waypoints.push({ x: firstStageBounds.centerX, y: clearingHeroBounds.centerY + 45 });
            }
          }
        }
      }

      // Iterate over each post
      postElements.forEach((postEl, index) => {
        const clearingEl = document.getElementById(`clearing-${index}`) || 
          (index > 0 && postEl.previousElementSibling && postEl.previousElementSibling.classList.contains('line-clearing-mid') ? postEl.previousElementSibling : null);

        if (clearingEl) {
          const clrBounds = getPageBounds(clearingEl);
          if (clrBounds) {
            const midY = clrBounds.centerY;
            const isReverse = postEl.classList.contains('flow-post-reverse');
            if (isMobile) {
              waypoints.push({ x: winW * 0.88, y: midY - 25 });
              waypoints.push({ x: winW * 0.55, y: midY + 10 });
              waypoints.push({ x: winW * 0.70, y: midY + 45 });
            } else {
              if (isReverse) {
                waypoints.push({ x: winW * 0.32, y: midY - 25 });
                waypoints.push({ x: winW * 0.54, y: midY + 20 });
                waypoints.push({ x: winW * 0.74, y: midY - 15 });
              } else {
                waypoints.push({ x: winW * 0.74, y: midY - 25 });
                waypoints.push({ x: winW * 0.50, y: midY + 20 });
                waypoints.push({ x: winW * 0.32, y: midY - 15 });
              }
            }
          }
        }

        const stageEl = postEl.querySelector('.flow-sketch-stage');
        const imgCard = postEl.querySelector('.flow-image-card');
        const stageBounds = getPageBounds(stageEl);
        const postBounds = getPageBounds(postEl);

        if (stageBounds) {
          if (imgCard) {
            const imgBounds = getPageBounds(imgCard);
            if (imgBounds) {
              const framePts = getImageFramePoints(imgBounds);
              if (framePts.length > 0) {
                const pStart = framePts[0];
                const pNext = framePts[1];
                const inDx = pNext.x - pStart.x;
                const inDy = pNext.y - pStart.y;
                const inLen = Math.hypot(inDx, inDy) || 1;
                waypoints.push({ x: pStart.x - (inDx / inLen) * 35, y: pStart.y - (inDy / inLen) * 35 });
                waypoints.push(...framePts);

                const pLast = framePts[framePts.length - 1];
                const pPrev = framePts[framePts.length - 2];
                const outDx = pLast.x - pPrev.x;
                const outDy = pLast.y - pPrev.y;
                const outLen = Math.hypot(outDx, outDy) || 1;
                waypoints.push({ x: pLast.x + (outDx / outLen) * 30, y: pLast.y + (outDy / outLen) * 30 });
                waypoints.push({ x: pLast.x + (outDx / outLen) * 65, y: pLast.y + (outDy / outLen) * 65 });

                recordedSketches.push({
                  postIndex: index,
                  startPt: pStart,
                  endPt: pLast,
                  isImage: true
                });
              }
            }
          } else {
            const maxW = stageBounds.width * (isMobile ? 0.65 : 0.75);
            const maxH = stageBounds.height * (isMobile ? 0.65 : 0.72);
            const sketchPts = getSketchPointsForStage(stageEl, maxW, maxH, onAsyncSketchLoaded, getPageBounds);

            if (sketchPts.length > 0) {
              const pStart = sketchPts[0];
              const pNext = sketchPts[Math.min(sketchPts.length - 1, 3)];
              const inDx = pNext.x - pStart.x;
              const inDy = pNext.y - pStart.y;
              const inLen = Math.hypot(inDx, inDy) || 1;
              waypoints.push({ x: pStart.x - (inDx / inLen) * 35, y: pStart.y - (inDy / inLen) * 35 });
              waypoints.push(...sketchPts);

              const pLast = sketchPts[sketchPts.length - 1];
              const pPrev = sketchPts[Math.max(0, sketchPts.length - 4)];
              const outDx = pLast.x - pPrev.x;
              const outDy = pLast.y - pPrev.y;
              const outLen = Math.hypot(outDx, outDy) || 1;
              const dirX = outDx / outLen;
              const dirY = outDy / outLen;
              waypoints.push({ x: pLast.x + dirX * 30, y: pLast.y + dirY * 30 });
              waypoints.push({ x: pLast.x + dirX * 65, y: pLast.y + dirY * 65 });

              recordedSketches.push({
                postIndex: index,
                startPt: pStart,
                endPt: pLast,
                isImage: false
              });
            }
          }

          if (isMobile) {
            waypoints.push({ x: Math.min(winW - 12, winW * 0.95), y: stageBounds.bottom + 10 });
            if (postBounds) {
              waypoints.push({ x: Math.min(winW - 10, winW * 0.96), y: postBounds.bottom - 20 });
            }
          }
        }
      });

      if (archiveBar) {
        const archBounds = getPageBounds(archiveBar);
        if (archBounds) {
          if (isMobile) {
            waypoints.push({ x: winW * 0.88, y: archBounds.centerY });
          } else {
            waypoints.push({ x: Math.min(winW - 50, archBounds.right + 50), y: archBounds.centerY });
          }
        }
      }

      if (paginationNav) {
        const navBounds = getPageBounds(paginationNav);
        if (navBounds) {
          if (isMobile) {
            waypoints.push({ x: Math.min(winW - 10, winW * 0.94), y: navBounds.centerY });
          } else {
            const navGutterX = Math.min(winW - 12, Math.max(navBounds.right + 14, Math.min(winW - 35, navBounds.right + 45)));
            waypoints.push({ x: navGutterX, y: navBounds.centerY });
            waypoints.push({ x: navGutterX, y: navBounds.bottom + 20 });
          }
        }
      }

      if (aboutBounds) {
        const dossierPanel = aboutSection ? (aboutSection.querySelector('.dossier-panel') || aboutSection) : null;
        const panelBounds = getPageBounds(dossierPanel) || aboutBounds;
        if (isMobile) {
          waypoints.push({ x: Math.min(winW - 10, winW * 0.95), y: panelBounds.top });
          waypoints.push({ x: Math.min(winW - 10, winW * 0.95), y: panelBounds.bottom });
        } else {
          const aboutGutterX = Math.min(winW - 12, Math.max(panelBounds.right + 16, Math.min(winW - 35, panelBounds.right + 40)));
          waypoints.push({ x: aboutGutterX, y: panelBounds.top + 30 });
          waypoints.push({ x: aboutGutterX, y: panelBounds.bottom - 20 });
        }
      }

      if (categoryMatrix) {
        const matrixBounds = getPageBounds(categoryMatrix);
        if (matrixBounds) {
          if (isMobile) {
            waypoints.push({ x: Math.min(winW - 10, winW * 0.95), y: matrixBounds.centerY });
            waypoints.push({ x: Math.min(winW - 10, winW * 0.95), y: matrixBounds.bottom });
          } else {
            const matrixGutterX = Math.min(winW - 10, Math.max(matrixBounds.right + 14, Math.min(winW - 24, matrixBounds.right + 30)));
            waypoints.push({ x: matrixGutterX, y: matrixBounds.top + 20 });
            waypoints.push({ x: matrixGutterX, y: matrixBounds.bottom });
          }
        }
      }
    } 
    // 2. Singular Blog Post Page
    else if (document.querySelector('.single-article-flow, .single-sketch-stage, .single-image-stage, article.h-entry')) {
      const singleTitle = document.querySelector('.post-title');
      const metaBar = document.querySelector('.post-meta-bar');
      const singleStage = document.querySelector('.single-sketch-stage, #single-sketch-stage');
      const singleImageCard = document.querySelector('.single-image-card, #single-image-card');
      const proseEl = document.querySelector('.prose');
      const postNav = document.querySelector('.post-navigation');
      const alertOld = document.querySelector('.alert-old-post');
      const webmentions = document.querySelector('.webmentions-section');

      const titleBounds = getPageBounds(singleTitle);
      const metaBounds = getPageBounds(metaBar);

      const containerEl = document.querySelector('.single-article-flow, .container-narrow');
      const containerBounds = getPageBounds(containerEl);
      const gutterX = containerBounds ? Math.min(winW - 35, containerBounds.right + 35) : Math.min(winW - 35, winW * 0.90);

      if (isMobile) {
        waypoints.push({ x: winW + 15, y: 15 });
        waypoints.push({ x: winW * 0.90, y: 40 });
        if (titleBounds) waypoints.push({ x: winW * 0.93, y: titleBounds.top + 10 });
        if (metaBounds) waypoints.push({ x: winW * 0.88, y: metaBounds.centerY });
      } else {
        waypoints.push({ x: winW + 25, y: 20 });
        waypoints.push({ x: Math.min(winW - 20, gutterX + 15), y: 45 });
        if (titleBounds) waypoints.push({ x: gutterX, y: titleBounds.centerY });
        if (metaBounds) waypoints.push({ x: gutterX, y: metaBounds.centerY });
      }

      if (singleStage) {
        const stageBounds = getPageBounds(singleStage);
        if (stageBounds) {
          const maxW = stageBounds.width * (isMobile ? 0.70 : 0.60);
          const maxH = stageBounds.height * (isMobile ? 0.70 : 0.68);
          const sketchPts = getSketchPointsForStage(singleStage, maxW, maxH, onAsyncSketchLoaded, getPageBounds);

          if (sketchPts.length > 0) {
            const pStart = sketchPts[0];
            waypoints.push({ x: isMobile ? winW - 15 : gutterX, y: stageBounds.top - 15 });
            waypoints.push(...getOverheadLeadIn(sketchPts, isMobile));
            waypoints.push(...sketchPts);

            const pLast = sketchPts[sketchPts.length - 1];
            if (isMobile) {
              waypoints.push({ x: Math.min(winW - 20, pLast.x + 25), y: pLast.y + 15 });
              waypoints.push({ x: winW * 0.88, y: stageBounds.bottom + 25 });
              waypoints.push({ x: winW + 25, y: stageBounds.bottom + 50 });
            } else {
              waypoints.push({ x: Math.min(stageBounds.right - 25, Math.max(pLast.x + 25, (stageBounds.right + pLast.x) * 0.5)), y: pLast.y + 15 });
              waypoints.push({ x: stageBounds.right - 10, y: stageBounds.bottom - 15 });
              waypoints.push({ x: gutterX, y: stageBounds.bottom + 20 });
            }

            recordedSketches.push({
              postIndex: 0,
              startPt: pStart,
              endPt: pLast,
              isImage: false
            });
          }
        }
      } else if (singleImageCard) {
        const imgBounds = getPageBounds(singleImageCard);
        if (imgBounds) {
          const topY = imgBounds.top;
          const botY = imgBounds.bottom;
          const cardR = imgBounds.right;
          const imgGutterX = isMobile ? winW - 15 : Math.min(winW - 35, cardR + 32);

          waypoints.push({ x: imgGutterX, y: topY - 30 });

          const framePts = [
            { x: cardR + 10, y: topY + 8 },
            { x: cardR + 14, y: imgBounds.centerY },
            { x: cardR + 8, y: botY - 12 },
            { x: imgGutterX, y: botY + 25 }
          ];

          const pStart = framePts[0];
          waypoints.push(...framePts);

          if (isMobile) {
            waypoints.push({ x: winW * 0.88, y: botY + 50 });
            waypoints.push({ x: winW + 25, y: botY + 75 });
          } else {
            waypoints.push({ x: imgGutterX + 5, y: botY + 55 });
          }

          const pLast = framePts[framePts.length - 1];
          recordedSketches.push({
            postIndex: 0,
            startPt: pStart,
            endPt: pLast,
            isImage: true
          });
        }
      }

      if (!isMobile && proseEl) {
        const proseBounds = getPageBounds(proseEl);
        if (proseBounds) {
          const proseGutterX = Math.min(winW - 12, Math.max(proseBounds.right + 14, Math.min(winW - 35, proseBounds.right + 45)));
          const rawLandmarks = Array.from(proseEl.querySelectorAll('h2, h3, blockquote, .code-block-wrapper, pre'));
          if (alertOld) rawLandmarks.unshift(alertOld);

          const landmarks = [];
          let lastY = proseBounds.top;
          rawLandmarks.forEach(el => {
            const b = getPageBounds(el);
            if (b && b.centerY > lastY + 220) {
              landmarks.push(b);
              lastY = b.centerY;
            }
          });

          if (landmarks.length < 3) {
            const totalSpan = Math.max(400, proseBounds.bottom - proseBounds.top);
            const count = Math.max(3, Math.floor(totalSpan / 450));
            for (let i = 1; i <= count; i++) {
              const y = proseBounds.top + (totalSpan * i) / (count + 1);
              landmarks.push({ centerY: y });
            }
            landmarks.sort((a, b) => a.centerY - b.centerY);
          }

          landmarks.forEach((lm, idx) => {
            const offset = (idx % 2 === 0 ? 10 : -6);
            const x = Math.min(winW - 10, Math.max(proseBounds.right + 10, proseGutterX + offset));
            waypoints.push({ x, y: lm.centerY });
          });
        }
      }

      if (!isMobile) {
        if (webmentions) {
          const wmBounds = getPageBounds(webmentions);
          if (wmBounds) {
            const wmGutterX = Math.min(winW - 12, Math.max(wmBounds.right + 14, Math.min(winW - 35, wmBounds.right + 35)));
            waypoints.push({ x: wmGutterX, y: wmBounds.centerY });
          }
        }

        if (postNav) {
          const navBounds = getPageBounds(postNav);
          if (navBounds) {
            const navGutterX = Math.min(winW - 12, Math.max(navBounds.right + 14, Math.min(winW - 35, navBounds.right + 35)));
            waypoints.push({ x: navGutterX, y: navBounds.top });
            waypoints.push({ x: navGutterX, y: navBounds.bottom });
          }
        }
      }
    }
    // 3. Taxonomy Term Category Page
    else if (document.querySelector('.taxonomy-flow-section, .taxonomy-sketch-stage')) {
      const taxStage = document.querySelector('.taxonomy-sketch-stage');
      const postsGrid = document.querySelector('.posts-grid');

      if (isMobile) {
        waypoints.push({ x: winW + 15, y: 15 });
        waypoints.push({ x: winW * 0.90, y: 40 });
      } else {
        waypoints.push({ x: winW + 25, y: 20 });
        waypoints.push({ x: winW * 0.88, y: 55 });
      }

      if (taxStage) {
        const stageBounds = getPageBounds(taxStage);
        if (stageBounds) {
          const maxW = stageBounds.width * (isMobile ? 0.70 : 0.65);
          const maxH = stageBounds.height * (isMobile ? 0.70 : 0.70);
          const sketchPts = getSketchPointsForStage(taxStage, maxW, maxH, onAsyncSketchLoaded, getPageBounds);
          if (sketchPts.length > 0) {
            const pStart = sketchPts[0];
            const pNext = sketchPts[Math.min(sketchPts.length - 1, 3)];
            const inDx = pNext.x - pStart.x;
            const inDy = pNext.y - pStart.y;
            const inLen = Math.hypot(inDx, inDy) || 1;
            waypoints.push({ x: pStart.x - (inDx / inLen) * 35, y: pStart.y - (inDy / inLen) * 35 });
            waypoints.push(...sketchPts);

            const pLast = sketchPts[sketchPts.length - 1];
            const pPrev = sketchPts[Math.max(0, sketchPts.length - 4)];
            const outDx = pLast.x - pPrev.x;
            const outDy = pLast.y - pPrev.y;
            const outLen = Math.hypot(outDx, outDy) || 1;
            waypoints.push({ x: pLast.x + (outDx / outLen) * 30, y: pLast.y + (outDy / outLen) * 30 });
            waypoints.push({ x: pLast.x + (outDx / outLen) * 65, y: pLast.y + (outDy / outLen) * 65 });

            recordedSketches.push({
              postIndex: 0,
              startPt: pStart,
              endPt: pLast,
              isImage: false
            });
          }
        }
      }

      if (postsGrid) {
        const gridBounds = getPageBounds(postsGrid);
        if (gridBounds) {
          waypoints.push({ x: isMobile ? winW * 0.94 : Math.min(winW - 40, gridBounds.right + 40), y: gridBounds.top + 50 });
          waypoints.push({ x: isMobile ? winW * 0.88 : Math.min(winW - 50, gridBounds.right + 25), y: gridBounds.centerY });
          waypoints.push({ x: isMobile ? winW * 0.92 : Math.min(winW - 40, gridBounds.right + 40), y: gridBounds.bottom - 40 });
        }
      }
    }
    // 4. Standalone Pages (e.g. Imprint)
    else if (document.querySelector('.page-flow-article, .page-sketch-stage')) {
      const pageStage = document.querySelector('.page-sketch-stage');
      const proseEl = document.querySelector('.prose');

      if (isMobile) {
        waypoints.push({ x: winW + 15, y: 15 });
        waypoints.push({ x: winW * 0.90, y: 40 });
      } else {
        waypoints.push({ x: winW + 25, y: 20 });
        waypoints.push({ x: winW * 0.88, y: 55 });
      }

      if (pageStage) {
        const stageBounds = getPageBounds(pageStage);
        if (stageBounds) {
          const maxW = stageBounds.width * (isMobile ? 0.70 : 0.65);
          const maxH = stageBounds.height * (isMobile ? 0.70 : 0.70);
          const sketchPts = getSketchPointsForStage(pageStage, maxW, maxH, onAsyncSketchLoaded, getPageBounds);
          if (sketchPts.length > 0) {
            const pStart = sketchPts[0];
            const pNext = sketchPts[Math.min(sketchPts.length - 1, 3)];
            const inDx = pNext.x - pStart.x;
            const inDy = pNext.y - pStart.y;
            const inLen = Math.hypot(inDx, inDy) || 1;
            waypoints.push({ x: pStart.x - (inDx / inLen) * 35, y: pStart.y - (inDy / inLen) * 35 });
            waypoints.push(...sketchPts);

            const pLast = sketchPts[sketchPts.length - 1];
            const pPrev = sketchPts[Math.max(0, sketchPts.length - 4)];
            const outDx = pLast.x - pPrev.x;
            const outDy = pLast.y - pPrev.y;
            const outLen = Math.hypot(outDx, outDy) || 1;
            waypoints.push({ x: pLast.x + (outDx / outLen) * 30, y: pLast.y + (outDy / outLen) * 30 });
            waypoints.push({ x: pLast.x + (outDx / outLen) * 65, y: pLast.y + (outDy / outLen) * 65 });

            recordedSketches.push({
              postIndex: 0,
              startPt: pStart,
              endPt: pLast,
              isImage: false
            });
          }
        }
      }

      if (proseEl) {
        const proseBounds = getPageBounds(proseEl);
        if (proseBounds) {
          waypoints.push({ x: isMobile ? winW * 0.94 : Math.min(winW - 35, proseBounds.right + 40), y: proseBounds.centerY });
          waypoints.push({ x: isMobile ? winW * 0.88 : Math.min(winW - 40, proseBounds.right + 25), y: proseBounds.bottom - 20 });
        }
      }
    }

    // Exit trail: tuck smoothly behind the footer without crossing content
    const lastWp = waypoints[waypoints.length - 1];
    if (lastWp) {
      if (lastWp.x <= winW && footerBounds) {
        const exitY = Math.max(lastWp.y + 80, footerBounds.top + 90);
        waypoints.push({ x: lastWp.x, y: exitY });
      } else {
        waypoints.push({ x: lastWp.x, y: lastWp.y + 120 });
      }
    }

    // Sample into dense points
    pathPoints = sampleSpline(waypoints, 6);

    // Precalculate cumulative distances
    pathDistances = [0];
    totalPathLength = 0;
    for (let i = 1; i < pathPoints.length; i++) {
      const dx = pathPoints[i].x - pathPoints[i - 1].x;
      const dy = pathPoints[i].y - pathPoints[i - 1].y;
      totalPathLength += Math.hypot(dx, dy);
      pathDistances.push(totalPathLength);
    }

    // Identify milestone indices and distances along the path
    function findPathIndexNear(pt, startFrom = 0) {
      let bestIdx = startFrom;
      let minDist = Infinity;
      for (let i = startFrom; i < pathPoints.length; i++) {
        const dx = pathPoints[i].x - pt.x;
        const dy = pathPoints[i].y - pt.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < minDist) {
          minDist = d2;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    sketchMilestones = [];
    let searchStartIdx = 0;
    recordedSketches.forEach(rec => {
      const iStart = findPathIndexNear(rec.startPt, searchStartIdx);
      const iEnd = findPathIndexNear(rec.endPt, iStart);
      searchStartIdx = Math.max(searchStartIdx, iEnd);
      sketchMilestones.push({
        isCategory: !!rec.isCategory,
        postIndex: rec.postIndex,
        startDist: pathDistances[iStart] || 0,
        endDist: pathDistances[iEnd] || 0,
        isImage: rec.isImage
      });
    });

    // Calculate scroll milestones to latch drawings while reader is viewing posts
    const vh = window.innerHeight;
    const docHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight || 0);
    const scrollMax = Math.max(1, docHeight - vh);
    const heroExitDist = isMobile ? 80 : 180;

    const catMs = sketchMilestones.find(m => m.isCategory);

    let lastScroll = 0;
    let lastDist = heroExitDist;

    if (catMs) {
      const topDist = catMs.endDist + 15;
      scrollMilestones = [
        { scrollY: 0, dist: topDist }
      ];
      const categoryStage = document.querySelector('.category-sketch-stage');
      const catStageBounds = getPageBounds(categoryStage);
      if (catStageBounds) {
        const catDwellScroll = Math.max(50, catStageBounds.bottom - vh * 0.4);
        scrollMilestones.push({ scrollY: catDwellScroll, dist: topDist });
        lastScroll = catDwellScroll;
      }
      lastDist = topDist;
    } else {
      scrollMilestones = [
        { scrollY: 0, dist: heroExitDist }
      ];
    }

    if (postElements.length > 0) {
      postElements.forEach((postEl, index) => {
        const postBounds = getPageBounds(postEl);
        const stageEl = postEl.querySelector('.flow-sketch-stage');
        const stageBounds = getPageBounds(stageEl);
        const ms = sketchMilestones.find(m => m.postIndex === index);

        if (postBounds && ms) {
          const rawEnter = stageBounds ? Math.max(0, stageBounds.top - vh * 0.75) : Math.max(0, postBounds.top - vh * 0.75);
          const enterScroll = Math.max(lastScroll + 20, rawEnter);
          const centerScroll = Math.max(enterScroll + 40, postBounds.centerY - vh * 0.5);
          const exitScroll = Math.max(centerScroll + 60, postBounds.bottom - vh * 0.52);

          const startD = Math.max(lastDist + 10, ms.startDist);
          const endD = Math.max(startD + 20, ms.endDist + 15);

          scrollMilestones.push({ scrollY: enterScroll, dist: startD });
          scrollMilestones.push({ scrollY: centerScroll, dist: endD });
          scrollMilestones.push({ scrollY: exitScroll, dist: endD });

          lastScroll = exitScroll;
          lastDist = endD;
        }

        const clearingEl = document.getElementById(`clearing-${index + 1}`) || 
          (postEl.nextElementSibling && postEl.nextElementSibling.classList.contains('line-clearing-mid') ? postEl.nextElementSibling : null);

        if (clearingEl) {
          const clrBounds = getPageBounds(clearingEl);
          if (clrBounds) {
            const rawClrScroll = clrBounds.centerY - vh * 0.5;
            const clrScroll = Math.max(lastScroll + 30, rawClrScroll);
            const nextMs = sketchMilestones.find(m => m.postIndex === index + 1);
            const targetMidDist = (ms && nextMs) ? (ms.endDist + nextMs.startDist) * 0.5 : totalPathLength * 0.5;
            const midDist = Math.max(lastDist + 10, targetMidDist);
            scrollMilestones.push({ scrollY: clrScroll, dist: midDist });
            lastScroll = clrScroll;
            lastDist = midDist;
          }
        }
      });
    } else {
      const ms = sketchMilestones[0];
      const initialDist = ms ? ms.endDist + 15 : heroExitDist;
      scrollMilestones = [
        { scrollY: 0, dist: initialDist }
      ];

      const singleStage = document.querySelector('.single-sketch-stage, #single-sketch-stage, .single-image-card, #single-image-card, .taxonomy-sketch-stage, .page-sketch-stage');
      const stageBounds = getPageBounds(singleStage);
      const proseEl = document.querySelector('.prose, .posts-grid');
      const proseBounds = getPageBounds(proseEl);
      const postNav = document.querySelector('.post-navigation');
      const navBounds = getPageBounds(postNav);

      const startD = ms ? ms.endDist + 15 : heroExitDist;
      const endD = totalPathLength;

      if (stageBounds) {
        const dwellScroll = Math.max(60, stageBounds.bottom - vh * 0.65);
        scrollMilestones.push({ scrollY: dwellScroll, dist: startD });
        lastScroll = dwellScroll;
        lastDist = startD;
      }

      if (!isMobile && proseBounds) {
        const midScroll = Math.max(lastScroll + 60, proseBounds.centerY - vh * 0.5);
        const midD = Math.max(lastDist + 10, startD + (endD - startD) * 0.55);
        scrollMilestones.push({ scrollY: midScroll, dist: midD });
        lastScroll = midScroll;
        lastDist = midD;
      }

      if (!isMobile && navBounds) {
        const navScroll = Math.max(lastScroll + 60, navBounds.top - vh * 0.7);
        const navD = Math.max(lastDist + 10, startD + (endD - startD) * 0.92);
        scrollMilestones.push({ scrollY: navScroll, dist: navD });
        lastScroll = navScroll;
        lastDist = navD;
      }
    }

    const finalScroll = Math.max(lastScroll + 40, scrollMax);
    const finalDist = Math.max(lastDist + 10, totalPathLength);
    scrollMilestones.push({ scrollY: finalScroll, dist: finalDist });
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    isMobile = width < 800;
    flowCanvas.width = Math.round(width * dpr);
    flowCanvas.height = Math.round(height * dpr);
    ctx.resetTransform();
    ctx.scale(dpr, dpr);
    lastDrawBounds = null;
    buildPath();
    requestRender(true);
  }

  function getIndexAtDistance(dist) {
    if (dist <= 0) return 0;
    if (dist >= totalPathLength) return pathDistances.length - 1;
    let low = 0;
    let high = pathDistances.length - 1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (pathDistances[mid] < dist) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return low;
  }

  function getTargetDistForScroll(scrollY) {
    if (!scrollMilestones || scrollMilestones.length === 0) return 0;
    if (scrollY <= scrollMilestones[0].scrollY) {
      return scrollMilestones[0].dist;
    }
    const last = scrollMilestones[scrollMilestones.length - 1];
    if (scrollY >= last.scrollY) {
      return last.dist;
    }
    for (let i = 0; i < scrollMilestones.length - 1; i++) {
      const m0 = scrollMilestones[i];
      const m1 = scrollMilestones[i + 1];
      if (scrollY >= m0.scrollY && scrollY <= m1.scrollY) {
        const span = m1.scrollY - m0.scrollY;
        const t = span > 0 ? (scrollY - m0.scrollY) / span : 0;
        return m0.dist + t * (m1.dist - m0.dist);
      }
    }
    return last.dist;
  }

  function requestRender(forceRedraw = false) {
    if (forceRedraw) needsRedraw = true;
    if (prefersReducedMotion || document.hidden) return;
    if (animationFrameId === null) {
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(render);
    }
  }

  function onScroll() {
    isUserScrolling = true;
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isUserScrolling = false;
    }, 160);

    const scrollY = window.scrollY || window.pageYOffset;
    targetHeadDist = getTargetDistForScroll(scrollY);
    requestRender();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  function render(timeNow) {
    animationFrameId = null;

    const dt = Math.min(0.1, Math.max(0, (timeNow - lastTime) / 1000));
    lastTime = timeNow;

    let segSettled = true;
    let headSettled = true;

    if (pathPoints.length >= 2 && totalPathLength > 0) {
      const baseSegLen = isMobile ? 550 : 850;
      let targetSegLen = baseSegLen;

      const activeSketch = sketchMilestones.find(m => currentHeadDist >= m.startDist - 60 && currentHeadDist <= m.endDist + 350);
      if (activeSketch) {
        const sLen = activeSketch.endDist - activeSketch.startDist;
        targetSegLen = Math.max(baseSegLen, isMobile ? sLen * 0.95 + 80 : sLen + 140);
      }

      const segAlpha = 1 - Math.exp(-dt * 9);
      const segDiff = targetSegLen - currentSegLen;
      if (Math.abs(segDiff) > 0.25) {
        currentSegLen += segDiff * segAlpha;
        segSettled = false;
      } else {
        currentSegLen = targetSegLen;
      }

      const headAlpha = 1 - Math.exp(-dt * (isUserScrolling ? 12 : 10));
      const headDiff = targetHeadDist - currentHeadDist;
      if (Math.abs(headDiff) > 0.25) {
        currentHeadDist += headDiff * headAlpha;
        headSettled = false;
      } else {
        currentHeadDist = targetHeadDist;
      }

      const scrollY = window.scrollY || window.pageYOffset;
      const scrollX = window.scrollX || window.pageXOffset;

      const changed = needsRedraw ||
        scrollY !== lastRenderedScrollY ||
        scrollX !== lastRenderedScrollX ||
        currentHeadDist !== lastRenderedHeadDist ||
        currentSegLen !== lastRenderedSegLen;

      if (changed) {
        if (lastDrawBounds) {
          const pad = 8;
          const cx0 = Math.max(0, Math.floor(lastDrawBounds.minX - pad));
          const cy0 = Math.max(0, Math.floor(lastDrawBounds.minY - pad));
          const cx1 = Math.min(width, Math.ceil(lastDrawBounds.maxX + pad));
          const cy1 = Math.min(height, Math.ceil(lastDrawBounds.maxY + pad));
          if (cx1 > cx0 && cy1 > cy0) {
            ctx.clearRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
          }
          lastDrawBounds = null;
        } else {
          ctx.clearRect(0, 0, width, height);
        }

        const head = Math.min(totalPathLength, Math.max(currentSegLen * 0.4, currentHeadDist));
        const tail = Math.max(0, head - currentSegLen);

        const iTail = getIndexAtDistance(tail);
        const iHead = getIndexAtDistance(head);

        if (iHead > iTail) {
          // Clip between header bottom and footer top so the line emerges from behind
          // the (frosted-glass) header and tucks cleanly behind the footer.
          const clipTop = cachedHeaderBottom;
          const clipBottom = Math.min(height, cachedFooterTopPage - scrollY);
          const clipHeight = Math.max(0, clipBottom - clipTop);

          if (clipHeight > 0) {
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            let hasVisible = false;

            for (let i = iTail; i <= iHead; i++) {
              const pt = pathPoints[i];
              const vx = pt.x - scrollX;
              const vy = pt.y - scrollY;
              if (vy >= -120 && vy <= height + 120 && vx >= -120 && vx <= width + 120) {
                hasVisible = true;
                if (vx < minX) minX = vx;
                if (vx > maxX) maxX = vx;
                if (vy < minY) minY = vy;
                if (vy > maxY) maxY = vy;
              }
            }

            if (hasVisible) {
              const strokeMargin = 4;
              const needsClip = (clipTop > 0 && minY < clipTop + strokeMargin) ||
                (clipBottom < height && maxY > clipBottom - strokeMargin);

              if (needsClip) {
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, clipTop, width, clipHeight);
                ctx.clip();
              }

              ctx.beginPath();
              let started = false;

              for (let i = iTail; i <= iHead; i++) {
                const pt = pathPoints[i];
                const vx = pt.x - scrollX;
                const vy = pt.y - scrollY;

                if (vy >= -120 && vy <= height + 120 && vx >= -120 && vx <= width + 120) {
                  if (!started) {
                    ctx.moveTo(vx, vy);
                    started = true;
                  } else {
                    ctx.lineTo(vx, vy);
                  }
                } else if (started) {
                  started = false;
                }
              }

              ctx.strokeStyle = strokeColor;
              ctx.lineWidth = isMobile ? 1.8 : 2.4;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.stroke();

              if (needsClip) {
                ctx.restore();
              }

              lastDrawBounds = { minX, minY, maxX, maxY };
            }
          }
        }

        lastRenderedScrollY = scrollY;
        lastRenderedScrollX = scrollX;
        lastRenderedHeadDist = currentHeadDist;
        lastRenderedSegLen = currentSegLen;
        needsRedraw = false;
      }
    } else if (needsRedraw) {
      ctx.clearRect(0, 0, width, height);
      lastDrawBounds = null;
      needsRedraw = false;
    }

    if ((!segSettled || !headSettled) && !prefersReducedMotion && !document.hidden) {
      animationFrameId = requestAnimationFrame(render);
    }
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      onScroll();
    }, 100);
  });

  // Lazy images and web fonts move the content after the path has been built: route it again
  let layoutFrameId = null;
  function onLayoutChange() {
    if (layoutFrameId) return;
    layoutFrameId = requestAnimationFrame(() => {
      layoutFrameId = null;
      const headOffset = currentHeadDist - targetHeadDist;
      buildPath();
      // The distances before the head may have changed: keep the head where it was relative to its target
      targetHeadDist = getTargetDistForScroll(window.scrollY || window.pageYOffset);
      currentHeadDist = targetHeadDist + headOffset;
      requestRender(true);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    } else if (!prefersReducedMotion) {
      requestRender();
    }
  });

  const themeObserver = new MutationObserver(() => {
    updateThemeColor();
    requestRender(true);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Initial execution
  resize();
  onScroll();
  currentHeadDist = targetHeadDist;
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  render(performance.now());

  if ('ResizeObserver' in window) {
    const layoutObserver = new ResizeObserver(onLayoutChange);
    layoutObserver.observe(document.body);
    // An image can also grow within its post without changing the height of the page
    document.querySelectorAll('.flow-image-card, .category-image-card, .single-image-card').forEach(el => layoutObserver.observe(el));
  }
}
