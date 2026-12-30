/**
 * Flow SVG Sketches and Vector Geometry Sampler
 * Contains built-in single-stroke path definitions and dynamic SVG geometry extraction.
 */

export const BUILTIN_SKETCHES = {
  lightbulb: "M 60 20 C 72 12 88 12 100 20 C 122 35 138 60 134 90 C 130 112 118 132 108 145 L 105 152 L 55 154 L 56 162 L 104 164 L 101 172 L 59 174 L 68 182 C 74 186 86 186 92 182 L 86 166 L 78 138 L 70 102 C 72 85 78 85 80 102 L 86 85 C 90 85 92 102 94 102 L 100 85 C 104 85 106 102 108 102 L 96 138 L 86 166 L 78 182 C 85 200 95 218 102 235",
  ideas: "M 60 20 C 72 12 88 12 100 20 C 122 35 138 60 134 90 C 130 112 118 132 108 145 L 105 152 L 55 154 L 56 162 L 104 164 L 101 172 L 59 174 L 68 182 C 74 186 86 186 92 182 L 86 166 L 78 138 L 70 102 C 72 85 78 85 80 102 L 86 85 C 90 85 92 102 94 102 L 100 85 C 104 85 106 102 108 102 L 96 138 L 86 166 L 78 182 C 85 200 95 218 102 235",
  polymer: "M 15 25 C 32 28, 44 34, 52.71 46.40 C 57.36 39.75, 66.45 38.01, 73.23 42.46 C 80.01 46.91, 82.03 55.95, 77.78 62.86 C 73.53 69.76, 64.56 72.05, 57.53 68.01 C 50.50 63.97, 47.95 55.07, 51.78 47.92 C 55.60 40.77, 64.42 37.96, 71.68 41.57 C 78.94 45.18, 82.02 53.91, 78.62 61.28 C 80.38 70.24, 85.53 72.52, 93.35 67.82 C 101.17 63.11, 106.33 65.40, 108.09 74.35 C 109.84 83.31, 115.00 85.60, 122.82 80.89 C 130.64 76.18, 135.79 78.47, 137.55 87.43 C 139.30 96.38, 144.46 98.67, 152.28 93.96 C 160.10 89.26, 165.25 91.54, 167.01 100.50 C 170.65 94.20, 178.29 91.41, 185.13 93.90 C 191.97 96.39, 196.04 103.44, 194.77 110.60 C 193.51 117.77, 187.28 123.00, 180.00 123.00 C 172.72 123.00, 166.49 117.77, 165.23 110.60 C 163.96 103.44, 168.03 96.39, 174.87 93.90 C 181.71 91.41, 189.35 94.20, 192.99 100.50 C 200.87 105.11, 206.00 102.75, 207.64 93.77 C 209.29 84.79, 214.41 82.44, 222.30 87.04 C 230.18 91.65, 235.30 89.29, 236.95 80.32 C 238.59 71.34, 243.72 68.98, 251.60 73.59 C 259.48 78.19, 264.61 75.84, 266.25 66.86 C 267.89 57.88, 273.02 55.52, 280.90 60.13 C 278.34 53.09, 281.37 45.24, 287.99 41.74 C 294.61 38.24, 302.81 40.16, 307.18 46.24 C 311.55 52.33, 310.77 60.70, 305.34 65.87 C 299.91 71.03, 291.51 71.40, 285.65 66.73 C 279.79 62.06, 278.28 53.78, 282.10 47.34 C 285.93 40.90, 293.92 38.27, 300.83 41.18 C 307.73 44.09, 311.43 51.65, 309.49 58.88 C 327.49 64.88, 336 72, 346 95 C 352 108, 355 118, 356 128",
  code: "M 15 22 C 32 18, 52 18, 62 25 C 68 29, 72 35, 69 42 L 36 80 L 70 120 C 78 126, 96 126, 106 122 L 134 38 L 106 122 C 120 125, 154 125, 170 120 L 204 80 L 171 42 C 168 35, 172 29, 178 25 C 188 18, 208 18, 225 22",
  atom: "M 100 20 C 144 20 180 56 180 100 C 180 144 144 180 100 180 C 56 180 20 144 20 100 C 20 56 56 20 100 20 C 130 50 150 120 130 160 C 110 200 50 170 30 130 C 10 90 40 40 80 30 C 120 20 170 60 170 100 C 170 140 120 170 80 160",
  wave: "M 20 60 C 35 60 45 40 55 40 C 65 40 75 80 85 80 C 95 80 105 20 115 20 C 125 20 135 100 145 100 C 155 100 165 35 175 35 C 185 35 195 75 205 75 C 215 75 225 60 235 60",
  latex: "M 15 150 C 50 160 85 150 120 162 C 155 150 190 160 225 150 L 225 140 C 190 150 155 140 120 152 C 85 140 50 150 15 140 L 15 62 C 48 52 82 62 120 70 C 158 62 192 52 225 62 L 225 140 L 120 152 L 120 70 C 120 44 134 26 150 32 C 165 38 160 56 142 70 C 116 90 92 108 92 128 C 92 144 110 148 132 138 C 158 126 190 130 225 142",
  globe: "M 15 155 C 45 158 75 145 88 120 C 100 95 84 72 62 82 C 42 90 45 118 70 128 C 95 138 115 118 125 95 L 220 58 L 105 105 L 135 75 L 125 95 L 220 58 L 145 32 L 135 75 C 165 75 195 68 230 55",
  chip: "M 15 165 L 35 165 L 50 150 L 50 135 L 30 135 L 30 125 L 60 125 L 60 108 L 30 108 L 30 98 L 60 98 L 60 82 L 30 82 L 30 72 L 60 72 L 60 55 L 30 55 L 30 45 L 60 45 L 60 38 L 68 30 L 78 30 L 78 12 L 88 12 L 88 30 L 98 30 L 98 12 L 108 12 L 108 30 L 118 30 L 118 12 L 128 12 L 128 30 L 138 30 L 138 12 L 148 12 L 148 30 L 160 30 L 160 45 L 190 45 L 190 55 L 160 55 L 160 72 L 190 72 L 190 82 L 160 82 L 160 98 L 190 98 L 190 108 L 160 108 L 160 125 L 190 125 L 190 135 L 160 135 L 160 150 L 148 150 L 148 168 L 138 168 L 138 150 L 128 150 L 128 168 L 118 168 L 118 150 L 108 150 L 108 168 L 98 168 L 98 150 L 88 150 L 88 168 L 78 168 L 78 150 L 60 150 L 60 138 L 72 126 L 86 126 L 86 64 L 100 64 L 100 114 L 116 114 L 116 64 L 132 64 L 132 114 L 132 128 L 74 128 L 74 48 L 146 48 L 146 128 L 160 142 L 175 155 L 225 155",
  mobile: "M 15 138 C 15 147 22 154 32 154 L 48 154 C 50 151 62 151 64 154 L 80 154 C 88 154 94 147 94 138 L 94 42 C 94 32 88 26 78 26 L 68 26 C 66 29 56 29 54 26 L 44 26 C 34 26 28 32 28 42 L 28 138 L 38 138 L 38 48 C 38 44 42 40 46 40 L 76 40 C 80 40 84 44 84 48 L 84 75 L 115 58 C 132 40 162 35 188 40 C 214 46 226 66 222 88 C 216 108 194 118 168 116 L 138 126 L 142 108 C 128 100 120 88 124 76 L 136 70 L 142 58 L 148 88 L 156 46 L 164 102 L 172 52 L 180 88 L 186 65 L 192 72 C 204 72 218 82 230 95",
  terminal: "M 15 52 L 38 52 C 35 46 41 40 46 43 C 50 46 47 52 42 52 L 54 52 C 51 46 57 40 62 43 C 66 46 63 52 58 52 L 70 52 C 67 46 73 40 78 43 C 82 46 79 52 74 52 L 218 52 L 218 38 C 218 30 213 25 205 25 L 35 25 C 27 25 22 30 22 38 L 22 142 C 22 150 27 155 35 155 L 205 155 C 213 155 218 150 218 142 L 218 52 L 32 52 L 32 88 L 46 88 L 68 102 L 46 116 L 76 116 L 106 116 C 128 116 148 105 172 105 C 195 105 212 114 230 118",
  circle: "M 25 90 C 45 90 62 90 70 90 C 70 62.4 92.4 40 120 40 C 147.6 40 170 62.4 170 90 C 170 117.6 147.6 140 120 140 C 92.4 140 70 117.6 70 90 C 70 76 80 60 95 52 C 115 42 145 42 175 62 C 195 75 205 85 215 90",
  square: "M 25 90 C 45 90 62 86 72 74 L 72 54 C 72 46 78 42 86 42 L 154 42 C 162 42 168 46 168 54 L 168 126 C 168 134 162 138 154 138 L 86 138 C 78 138 72 134 72 126 L 72 90 C 72 82 82 78 96 78 L 144 78 C 168 78 190 85 215 90",
  chart: "M 25 45 C 40 45 48 50 52 60 L 52 145 L 72 145 L 72 95 L 92 95 L 92 145 L 108 145 L 108 65 L 128 65 L 128 145 L 144 145 L 144 40 L 164 40 L 164 145 L 185 145 C 185 125 170 100 155 75 C 140 50 115 70 95 90 C 110 75 135 55 160 42 C 180 32 198 40 220 50",
  calculator: "M 25 90 C 45 90 60 85 70 75 L 70 37 C 70 29 76 25 84 25 L 156 25 C 164 25 170 29 170 37 L 170 143 C 170 151 164 155 156 155 L 84 155 C 76 155 70 151 70 143 L 70 48 L 82 48 L 82 38 C 82 36 84 34 86 34 L 154 34 C 156 34 158 36 158 38 L 158 60 C 158 62 156 64 154 64 L 86 64 C 84 64 82 62 82 60 L 82 78 L 158 78 L 158 94 L 82 94 L 82 110 L 158 110 L 158 126 L 82 126 L 82 142 L 158 142 C 178 142 198 120 215 95",
  gear: "M 25 90 C 45 90 58 88 66 82 C 64 74 62 66 68 60 L 78 50 C 84 46 92 48 96 54 C 104 52 112 52 120 54 C 124 48 132 46 138 50 L 148 60 C 154 66 152 74 150 82 C 156 88 160 94 162 102 C 168 104 172 112 170 118 L 164 130 C 160 136 152 136 146 132 C 140 136 132 140 124 140 C 122 148 116 152 110 152 L 96 152 C 90 152 84 148 82 140 C 74 140 66 136 60 132 C 54 136 46 136 42 130 L 36 118 C 34 112 38 104 44 102 C 46 94 50 88 56 82 L 85 82 C 85 70 95 62 108 62 C 121 62 131 70 131 82 C 131 94 121 102 108 102 C 95 102 85 94 85 82 L 145 82 C 165 82 190 85 215 90",
  shield: "M 25 55 C 45 55 60 48 75 45 L 120 40 L 165 45 C 175 75 168 115 120 155 C 72 115 65 75 75 45 C 85 55 115 50 120 50 C 125 50 155 55 155 75 C 155 105 135 125 120 135 L 105 105 L 118 115 L 140 85 C 165 75 190 70 215 65",
  garden: "M 25 140 C 45 140 60 135 75 120 C 95 100 125 65 165 35 C 150 25 110 35 85 65 C 65 90 65 115 75 120 C 90 128 125 125 155 95 C 175 75 175 45 165 35 C 150 45 120 75 105 100 C 130 85 165 65 190 60 C 200 58 208 55 220 55",
  coffee: "M 25 145 C 45 145 60 148 75 148 L 165 148 C 180 148 195 145 200 140 L 155 140 L 95 140 C 85 140 80 130 80 120 L 78 80 C 78 74 82 70 90 70 L 155 70 C 163 70 167 74 167 80 L 165 120 C 165 130 160 140 150 140 L 166 80 L 182 80 C 194 80 198 90 198 100 C 198 112 190 118 165 118 L 145 70 C 145 55 135 50 135 40 C 135 30 145 25 145 15 C 145 28 120 35 120 48 C 120 60 130 65 130 70 L 110 70 C 110 55 100 50 100 38 C 100 25 115 20 115 12 C 115 25 90 32 90 48 C 90 62 100 66 100 70 C 130 65 175 50 215 45",
  server: "M 25 65 C 45 65 55 60 65 55 L 65 45 C 65 40 70 38 78 38 L 162 38 C 170 38 175 40 175 45 L 175 75 C 175 80 170 82 162 82 L 78 82 C 70 82 65 80 65 75 L 65 45 L 80 50 L 125 50 L 125 70 L 80 70 L 80 50 L 140 60 L 145 60 L 155 60 L 175 60 L 175 95 C 175 90 170 88 162 88 L 78 88 C 70 88 65 90 65 95 L 65 125 C 65 130 70 132 78 132 L 162 132 C 170 132 175 130 175 125 L 175 95 L 65 95 L 80 100 L 125 100 L 125 120 L 80 120 L 80 100 L 140 110 L 155 110 L 175 110 C 190 110 200 115 215 120",
  browser: "M 25 45 C 45 45 55 40 65 35 L 65 35 C 65 28 70 25 78 25 L 162 25 C 170 25 175 28 175 35 L 175 145 C 175 152 170 155 162 155 L 78 155 C 70 155 65 152 65 145 L 65 35 L 65 52 L 175 52 L 115 52 L 115 35 L 75 35 L 75 52 L 85 64 C 85 60 88 58 92 58 L 148 58 C 152 58 155 60 155 64 C 155 68 152 70 148 70 L 92 70 C 88 70 85 68 85 64 L 85 85 L 120 85 L 120 135 L 85 135 L 85 85 L 130 85 L 155 85 L 155 105 L 130 105 L 130 85 L 130 115 L 155 115 L 155 135 L 130 135 L 130 115 C 175 135 195 130 215 135"
};

