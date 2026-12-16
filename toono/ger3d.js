// SPDX-License-Identifier: MIT
// Orthographic cutaway. World axes match engine.js: east, north, up (metres).
window.Ger3D = function (canvas, controls, enabled, redraw) {
  'use strict';
  const ctx = canvas.getContext('2d');
  const { sin, cos, PI } = Math, rad = PI / 180, tau = PI * 2;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const initial = { yaw: 26 * rad, pitch: 40 * rad, zoom: 1 };
  const camera = { ...initial };
  const pointers = new Map();
  const plus = controls.querySelector('#zoomIn'), minus = controls.querySelector('#zoomOut');
  let pending = false;
  function move(dx, dy, scale = 1) {
    camera.yaw = (camera.yaw + dx) % tau;
    camera.pitch = clamp(camera.pitch + dy, 6 * rad, 89 * rad);
    camera.zoom = clamp(camera.zoom * scale, 0.65, 2.5);
    plus.disabled = camera.zoom >= 2.5;
    minus.disabled = camera.zoom <= 0.65;
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        if (enabled()) redraw();
      });
    }
  }
  function reset() { Object.assign(camera, initial); move(0, 0); }
  plus.onclick = () => move(0, 0, 1.15);
  minus.onclick = () => move(0, 0, 1 / 1.15);
  controls.querySelector('#resetView').onclick = reset;
  canvas.addEventListener('keydown', e => {
    if (!enabled()) return;
    switch (e.key) {
      case 'ArrowLeft': move(-10 * rad, 0); break;
      case 'ArrowRight': move(10 * rad, 0); break;
      case 'ArrowUp': move(0, 5 * rad); break;
      case 'ArrowDown': move(0, -5 * rad); break;
      case '+': case '=': plus.click(); break;
      case '-': minus.click(); break;
      case 'Home': reset(); break;
      default: return;
    }
    e.preventDefault();
  });
  canvas.addEventListener('wheel', e => {
    if (!enabled() || e.ctrlKey) return;
    e.preventDefault();
    move(0, 0, Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -140, 140) * 0.0015));
  }, { passive: false });
  canvas.addEventListener('pointerdown', e => {
    if (!enabled() || e.button !== 0 || pointers.size >= 2) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
  });
  canvas.addEventListener('pointermove', e => {
    const prev = pointers.get(e.pointerId);
    if (!prev || !enabled()) return;
    pointers.set(e.pointerId, e);
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(p => p !== e);
      const distance = p => Math.max(2, Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY));
      move(0, 0, distance(e) / distance(prev));
    } else {
      const speed = PI / canvas.clientWidth;
      move((e.clientX - prev.clientX) * speed, (e.clientY - prev.clientY) * speed);
    }
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, e => pointers.delete(e.pointerId));
  }

  function draw({ width, height, state, sun, patches, overlays, tr, animal }) {
    const { yaw, pitch, zoom } = camera;
    const { R, wallH: W, toonoH: H, toonoR: T, uni } = state.ger;
    const door = state.doorAz * rad, back = yaw - PI / 2, front = yaw + PI / 2;
    const up = cos(pitch), depth = sin(pitch);
    const top = Math.max(W * up + R * depth, H * up + T * depth);
    const bottom = R * depth;
    const sc = zoom * Math.min(width * .435 / R, height * .83 / (top + bottom));
    const cx = width / 2, cy = height / 2 + sc * (top - bottom) / 2;
    const unit = sc * R / 240;
    const point = (r, a, z = 0) => [cx + sc * r * sin(a - yaw), cy - sc * (r * cos(a - yaw) * depth + z * up)];
    // Invert the plan layout, keeping the two sides of the eave at the same 3D point.
    function project({ rho, az, surf }) {
      if (surf === 'wall') return point(R, az, rho - R);
      if (surf === 'roof') return point(rho, az, W + (R - rho) * (H - W) / (R - T));
      return point(rho, az);
    }
    function curve(pts, stroke, weight = 1, fill = null) {
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
      if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(); }
    }
    const arc = (r, z, a = yaw, b = yaw + tau, n = 96) =>
      Array.from({ length: n + 1 }, (_, i) => point(r, a + (b - a) * i / n, z));
    const grad = (p, q, ...colors) => {
      const g = ctx.createLinearGradient(...p, ...q);
      colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
      return g;
    };
    const font = clamp(width / 46, 10, 14);
    const labels = [];
    function text([x, y], label, color, size = font) {
      ctx.font = '600 ' + size + 'px system-ui,sans-serif';
      // Keep optional hour labels legible as the rings become edge-on.
      const halfWidth = ctx.measureText(label).width / 2 + 2;
      if (labels.some(box => Math.abs(x - box.x) < halfWidth + box.halfWidth &&
          Math.abs(y - box.y) < size + 2)) return;
      labels.push({ x, y, halfWidth });
      const p = [x, y];
      ctx.lineWidth = 3; ctx.strokeStyle = '#fffaf0ee'; ctx.strokeText(label, ...p);
      ctx.fillStyle = color; ctx.fillText(label, ...p);
    }
    ctx.save();
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = ctx.lineCap = 'round';

    // Timber platform, with a contact shadow and an inlaid border.
    const shade = ctx.createRadialGradient(0, 0, .7, 0, 0, 1.16);
    shade.addColorStop(0, '#60361566'); shade.addColorStop(1, '#60361500');
    ctx.save(); ctx.translate(cx, cy + 12 * unit); ctx.scale(sc * R, sc * R * depth);
    ctx.fillStyle = shade; ctx.fillRect(-1.2, -1.2, 2.4, 2.4); ctx.restore();
    const timber = grad([cx - sc * R, 0], [cx + sc * R, 0], '#763b22', '#bc7241', '#904421', '#5e2f1b');
    curve([...arc(R, 0, front, front + PI), ...arc(R, -.045 * R, front + PI, front)], '#693415', unit, timber);
    curve(arc(R, 0), '#844525', 2 * unit, grad(point(R, yaw), point(R, yaw + PI), '#bc8050', '#eec48a', '#f7d9a6'));
    for (let i = -10; i <= 10; i++) {
      const a = Math.asin(i / 11);
      curve([point(R, door + a), point(R, door + PI - a)], '#905b323d', unit);
    }
    curve(arc(.91 * R, 0), '#99542d', 10 * unit);
    curve(arc(.91 * R, 0), '#e2a456', 6 * unit);
    ctx.setLineDash([4 * unit, 5 * unit]);
    curve(arc(.91 * R, 0, door, door + tau), '#a34422', 4 * unit);
    ctx.setLineDash([]);

    // Remove the camera-facing half of the felt and lattice to expose the interior.
    const wall = [...arc(R, 0, back, front), ...arc(R, W, front, back)];
    curve(wall, '#956841', unit, grad(point(R, back), point(R, front), '#bea181', '#f6e4c4', '#e6ca9f', '#b8966e'));
    ctx.save(); ctx.clip();
    const spacing = tau / Math.round(clamp(uni * .7, 32, 96));
    const lean = Math.min(W / R * .75, 1.2);
    const start = door + Math.floor((back - door - lean) / spacing) * spacing;
    for (const sign of [1, -1]) {
      ctx.beginPath();
      for (let a = start; a < front + lean; a += spacing) {
        for (let i = 0; i <= 10; i++) {
          const angle = a + sign * lean * i / 10;
          const p = point(R, clamp(angle, back, front), W * i / 10);
          if (i) ctx.lineTo(...p); else ctx.moveTo(...p);
        }
      }
      ctx.lineWidth = 3 * unit; ctx.strokeStyle = sign > 0 ? '#996131' : '#b27842'; ctx.stroke();
    }
    ctx.restore();
    for (const z of [0, W * .85, W]) {
      curve(arc(R, z, back, front), '#79361d', 6 * unit);
      curve(arc(R, z, back, front), '#d58142', 3 * unit);
    }
    // Retain a faint reference surface for light that falls on the near wall.
    const nearWall = patches.some(p => p.surf === 'wall' && p.pts.some(n => cos(n.az - yaw) < 0));
    if (nearWall) {
      curve([...arc(R, 0, front, front + PI), ...arc(R, W, front + PI, front)], '#7b402440', unit, '#eed2aa44');
      curve(arc(R, W, front, front + PI), '#7b402477', 2 * unit);
      for (let i = 0; i < 32; i++) {
        const a = front + i * PI / 32;
        for (const sign of [-1, 1]) {
          const end = clamp(a + sign * lean, front, front + PI);
          curve([point(R, a), point(R, end, W)], '#87502533', unit);
        }
      }
    }
    // A low threshold marks the doorway even when its wall is cut away.
    const half = Math.asin(Math.min(.9, .42 / R));
    const doorHeight = Math.min(1.35, W * .92);
    const panel = (spread, lo, hi, color, edge) => {
      const a = door - spread, b = door + spread;
      curve([point(R, a, lo), point(R, b, lo), point(R, b, hi), point(R, a, hi)], edge, 2 * unit, color);
    };
    const doorVisibility = clamp(cos(door - yaw) * 4, 0, 1);
    if (doorVisibility > 0) {
      ctx.globalAlpha = doorVisibility;
      panel(half, 0, doorHeight, '#943417', '#5a2b15');
      for (const f of [.08, .54]) panel(.8 * half, doorHeight * f, doorHeight * (f + .38), '#c95320', '#ffbd58');
      ctx.globalAlpha = 1;
    }
    curve(arc(R, 0, door - half, door + half, 16), '#7a2a17', 12 * unit);
    curve(arc(R, 0, door - half, door + half, 16), '#dd571f', 8 * unit);

    // Rafters recede into the cutaway as the camera turns.
    if (state.ov.uni) {
      const nearRoof = patches.some(p => p.surf === 'roof' && p.pts.some(n => cos(n.az - yaw) < 0));
      for (let i = 0; i < uni; i++) {
        const a = door + (i + .5) * tau / uni;
        const visibility = clamp(cos(a - yaw) * 3 + .6, 0, 1);
        const outer = point(R, a, W), inner = point(T, a, H);
        ctx.globalAlpha = (visibility + (1 - visibility) * (nearRoof ? .23 : .045)) * (1 - .72 * depth ** 4);
        curve([outer, inner], '#85411e', 4.1 * unit);
        curve([outer, inner], grad(outer, inner, '#ce6427', '#eea951', '#b83e13'), 2.6 * unit);
      }
      ctx.globalAlpha = 1;
    }

    // Two painted supports and the thick wooden crown ring.
    const lip = T * .14;
    for (const sign of [-1, 1]) {
      const a = door + sign * PI / 2;
      const pole = z => point(T, a, z);
      curve([pole(0), pole(H)], '#733019', 10 * unit);
      curve([pole(0), pole(H)], '#c84c1c', 7 * unit);
      ctx.lineCap = 'butt';
      for (const f of [.05, .09, .85, .89]) curve([pole(H * f), pole(H * (f + .018))], '#ffb948', 8 * unit);
      ctx.lineCap = 'round';
    }
    curve(arc(T, H - lip), '#7b2c13', 8 * unit);
    curve(arc(T, H - lip / 2), '#bc4218', 9 * unit);
    curve(arc(T, H), '#f39b3a', 8 * unit);
    curve(arc(T, H), '#9e3810', 3 * unit);
    if (state.urkh === 'half') {
      curve(arc(T, H, door + PI / 2, door + 1.5 * PI), '#74543c', unit, '#eee4ce');
    }

    // The rays are parallel. Join corresponding points on the rim and the
    // receiving surfaces with translucent strips, then draw the exact patch.
    if (patches.length) {
      const E = window.ToonoEngine;
      const direction = sun.s.map(v => -v);
      const rays = E.apertureBoundary(state.ger, state.urkh, state.doorAz, 80).map(([x, y]) => {
        const hit = E.trace([x, y, H], direction, state.ger);
        return hit && [point(Math.hypot(x, y), Math.atan2(x, y), H), project(E.toNet(hit, state.ger))];
      });
      for (let i = 0; i < rays.length; i++) {
        const next = rays[(i + 1) % rays.length];
        if (!rays[i] || !next) continue;
        const [a, b] = rays[i], [c, d] = next;
        curve([a, b, d, c], null, 0, '#fff49c44');
      }
      for (const patch of patches) {
        ctx.shadowBlur = 12 * unit; ctx.shadowColor = '#ffbe09';
        curve(patch.pts.map(project), '#de7900', 1.6, '#ffdb31e8');
        ctx.shadowBlur = 0;
      }
    } else if (sun.alt <= 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = '#20325e66'; ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    }

    if (state.ov.labels) {
      const label = (p, key) => text(p, tr(key), '#6c3218');
      label(point(R, yaw - .95, W * .5), 'lblWall');
      label(point((R + T) / 2, yaw + 1, (H + W) / 2), 'lblRoof');
      label(point(0, 0, H), 'lblToono');
      label(point(.65 * R, door + PI), 'lblKhoimor');
      label(point(R, door), 'lblDoor');
    }

    // Additional hour systems use the same world coordinates as the light.
    function spoke(a, color) {
      curve([point(0, a), point(R, a), point(R, a, W)], color, 1.5);
    }
    if (state.ov.wedges) {
      for (let i = 0; i < 12; i++) {
        const a = door + i * PI / 6;
        spoke(a + PI / 12, '#56371d99');
        text(point(.8 * R, a), animal(i), '#4c2c15');
      }
    }
    function sectors(data, color, r) {
      if (!data) return;
      for (const m of data.marks) spoke(m.az, ['rise', 'set'].includes(m.kind) ? '#d97a00' : color);
      for (const n of data.names) {
        if (n.span * sc * r > font * 2.2) text(point(r, n.az), animal(n.idx), color);
      }
    }
    sectors(overlays.sectors, '#1d5f9c', .68 * R);
    sectors(overlays.temporal, '#247942', .5 * R);
    if (overlays.sundial) {
      for (const hour of overlays.sundial) {
        for (const line of hour.lines) curve(line.map(project), '#b02a6b', 1.4);
        text(project(hour.end), hour.label, '#8a1f52');
      }
      if (overlays.foot) {
        ctx.beginPath(); ctx.arc(...project(overlays.foot), 4, 0, tau);
        ctx.fillStyle = '#8a1f52'; ctx.fill();
      }
    }
    if (overlays.today) {
      for (const line of overlays.today) curve(line.map(project), '#1f6fb2', 2);
    }
    // A north pointer stays in the corner while the ger turns.
    labels.length = 0;
    ctx.translate(35, 36);
    ctx.rotate(-yaw);
    curve([[0, -16], [6, 6], [0, 3], [-6, 6]], null, 0, '#a4471b');
    curve([[0, 16], [6, 6], [0, 3], [-6, 6]], null, 0, '#c7ad89');
    ctx.translate(0, -25); ctx.rotate(yaw);
    text([0, 0], tr('compass')[0], '#703b1e', 12);
    ctx.restore();
  }
  return { draw };
};
