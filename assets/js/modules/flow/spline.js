/**
 * Centripetal Catmull-Rom Spline Interpolation & Sampling
 * Parameterized with alpha = 0.5 to mathematically prevent cusps, self-intersections, and overshoot loops.
 */

export function centripetalCatmullRom(p0, p1, p2, p3, t) {
  function getDt(pa, pb) {
    const dx = pb.x - pa.x;
    const dy = pb.y - pa.y;
    return Math.max(0.001, Math.pow(dx * dx + dy * dy, 0.25));
  }

  const dt0 = getDt(p0, p1);
  const dt1 = getDt(p1, p2);
  const dt2 = getDt(p2, p3);

  const t0 = 0;
  const t1 = t0 + dt0;
  const t2 = t1 + dt1;
  const t3 = t2 + dt2;

  const tc = t1 + t * (t2 - t1);

  function lerpPt(pa, pb, ta, tb) {
    const f = (tb - ta > 0.0001) ? (tc - ta) / (tb - ta) : 0;
    return {
      x: pa.x + (pb.x - pa.x) * f,
      y: pa.y + (pb.y - pa.y) * f
    };
  }

  const a1 = lerpPt(p0, p1, t0, t1);
  const a2 = lerpPt(p1, p2, t1, t2);
  const a3 = lerpPt(p2, p3, t2, t3);

  const b1 = lerpPt(a1, a2, t0, t2);
  const b2 = lerpPt(a2, a3, t1, t3);

  return lerpPt(b1, b2, t1, t2);
}

export function sampleSpline(guidePoints, step = 4) {
  if (guidePoints.length < 2) return [];
  const points = [];
  const pts = [guidePoints[0], ...guidePoints, guidePoints[guidePoints.length - 1]];

  for (let i = 1; i < pts.length - 2; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2];

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const chord = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.max(1, Math.ceil(chord / step));

    if (steps === 1) {
      points.push(p1);
      continue;
    }

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      points.push(centripetalCatmullRom(p0, p1, p2, p3, t));
    }
  }
  points.push(guidePoints[guidePoints.length - 1]);
  return points;
}
