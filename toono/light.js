// SPDX-FileCopyrightText: 2026 Khaschuluu
// SPDX-License-Identifier: MIT
// Coordinates relative to the door. x spans the posts, y points to the door,
// t is depth below the crown. All lengths in metres.
(function (root) {
  'use strict';
  function model(ger, half) {
    const { R, wallH, toonoH: H, toonoR: T } = ger;
    const eave = H - wallH, slope = (R - T) / eave;
    const postRadius = Math.min(.055, T * .09);
    const k = .29 / T; // height of the arched frame = k (T² - r²)

    // One pattern for the visible wood and its shadow. The two arches cross
    // inside a smaller hoop. Four diagonal braces connect it to the rim.
    function frame(x, y) {
      const r2 = x * x + y * y;
      if (r2 > T * T * 1.000001) return 0;
      if (half && y < 0) return 3;
      if (r2 > .94 ** 2 * T * T || (r2 > .31 ** 2 * T * T && r2 < .39 ** 2 * T * T)) return 2;
      if (Math.min(Math.abs(x), Math.abs(y)) < T * .043) return 1;
      if (r2 > .35 ** 2 * T * T && Math.abs(Math.abs(x) - Math.abs(y)) < T * .049) return 1;
      return 0;
    }

    // Intersect an upward ray starting in the rim plane with the domed frame.
    function crown(x, y, vx, vy) {
      const a = k * (vx * vx + vy * vy), b = 1 + 2 * k * (x * vx + y * vy);
      const c = k * (x * x + y * y - T * T);
      const det = b * b - 4 * a * c;
      if (det < 0) return 0;
      const d = Math.sqrt(det);
      const u = b >= 0 ? -2 * c / (b + d) : (d - b) / (2 * a);
      if (u < 0) return 0;
      const front = frame(x + vx * u, y + vy * u);
      if (front || c <= 0) return front;
      const far = 2 * c / (d - b);
      return far >= 0 ? frame(x + vx * far, y + vy * far) : 0;
    }

    // First intersection with a vertical post, in either viewing or sun direction.
    function post(x, y, vx, vy) {
      const a = vx * vx + vy * vy;
      const b = x * vx + y * vy;
      const c = x * x + y * y - postRadius * postRadius;
      if (c < 0) return 0;
      if (b >= 0 || b * b < a * c) return Infinity;
      return c / (Math.sqrt(b * b - a * c) - b);
    }

    function lit(x, y, t, sx, sy) {
      const u = x + t * sx, v = y + t * sy;
      if ((half && v < 0) || u * u + v * v >= T * T || crown(u, v, sx, sy)) return false;
      return post(x - T, y, sx, sy) > t && post(x + T, y, sx, sy) > t;
    }

    // Clip a camera ray (x + vx*t, y + vy*t, H - t) against the cylinder
    // and roof cone. The interval ends at the first solid object in the ger.
    function segment(x, y, vx, vy, out) {
      let lo = 0, hi = H;
      const a = vx * vx + vy * vy, b = x * vx + y * vy, c = x * x + y * y;
      if (a > 0) {
        const det = b * b - a * (c - R * R);
        if (det < 0) return false;
        const d = Math.sqrt(det);
        lo = Math.max(lo, (-b - d) / a);
        hi = Math.min(hi, (-b + d) / a);
      } else if (c > R * R) return false;
      // |p + v*t|² <= (T + slope*t)². Only the lower cone is relevant.
      const A = a - slope * slope, B = b - T * slope, C = c - T * T;
      const D = B * B - A * C;
      if (D < 0) return false;
      const root = Math.sqrt(D);
      if (C > 0) {
        if (A >= 0 && B >= 0) return false;
        lo = Math.max(lo, C / (root - B));
      }
      if (A > 0) hi = Math.min(hi, (root - B) / A);
      if (hi <= lo) return false;
      const left = post(x + T, y, vx, vy), right = post(x - T, y, vx, vy);
      const hit = Math.min(left, right);
      out.start = lo;
      out.end = Math.min(hi, hit);
      out.column = hit < hi ? (left < right ? -T : T) : 0;
      return true;
    }
    return { crown, postRadius, segment, lit };
  }
  if (typeof module === 'object') module.exports = model;
  else root.GerLight = model;
})(typeof self !== 'undefined' ? self : this);