const svgCache = new Map();
const sampledPathCache = new Map();
let sharedSvgContainer = null;

function getSharedSvgContainer() {
  if (!sharedSvgContainer) {
    sharedSvgContainer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sharedSvgContainer.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;opacity:0;');
    document.body.appendChild(sharedSvgContainer);
  }
  return sharedSvgContainer;
}

export async function fetchSvgPath(url) {
  if (svgCache.has(url)) return svgCache.get(url);
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const text = await resp.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'image/svg+xml');
    const pathEl = doc.querySelector('path');
    if (pathEl && pathEl.getAttribute('d')) {
      const d = pathEl.getAttribute('d');
      svgCache.set(url, d);
      return d;
    }
  } catch (err) {
    console.warn('Could not load custom sketch SVG:', url, err);
  }
  return null;
}

export function sampleSvgPath(dString, cx, cy, maxW, maxH) {
  if (!dString) return [];
  let cached = sampledPathCache.get(dString);
  if (!cached) {
    const svgRoot = getSharedSvgContainer();
    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('d', dString);
    svgRoot.appendChild(pathEl);

    const totalLen = pathEl.getTotalLength();
    if (!totalLen || totalLen <= 0) {
      svgRoot.removeChild(pathEl);
      return [];
    }

    const step = Math.max(3, Math.min(8, totalLen / 70));
    const rawPoints = [];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    for (let dist = 0; dist <= totalLen; dist += step) {
      const pt = pathEl.getPointAtLength(dist);
      rawPoints.push({ x: pt.x, y: pt.y });
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }

    const endPt = pathEl.getPointAtLength(totalLen);
    rawPoints.push({ x: endPt.x, y: endPt.y });
    if (endPt.x < minX) minX = endPt.x;
    if (endPt.x > maxX) maxX = endPt.x;
    if (endPt.y < minY) minY = endPt.y;
    if (endPt.y > maxY) maxY = endPt.y;

    svgRoot.removeChild(pathEl);

    cached = {
      rawPoints,
      rawW: Math.max(1, maxX - minX),
      rawH: Math.max(1, maxY - minY),
      rawCx: (minX + maxX) * 0.5,
      rawCy: (minY + maxY) * 0.5
    };
    sampledPathCache.set(dString, cached);
  }

  const { rawPoints, rawW, rawH, rawCx, rawCy } = cached;
  const scale = Math.min(maxW / rawW, maxH / rawH);

  return rawPoints.map(p => ({
    x: cx + (p.x - rawCx) * scale,
    y: cy + (p.y - rawCy) * scale
  }));
}

