// 3D 블록 화면. 규칙은 모르고, view.js가 시키는 대로 보여주기만 한다.
var Scene3D = (() => {
  const none = { look() {}, stress() {}, pose() {}, motion() {}, doors() {} };
  if (typeof THREE === "undefined") return none;
  const box = document.getElementById("scene");
  let gl;
  try { gl = new THREE.WebGLRenderer({ antialias: true }); } catch { return none; }
  gl.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  gl.shadowMap.enabled = true;
  box.prepend(gl.domElement);
  const calmMotion = matchMedia("(prefers-reduced-motion:reduce)").matches;

  const world = new THREE.Scene();
  world.background = new THREE.Color("#7fd0ff");
  const cam = new THREE.PerspectiveCamera(60, 1, .1, 80);
  world.add(new THREE.HemisphereLight("#ffffff", "#b9bfd0", .9));
  const sun = new THREE.DirectionalLight("#fff6e0", .42);
  sun.position.set(-4, 9, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -5 });
  world.add(sun);

  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  // 모서리가 살짝 둥근 블록
  const block = (w, h, d, m, x = 0, y = 0, z = 0, parent = world, r = .08) => {
    const b = Math.min(r, w / 3, h / 3, d / 3), a = w / 2 - b, e = h / 2 - b, s = new THREE.Shape();
    s.moveTo(-a, -e); s.lineTo(a, -e); s.lineTo(a, e); s.lineTo(-a, e);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 1 });
    g.translate(0, 0, -(d / 2 - b));
    const o = new THREE.Mesh(g, m.isMaterial ? m : mat(m));
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
    parent.add(o); return o;
  };
  const group = (x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // ── 지하철 안 ──
  block(16, .4, 7, "#9aa3b5", 0, -.2, .6);
  for (let i = -3; i <= 3; i++) block(1.9, .04, .5, "#ffd23e", i * 2.2, .02, -1.9);
  for (const k of [-1, 1]) {
    block(5, 2.6, .4, "#eef1f6", k * 4.5, 1.3, -2.6);
    block(5, 1.6, .4, "#eef1f6", k * 4.5, 7.2, -2.6);
    block(.5, 4, .42, "#eef1f6", k * 2.25, 4.4, -2.6);
    block(.5, 4, .42, "#eef1f6", k * 5.6, 4.4, -2.6);
    block(.22, 8, .6, "#ff5a4e", k * 1.98, 4, -2.45);
    block(4.4, .6, 1.5, "#2f7df6", k * 4.4, 1.35, -1.75);
    block(4.4, 1.7, .4, "#1f62d0", k * 4.4, 2.4, -2.3);
    block(.16, 8, .16, "#ffd23e", k * 2.15, 4, -1.1);
  }
  block(4.1, 1.2, .5, "#eef1f6", 0, 7.4, -2.6);
  block(16, .14, .14, "#ffd23e", 0, 6.25, .1);
  const doors = [-1, 1].map(k => {
    const g = group(k * .95, 0, -2.75);
    block(1.86, 2.8, .18, "#c3cbd8", 0, 1.4, 0, g);
    block(1.86, .9, .18, "#c3cbd8", 0, 6.4, 0, g);
    block(.4, 3.4, .18, "#c3cbd8", -.73, 4.4, 0, g); block(.4, 3.4, .18, "#c3cbd8", .73, 4.4, 0, g);
    return g;
  });

  // ── 창밖 ──
  const city = group(0, 0, -14);
  const colors = ["#ff8f5a", "#5ac8a8", "#ffd23e", "#a58bff", "#ff7fa5", "#5aa9ff"];
  for (let i = 0; i < 16; i++) {
    const h = 4 + (i * 7 % 5) * 1.3;
    block(2.6, h, 2, colors[i % 6], i * 3 - 24, h / 2 - 1, 0, city).castShadow = false;
    for (let j = 0; j < 3; j++) block(.5, .5, .1, "#fffbe0", i * 3 - 24.6 + (j % 2) * 1.2, h - 2 - j * .9, 1.05, city).castShadow = false;
  }
  const platform = group(0, 0, 0); platform.visible = false;
  block(16, .4, 5, "#d9c9a3", 0, -.2, -5.6, platform);
  block(16, 9, .4, "#fff3d6", 0, 4, -8, platform);
  block(16, .9, .3, "#ff8f3a", 0, 5.4, -7.7, platform);

  // ── 블록 사람 ──
  const LOOKS = [
    { shirt: "#22b573", pants: "#2c3e66", hair: "#3a2a22", style: "short", skin: "#ffcf9a" },
    { shirt: "#ff5fa2", pants: "#6a3fa0", hair: "#6b3a1e", style: "long", skin: "#ffdcb4" },
    { shirt: "#4d5668", pants: "#23272f", hair: "#b7bbc2", style: "bald", skin: "#eebf90", glasses: 1 },
    { shirt: "#ffb52e", pants: "#3b6fd1", hair: "#23222b", style: "bob", skin: "#f7c793", glasses: 1 },
    { shirt: "#8257e6", pants: "#2b2b38", hair: "#ff4b3e", style: "cap", skin: "#d99a66" },
    { shirt: "#23232b", pants: "#8c1d2b", hair: "#15151a", style: "mean", skin: "#e0a878" }
  ];
  const MEAN = LOOKS.length - 1;
  const hairFor = (style, m, g) => {
    if (style === "mean") { // 짧은 모히칸, 금목걸이
      block(1.4, .12, 1.26, m, 0, .66, 0, g); block(.34, .42, 1.3, m, 0, .86, 0, g);
      block(1.1, .14, .16, "#ffc21a", 0, -.8, .52, g); block(.3, .34, .16, "#ffc21a", 0, -1.02, .54, g);
      return;
    }
    if (style === "bald") { for (const k of [-1, 1]) block(.14, .5, 1, m, k * .72, .1, -.1, g); return; }
    block(1.46, .34, 1.36, m, 0, .66, -.02, g, .12);
    block(1.46, 1, .3, m, 0, .2, -.6, g);
    if (style === "short") { block(.6, .22, .2, m, -.34, .46, .62, g); block(.5, .16, .2, m, .3, .5, .62, g); }
    if (style === "bob" || style === "long") {
      const h = style === "long" ? 2 : 1.25;
      for (const k of [-1, 1]) block(.2, h, 1, m, k * .74, .75 - h / 2, -.12, g);
      block(1.5, h, .26, m, 0, .75 - h / 2, -.62, g);
      block(1.4, .24, .18, m, 0, .5, .64, g);
    }
    if (style === "cap") block(1.3, .12, .7, m, 0, .5, .85, g);
  };
  const human = (L, parent) => {
    const g = group(0, 0, 0, parent), skin = mat(L.skin), shirt = mat(L.shirt), pants = mat(L.pants);
    const limb = (x, y, m, tip, w) => {
      const p = group(x, y, 0, g);
      block(w, 1.5, .8, m, 0, -.75, 0, p); block(w, .5, .8, tip, 0, -1.7, 0, p);
      return p;
    };
    const legs = [limb(-.46, 1.95, pants, mat("#f4f6fa"), .86), limb(.46, 1.95, pants, mat("#f4f6fa"), .86)];
    block(1.84, 1.95, .92, shirt, 0, 2.95, 0, g);
    const arms = [limb(-1.32, 3.85, shirt, skin, .74), limb(1.32, 3.85, shirt, skin, .74)];
    const head = group(0, 4.65, 0, g);
    block(1.36, 1.3, 1.22, skin, 0, 0, 0, head, .2);
    hairFor(L.style, mat(L.hair), head);
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const tex = new THREE.CanvasTexture(cv);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    face.position.set(0, -.04, .625); head.add(face);
    return { g, skin, legs, arms, head, cv, tex, L };
  };
  const drawFace = (h, t, asleep) => {
    if (h.L.style === "mean") t = .45 + t * .55; // 가만있어도 인상을 쓴다
    const c = h.cv.getContext("2d"), dark = "#1d1a22";
    c.clearRect(0, 0, 256, 256); c.lineCap = c.lineJoin = "round"; c.strokeStyle = c.fillStyle = dark;
    const line = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    for (const k of [-1, 1]) {
      const x = 128 + k * 46;
      if (asleep) { line(9, [x - 17, 118], [x, 126], [x + 17, 118]); continue; }
      c.fillStyle = dark; c.beginPath(); c.ellipse(x, 118, 15, 23 - t * 8, 0, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 5, 110, 5, 0, 7); c.fill();
      const tilt = -7 + t * 25;
      line(12, [x + k * 24, 80 - tilt / 2 + t * 6], [x - k * 22, 80 + tilt / 2 + t * 6]);
      if (h.L.glasses) { c.lineWidth = 7; c.strokeRect(x - 30, 88, 60, 58); c.strokeStyle = dark; }
    }
    if (h.L.glasses && !asleep) line(7, [112, 112], [144, 112]);
    if (t >= 1) {
      c.fillStyle = "#5a0e12"; c.beginPath(); c.rect(86, 166, 84, 48); c.fill();
      c.fillStyle = "#fff"; c.fillRect(86, 166, 84, 14); c.fillRect(86, 202, 84, 12);
      c.lineWidth = 7; c.strokeRect(86, 166, 84, 48);
    } else {
      c.lineWidth = 10; c.beginPath(); c.moveTo(94, 182); c.quadraticCurveTo(128, 182 + 34 - t * 74, 162, 182); c.stroke();
    }
    if (t > .6) { c.strokeStyle = "#a30d12"; line(8, [204, 36], [214, 48], [228, 42]); line(8, [206, 70], [214, 58], [228, 66]); }
    h.tex.needsUpdate = true;
  };

  // 맞은편에 앉아 조는 승객
  [[-3.6, 3], [3.7, 4]].forEach(([x, i]) => {
    const h = human(LOOKS[i], world);
    h.g.position.set(x, -.1, -1.5); h.g.scale.setScalar(.86);
    h.legs.forEach(l => l.rotation.x = -1.35); h.arms.forEach(a => a.rotation.x = -.5);
    h.head.rotation.set(.3, 0, x < 0 ? -.22 : .22); drawFace(h, 0, true);
  });

  // 앉아 있는 나: 무릎과 손
  const me = group(0, 0, 0), jeans = mat("#3558b8"), mySkin = mat("#ffcf9a"), sleeve = mat("#ff8f3a");
  const hands = [-1, 1].map(k => {
    block(.8, .7, 2, jeans, k * .52, 2, 3.75, me);
    const h = group(k * .62, 2.5, 3.75, me);
    block(.4, .3, .4, mySkin, 0, 0, -.2, h); block(.42, .32, .9, sleeve, 0, 0, .42, h);
    return h;
  });

  const steam = Array.from({ length: 14 }, () => { const m = block(.26, .26, .26, "#ffffff", 0, 0, 0); m.visible = m.castShadow = false; return m; });

  // ── 상태와 움직임 ──
  let hero, lookNow = -1, temper = 0, faceKey = "", pose = "", poseAt = 0, move = "", moveAt = 0, open = false, slide = 0, from = 0;
  const red = new THREE.Color("#e8200f"), base = new THREE.Color();
  const now = () => performance.now() / 1000;
  const paint = () => {
    base.set(hero.L.skin); hero.skin.color.copy(base).lerp(red, temper ** 1.4);
    const key = lookNow + ":" + Math.round(temper * 20) + (temper >= 1);
    if (key !== faceKey) { faceKey = key; drawFace(hero, temper); }
  };
  const api = {
    look(i, mean) {
      i = mean ? MEAN : i % MEAN;
      if (i === lookNow) return;
      if (hero) {
        world.remove(hero.g); hero.tex.dispose();
        hero.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      }
      lookNow = i; hero = human(LOOKS[i], world); temper = 0; paint();
    },
    stress(t) { temper = Math.min(1, t); if (hero) paint(); },
    pose(p) { pose = p; poseAt = now(); from = p === "enter" ? -6 : 0; },
    motion(m) { move = m; moveAt = now(); },
    doors(o) { open = o; platform.visible = o || slide > .02; }
  };

  const bump = (t, len) => t < len ? Math.sin(Math.PI * t / len) : 0;
  let before = now();
  const frame = () => {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(.05, t - before); before = t;
    slide += ((open ? 1 : 0) - slide) * Math.min(1, dt * 9);
    doors.forEach((d, i) => d.position.x = (i ? 1 : -1) * (.95 + slide * 1.8));
    platform.visible = open || slide > .02;
    if (!open && !calmMotion) { city.position.x -= dt * 6; if (city.position.x < -9) city.position.x += 18; }

    const m = t - moveAt, live = calmMotion ? 0 : 1, rock = open ? 0 : Math.sin(t * 9) * .012 * live;
    let up = 0, yaw = 0, roll = 0, lift = 0;
    if (move === "hop") { up = Math.abs(Math.sin(m * 11)) * bump(m, .57) * .4; lift = bump(m, .57) * .35; }
    if (move === "sway") { roll = Math.sin(m * 11) * bump(m, .57) * .06; lift = bump(m, .6) * .6; }
    if (move === "look") yaw = bump(m, .65) * .38;
    const hit = pose === "slap" ? t - poseAt - .55 : -1;
    if (hit > 0 && live) { roll = Math.exp(-hit * 1.6) * .75 * Math.min(1, hit * 14); yaw = roll * .7; up = -Math.min(.7, hit * 3) * .8; }
    if (move === "rise") { up = bump(m, .75) * 1.5; lift = -bump(m, .75) * .3; }
    cam.position.set(0, 3.45 + (up * live) + rock, 5.3);
    cam.rotation.set(.03 - up * .1 * live, yaw * live, roll * live);
    me.position.y = up * .5 * live; hands.forEach(h => h.position.y = 2.5 + lift * live);

    if (hero) {
      const p = t - poseAt, g = hero.g; let walk = 0;
      g.position.set(0, 0, 0); g.rotation.y = 0; g.visible = pose !== "wait";
      let hold = 1;
      if (pose === "rage") {
        if (p < .6) { g.position.x = Math.sin(p * 70) * .07 * live; hero.legs[0].rotation.x = -Math.abs(Math.sin(p * 16)) * .5; hold = 0; }
        else { const q = p - .6; g.position.x = -q * q * 17; g.rotation.y = -1.3; walk = 1; hold = 0; }
      } else if (pose === "slap") { // 다가와서 → 휘두르고 → 가버린다
        const away = Math.max(0, p - 1.2);
        g.position.set(-away * away * 14, 0, Math.min(1, p / .4) * 1.1); g.rotation.y = away ? -1.3 : p < .5 ? -.35 : .5;
        walk = away ? 1 : 0; hold = 0;
      } else if (pose === "off") {
        g.rotation.y = Math.min(1, p * 5) * Math.PI; g.position.z = -Math.max(0, p - .15) * 9; g.visible = p < .75; walk = 1; hold = 0;
      } else if (pose === "enter") {
        const q = Math.min(1, p / .5); g.position.x = from * (1 - q) ** 2; g.rotation.y = q < 1 ? 1.1 * (1 - q) : 0; walk = q < 1 ? 1 : 0; hold = q;
      }
      const s = walk ? Math.sin(t * 20) * .8 : 0;
      if (!(pose === "rage" && p < .6)) hero.legs[0].rotation.x = s;
      hero.legs[1].rotation.x = -s;
      hero.arms[0].rotation.x = pose === "rage" ? -2.6 : -s - temper * .25;
      hero.arms[1].rotation.x = hold ? -Math.PI * hold : pose === "rage" ? -2.6 : s;
      const threat = hero.L.style === "mean" && temper >= CONFIG.mean.slapFrom / CONFIG.stressMax && !pose.match(/rage|off|slap/);
      if (threat) hero.arms[0].rotation.x = -2.2 + Math.sin(t * 22) * .12 * live; // 주먹을 든다
      hero.arms[1].rotation.z = 0;
      if (pose === "slap" && p < 1.2) {
        const w = Math.min(1, p / .4), k = Math.min(1, Math.max(0, (p - .45) / .13));
        hero.arms[1].rotation.x = -1.7 * w; hero.arms[1].rotation.z = 1.2 * w - 2.3 * k;
      }
      hero.head.rotation.x = temper * .12;
      hero.head.rotation.z = temper > .6 ? Math.sin(t * 30) * .025 * live : Math.sin(t * 1.6) * .03 * live;
      steam.forEach((c, i) => {
        const star = hit > 0;
        c.visible = star || pose === "rage" && p < .75;
        if (!c.visible) return;
        c.material.color.set(star ? "#ffd23e" : "#ffffff");
        if (star) { // 눈앞에 별이 돈다
          const a = t * 5 + i * .45;
          c.position.set(Math.cos(a) * 1.5, 3.5 + Math.sin(a * 2) * .35 + .4, 2.4 + Math.sin(a) * .5); c.rotation.z = a; c.scale.setScalar(.55);
          return;
        }
        const k = i % 2 ? 1 : -1, a = (p * 1.7 + i / 14) % 1;
        c.position.set(g.position.x + k * (.8 + a * 1.3), 4.75 + a * 1.1, .2);
        c.rotation.z = a * 3; c.scale.setScalar(.6 + a);
      });
    }
    gl.render(world, cam);
  };
  const fit = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = cam.aspect < .85 ? 66 : 60; cam.updateProjectionMatrix();
  };
  const watch = new ResizeObserver(fit); watch.observe(box); fit();
  frame();
  return api;
})();