// Transparent layer over the timber drawing. Both camera and sunlight use
// the same solid posts. Only the unlit shell facing the viewer is cut away.
function paintLight(ctx, layer, view, state, sun) {
  const { width, height, sc, cx, cy, up, depth, yaw, distance, fish, plan } = view;
  const { R, toonoR: T, toonoH: H } = state.ger;
  const door = state.doorAz * Math.PI / 180;
  const { bounds, shape } = view;
  const cd = Math.cos(door), sd = Math.sin(door);
  const day = sun.s[2] > 1e-6;
  const sx = day ? (sun.s[0] * cd - sun.s[1] * sd) / sun.s[2] : 0;
  const sy = day ? (sun.s[0] * sd + sun.s[1] * cd) / sun.s[2] : 0;
  const c = Math.cos(yaw - door), s = Math.sin(yaw - door);
  const fast = state.playing || view.moving || state.scrubbing;
  const scale = fast ? Math.min(1, 460 / width) : Math.min(2, 950 / width);
  const w = Math.round(width * scale), h = Math.round(height * scale);
  if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
  const target = layer.getContext('2d');
  const img = target.createImageData(w, h), pixels = img.data;
  const boxes = bounds.map(([l, t, r, b]) => [
    Math.max(0, Math.floor(l * w / width)), Math.floor(t * h / height),
    Math.min(w, Math.ceil(r * w / width)), Math.ceil(b * h / height)
  ]).sort((a, b) => a[0] - b[0]);
  const seg = {};
  const r = shape.postRadius;

  // Approximate the scattering of parallel light in air. Clip to the shaft
  // first, then integrate only between the shell and the nearest post/floor.
  function beam(x, y, vx, vy) {
    const a = vx + sx, b = vy + sy;
    const A = a * a + b * b, B = a * x + b * y;
    const D = B * B - A * (x * x + y * y - T * T);
    if (D <= 0) return 0;
    const d = Math.sqrt(D);
    const start = Math.max(seg.start, (-B - d) / A);
    const end = Math.min(seg.end, (-B + d) / A);
    if (end <= start) return 0;
    const step = (end - start) / 6;
    let count = 0;
    for (let j = 0; j < 6; j++) {
      const t = start + (j + .5) * step;
      if (shape.lit(x + vx * t, y + vy * t, t, sx, sy)) count++;
    }
    return Math.min(.36, count * step * .23 / depth);
  }

  for (let j = 0; j < h; j++) {
    const v = (cy - (j + .5) * height / h) / sc;
    let last = 0;
    for (const [left, top, right, bottom] of boxes) {
      if (j < top || j >= bottom || right <= last) continue;
      const start = Math.max(left, last);
      last = right;
      for (let i = start; i < right; i++) {
        const u = ((i + .5) * width / w - cx) / sc;
        if (Math.abs(u) > R + r && !fish) continue;
        let px = u, py = (v - H * up) / depth, dx = 0, dy = up / depth;
        if (fish) {
          const theta = Math.sqrt(u * u + v * v);
          if (theta >= Math.PI / 2) continue;
          const f = theta ? Math.tan(theta) / theta : 1;
          px = py = 0; dx = u * f; dy = v * f;
        } else if (plan) {
          py = v; dx = u / distance; dy = v / distance;
        }
        const x = px * c + py * s, y = py * c - px * s;
        const vx = dx * c + dy * s, vy = dy * c - dx * s;
        const index = 4 * (j * w + i);
        if (!fish) {
          const wood = shape.crown(x, y, -vx, -vy);
          if (wood) {
            const trim = wood === 2, felt = wood === 3;
            pixels[index] = felt ? 242 : trim ? 240 : 177;
            pixels[index + 1] = felt ? 228 : trim ? 138 : 57;
            pixels[index + 2] = felt ? 200 : trim ? 40 : 17;
            pixels[index + 3] = 255;
            continue;
          }
        }
        if (!shape.segment(x, y, vx, vy, seg)) continue;
        const near = seg.start, far = seg.end;
        const X = x + vx * far, Y = y + vy * far;
        const nearLit = day && near > 1e-7 && shape.lit(x + vx * near, y + vy * near, near, sx, sy);
        const air = day && !fish && !plan ? beam(x, y, vx, vy) : 0;
        if (nearLit || (!seg.column && day && shape.lit(X, Y, far, sx, sy))) {
          pixels[index] = 255; pixels[index + 1] = 226; pixels[index + 2] = 71;
          pixels[index + 3] = 218;
        } else if (seg.column) {
          const nx = (X - seg.column) / r, ny = Y / r;
          const f = far / H;
          const gold = (f > .075 && f < .095) || (f > .12 && f < .14) ||
            (f > .88 && f < .9) || (f > .92 && f < .94);
          const direct = day && nx * sx + ny * sy > 0 &&
            shape.lit(X + nx * .00001, Y + ny * .00001, far, sx, sy);
          const shade = .76 + .23 * (ny * c + nx * s) - .19 * (nx * c - ny * s);
          const gain = direct ? 1.4 : shade;
          pixels[index] = (gold ? 255 : 203) * gain + air * 80;
          pixels[index + 1] = (gold ? 181 : 70) * gain + air * 170 + (direct ? 47 : 0);
          pixels[index + 2] = (gold ? 64 : 24) * gain + air * 90;
          pixels[index + 3] = 255;
        } else if (air) {
          pixels[index] = 255; pixels[index + 1] = 243; pixels[index + 2] = 131;
          pixels[index + 3] = 255 * air;
        }
      }
    }
  }
  target.putImageData(img, 0, 0);
  ctx.drawImage(layer, 0, 0, width, height);
}