export function getSketchPointsForStage(stageEl, maxW, maxH, onLoaded, getPageBounds) {
  if (!stageEl) return [];
  const rect = getPageBounds(stageEl);
  if (!rect) return [];
  const cx = rect.centerX;
  const cy = rect.centerY - 10;

  // 1. Check direct inline SVG path
  const inlinePath = stageEl.dataset.sketchPath;
  if (inlinePath) {
    return sampleSvgPath(inlinePath, cx, cy, maxW, maxH);
  }

  // 2. Check custom SVG file URL
  const svgUrl = stageEl.dataset.sketchUrl;
  if (svgUrl) {
    if (svgCache.has(svgUrl)) {
      return sampleSvgPath(svgCache.get(svgUrl), cx, cy, maxW, maxH);
    }
    fetchSvgPath(svgUrl).then(d => {
      if (d && typeof onLoaded === 'function') onLoaded();
    });
  }

  // 3. Fallback to preset sketch type or auto-fetch by name
  const sketchType = (stageEl.dataset.sketchType || 'circle').toLowerCase();
  if (BUILTIN_SKETCHES[sketchType]) {
    return sampleSvgPath(BUILTIN_SKETCHES[sketchType], cx, cy, maxW, maxH);
  }

  const sketchBase = document.getElementById('flow-line-canvas')?.dataset.sketchBase || '/sketches/';
  const autoSvgUrl = `${sketchBase}${sketchType}.svg`;
  if (svgCache.has(autoSvgUrl)) {
    return sampleSvgPath(svgCache.get(autoSvgUrl), cx, cy, maxW, maxH);
  }
  fetchSvgPath(autoSvgUrl).then(d => {
    if (d && typeof onLoaded === 'function') onLoaded();
  });

  const d = BUILTIN_SKETCHES.circle || BUILTIN_SKETCHES.square || BUILTIN_SKETCHES.wave;
  return sampleSvgPath(d, cx, cy, maxW, maxH);
}
