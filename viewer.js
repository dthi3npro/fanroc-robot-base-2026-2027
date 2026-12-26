// Interactive 3D viewer for Robot base FAnRoC 2026–2027 (hero viewer, 10-step assembly viewer, and 3D field)
(() => {
  const ROLL = [['roller', 'bands', 'roller_axle']];
  const cache = new Map();

  // Part catalog: Vietnamese name, material group, dimensions, explode vector (in robot Z-up mm), assembly step (1..10)
  const PART_INFO = {
    deck:         { label: 'Sàn robot chính', mat: 'formex5', dim: '224 × 249 × 5 mm', exp: [0, 0, 26], step: 1 },
    plate_l:      { label: 'Tấm đỡ roller trái', mat: 'formex5', dim: '75 × 46 × 5 mm', exp: [-30, -42, 6], step: 1 },
    plate_r:      { label: 'Tấm đỡ roller phải', mat: 'formex5', dim: '75 × 46 × 5 mm', exp: [30, -42, 6], step: 1 },
    servo_shelf:  { label: 'Kệ servo MG996R', mat: 'formex5', dim: '37 × 30 × 5 mm', exp: [44, -46, 4], step: 1 },

    bracket_fl:   { label: 'Giá motor trước trái (PLA)', mat: 'print3d', dim: '11 × 43 × 42 mm', exp: [-24, -18, -18], step: 2 },
    bracket_fr:   { label: 'Giá motor trước phải (PLA)', mat: 'print3d', dim: '11 × 43 × 42 mm', exp: [24, -18, -18], step: 2 },
    bracket_bl:   { label: 'Giá motor sau trái (PLA)', mat: 'print3d', dim: '11 × 43 × 42 mm', exp: [-24, 18, -18], step: 2 },
    bracket_br:   { label: 'Giá motor sau phải (PLA)', mat: 'print3d', dim: '11 × 43 × 42 mm', exp: [24, 18, -18], step: 2 },

    motor_fl:     { label: 'Motor TT trước trái', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [-48, -22, -26], step: 3 },
    motor_fr:     { label: 'Motor TT trước phải', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [48, -22, -26], step: 3 },
    motor_bl:     { label: 'Motor TT sau trái', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [-48, 22, -26], step: 3 },
    motor_br:     { label: 'Motor TT sau phải', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [48, 22, -26], step: 3 },

    wheel_fl:     { label: 'Bánh Mecanum trước trái (Loại A)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [-84, -26, -30], step: 4 },
    wheel_fr:     { label: 'Bánh Mecanum trước phải (Loại B)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [84, -26, -30], step: 4 },
    wheel_bl:     { label: 'Bánh Mecanum sau trái (Loại B)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [-84, 26, -30], step: 4 },
    wheel_br:     { label: 'Bánh Mecanum sau phải (Loại A)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [84, 26, -30], step: 4 },

    roller:       { label: 'Lõi roller dây thun (PLA)', mat: 'print3d', dim: '176 × Ø36 mm', exp: [0, -72, -6], step: 5 },
    roller_axle:  { label: 'Trục thép roller Ø4 mm', mat: 'elec', dim: 'Ø4 × 195 mm', exp: [0, -72, -6], step: 5 },
    bands:        { label: '4 sợi dây thun gom bóng', mat: 'elec', dim: 'Dây thun dài', exp: [0, -72, -6], step: 5 },
    roller_servo: { label: 'Servo MG996R 360° quay roller', mat: 'elec', dim: '40 × 20 × 43 mm', exp: [54, -52, 18], step: 5 },

    gate_bracket: { label: 'Giá servo cửa giữ bóng (PLA)', mat: 'print3d', dim: '11 × 18 × 39 mm', exp: [-42, -72, 22], step: 6 },
    gate_servo:   { label: 'Servo SG90 đóng/mở cửa', mat: 'elec', dim: '23 × 12 × 29 mm', exp: [-54, -76, 26], step: 6 },
    gate:         { label: 'Cửa giữ bóng (PETG)', mat: 'print3d', dim: '203 × 10 × 63 mm', exp: [0, -86, 40], step: 6 },

    guide_l:      { label: 'Vách trái hộp bóng', mat: 'formex3', dim: '243 × 55 × 3 mm', exp: [-24, 0, -42], step: 7 },
    guide_r:      { label: 'Vách phải hộp bóng', mat: 'formex3', dim: '243 × 55 × 3 mm', exp: [24, 0, -42], step: 7 },
    back_stop:    { label: 'Tấm chặn sau hộp bóng', mat: 'formex3', dim: '162 × 46 × 3 mm', exp: [0, 48, -42], step: 7 },
    box_floor:    { label: 'Sàn hộp bóng (dốc 3°)', mat: 'formex3', dim: '162 × 205 × 3 mm', exp: [0, 0, -74], step: 7 },
    ramp:         { label: 'Dốc dẫn bóng sau roller (PLA)', mat: 'print3d', dim: '162 × 30 × 4.5 mm', exp: [0, -56, -54], step: 7 },

    side_guard_l: { label: 'Tấm chắn hông trái (Formex thêm)', mat: 'formex3', dim: '100 × 45 × 3 mm', exp: [-64, 0, -8], step: 8, extra: true },
    side_guard_r: { label: 'Tấm chắn hông phải (Formex thêm)', mat: 'formex3', dim: '100 × 45 × 3 mm', exp: [64, 0, -8], step: 8, extra: true },
    rear_bumper:  { label: 'Cản sau / Bảng số đội (Formex thêm)', mat: 'formex3', dim: '224 × 38 × 3 mm', exp: [0, 68, 44], step: 8, extra: true },

    battery:      { label: 'Đế 2 pin 18650 nối tiếp (7,4 V)', mat: 'elec', dim: '77 × 41 × 21 mm', exp: [0, 26, 62], step: 9 },
    board:        { label: 'Mạch ThingBot C3 (ESP32-C3)', mat: 'elec', dim: '80 × 55 × 18 mm', exp: [0, -14, 64], step: 9 },
    receiver:     { label: 'Receiver tay PS2 không dây', mat: 'elec', dim: '20 × 30 × 15 mm', exp: [36, 12, 64], step: 9 },
    power_switch: { label: 'Công tắc nguồn chính', mat: 'elec', dim: '15 × 21 × 22 mm', exp: [-44, 0, 56], step: 9 },

    hood_riser_l: { label: 'Chân đỡ nắp che trái (Formex thêm)', mat: 'formex3', dim: '140 × 30 × 3 mm', exp: [-34, 0, 84], step: 10, extra: true },
    hood_riser_r: { label: 'Chân đỡ nắp che phải (Formex thêm)', mat: 'formex3', dim: '140 × 30 × 3 mm', exp: [34, 0, 84], step: 10, extra: true },
    hood_top:     { label: 'Nắp bảo vệ mạch & pin (Formex thêm)', mat: 'formex3', dim: '168 × 140 × 3 mm', exp: [0, 0, 120], step: 10, extra: true },
  };

  const MAT_LABELS = {
    formex5: 'Formex 5 mm (CNC)',
    formex3: 'Formex 3 mm (CNC / cắt tay)',
    print3d: 'In 3D (PLA / PETG)',
    elec:    'Điện tử & Cơ khí mua ngoài',
  };

  const ASSEMBLY_STEPS = [
    {
      title: 'Bước 1 — Khung sàn & tấm đỡ Formex 5 mm',
      desc: 'Cắt tấm Formex 5 mm gồm sàn robot (224×249 mm), 2 tấm đỡ roller ở mũi và kệ servo MG996R. Kiểm tra lỗ luồn trục roller và lỗ trục cửa trên 2 tấm đỡ.',
      cam: [1.1, 0.9, 1.35],
    },
    {
      title: 'Bước 2 — Bắt 4 giá motor TT (in 3D PLA)',
      desc: 'Bắt 4 giá motor in 3D xuống mặt dưới sàn Formex 5 mm bằng vít M3 tại 4 góc đối xứng.',
      cam: [1.05, -0.55, 1.45],
    },
    {
      title: 'Bước 3 — Lắp 4 motor giảm tốc TT',
      desc: 'Gắn 4 motor TT vào 4 giá motor, hướng trục đầu ra ra ngoài 2 bên hông robot. Luồn dây motor lên trên qua khe sàn.',
      cam: [1.15, 0.45, 1.4],
    },
    {
      title: 'Bước 4 — Lắp 4 bánh Mecanum 60 mm theo hình chữ X',
      desc: 'Trước trái & sau phải lắp bánh loại A; trước phải & sau trái lắp bánh loại B. Nhìn từ trên xuống, các con lăn chéo tạo thành chữ X thì robot mới chạy ngang chuẩn.',
      cam: [0.05, 1.85, 0.45],
    },
    {
      title: 'Bước 5 — Lắp roller dây thun & servo MG996R 360°',
      desc: 'Luồn 4 sợi dây thun qua 2 đĩa roller (PLA), xỏ trục thép Ø4 mm dài 195 mm qua 2 tấm đỡ ở mũi. Gắn servo MG996R 360° lên kệ servo bên phải và nối khớp với trục roller.',
      cam: [0.85, 0.55, -1.55],
    },
    {
      title: 'Bước 6 — Lắp cửa giữ bóng (PETG) & servo SG90',
      desc: 'Dán giá servo SG90 ra mặt ngoài tấm đỡ trái, luồn trục cửa giữ bóng qua 2 lỗ nhỏ ở đầu mũi. Chỉnh góc servo sao cho cửa dựng thẳng lúc mở và cách sàn sân ~6 mm lúc đóng.',
      cam: [-0.95, 0.65, -1.45],
    },
    {
      title: 'Bước 7 — Ghép hộp chứa bóng Formex 3 mm & dốc dẫn bóng',
      desc: 'Dán 2 vách bên (243×55 mm) và tấm chặn sau (162×46 mm) dưới sàn. Kẹp sàn hộp bóng (162×205 mm) dốc 3° về phía mũi (mép trước cách sàn 2 mm), dán dốc dẫn bóng PLA ngay sau roller.',
      cam: [1.05, -0.35, -1.45],
    },
    {
      title: 'Bước 8 — Ốp chắn hông & cản sau Formex 3 mm (Bổ sung)',
      desc: 'Dán 2 tấm chắn hông Formex 3 mm (100×45 mm) giữa bánh trước và bánh sau để che motor và chống kẹt bóng. Gắn cản sau / bảng số đội (224×38 mm) phía đuôi sàn.',
      cam: [1.25, 0.65, 1.35],
    },
    {
      title: 'Bước 9 — Lắp mạch ThingBot C3, pin 18650, receiver PS2 & công tắc',
      desc: 'Gắn đế 2 pin 18650 nối tiếp (đo đủ 7–8,4 V), mạch ThingBot C3, receiver PS2 và công tắc nguồn lên mặt sàn. Đấu dây đúng theo sơ đồ trước khi đóng nắp.',
      cam: [0.85, 1.15, 1.25],
    },
    {
      title: 'Bước 10 — Đóng nắp Formex 3 mm bảo vệ mạch & hoàn thiện',
      desc: 'Gắn 2 chân đỡ (140×30 mm) và nắp che mạch Formex 3 mm (168×140 mm, có cửa sổ quan sát hộp bóng phía trước). Nạp code PS2, kiểm tra chiều quay 4 bánh và test gom/nhả bóng!',
      cam: [1.15, 0.85, 1.5],
    },
  ];

  window.FANROC_ASSEMBLY_STEPS = ASSEMBLY_STEPS;
  window.FANROC_PART_INFO = PART_INFO;

  function bg() {
    const th = document.documentElement.dataset.theme;
    const dark = th === 'dark' || (th !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    return new THREE.Color(dark ? 0x162019 : 0xedf3ed);
  }

  async function loadModelData(base, onProgress) {
    if (cache.has(base)) return cache.get(base);
    const promise = (async () => {
      const meta = await (await fetch(base + '.json')).json();
      const r = await fetch(base + '.txt');
      if (!r.ok) throw new Error('fetch');
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let txt = '', got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        txt += dec.decode(value, { stream: true });
        got += value.length;
        if (onProgress) onProgress(got);
      }
      const bin = atob(txt.trim());
      const buf = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) buf[k] = bin.charCodeAt(k);
      return { meta, buf };
    })();
    cache.set(base, promise);
    return promise;
  }

  function makeBoxMesh(x0, x1, y0, y1, z0, z1, colorHex) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const m = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.62, metalness: 0.04 })
    );
    return m;
  }

  function addExtraFormexParts(root, parts) {
    // All dimensions in mm (robot Z-up coordinates), matching robot-base-formex-3mm.svg
    const addSingle = (name, meshes) => {
      const grp = new THREE.Group();
      for (const m of meshes) {
        m.userData.partName = name;
        grp.add(m);
      }
      root.add(grp);
      parts[name] = grp;
    };

    // 1. Side guards between front and rear wheels (100 x 45 x 3 mm)
    addSingle('side_guard_l', [makeBoxMesh(-115, -112, -50, 50, 20, 65, '#3b5266')]);
    addSingle('side_guard_r', [makeBoxMesh(112, 115, -50, 50, 20, 65, '#3b5266')]);

    // 2. Rear bumper / team number plate (224 x 38 x 3 mm)
    addSingle('rear_bumper', [makeBoxMesh(-112, 112, 122, 125, 65, 103, '#2f7d3a')]);

    // 3. Electronics hood risers (140 x 30 x 3 mm)
    addSingle('hood_riser_l', [makeBoxMesh(-84, -81, -45, 95, 65, 95, '#d9e3db')]);
    addSingle('hood_riser_r', [makeBoxMesh(81, 84, -45, 95, 65, 95, '#d9e3db')]);

    // 4. Electronics hood top plate (168 x 140 x 3 mm) with a front viewing/cable cutout (120 x 42 mm)
    // Cutout spans X:[-60, 60], Y:[-27, 15]
    addSingle('hood_top', [
      makeBoxMesh(-84, 84, -45, -27, 95, 98, '#eef3ee'),   // front strip
      makeBoxMesh(-84, 84, 15, 95, 95, 98, '#eef3ee'),     // back panel over battery & board
      makeBoxMesh(-84, -60, -27, 15, 95, 98, '#eef3ee'),   // left frame strip
      makeBoxMesh(60, 84, -27, 15, 95, 98, '#eef3ee'),     // right frame strip
    ]);
  }

  async function build(el) {
    const msg = el.querySelector('.vmsg');
    if (!window.THREE || !THREE.OrbitControls) {
      if (msg) msg.textContent = 'Không tải được thư viện 3D Three.js.';
      return;
    }

    const base = el.dataset.model;
    const isBaseRobot = base === 'm/base';
    const isAssembly = el.dataset.mode === 'assembly';

    let meta, buf;
    try {
      const data = await loadModelData(base, got => {
        if (msg) msg.textContent = 'Đang tải bản 3D… ' + Math.round(got / 1024) + ' KB';
      });
      meta = data.meta;
      buf = data.buf;
    } catch (e) {
      if (msg) msg.textContent = 'Không tải được bản 3D. Thử tải lại trang.';
      return;
    }

    const V = meta.verts, T3 = meta.tris * 3;
    const P = new Float32Array(buf.buffer, 0, V * 3);
    const N = new Float32Array(buf.buffer, V * 12, V * 3);
    const I = new Uint32Array(buf.buffer, V * 24, T3);

    const canvas = el.querySelector('canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    scene.background = bg();

    const root = new THREE.Group();
    root.rotation.x = -Math.PI / 2; // model files are Z-up, Three.js is Y-up
    scene.add(root);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x6a7a6e, 0.82));
    const sun = new THREE.DirectionalLight(0xffffff, 0.78);
    sun.position.set(0.6, 1.1, 0.85);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xdff0e8, 0.32);
    fill.position.set(-0.8, 0.4, -0.7);
    scene.add(fill);

    const parts = {};
    const allMeshes = [];

    for (const b of meta.bodies) {
      const [v0, vn] = b.v, [i0, inn] = b.i;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P.slice(v0 * 3, (v0 + vn) * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N.slice(v0 * 3, (v0 + vn) * 3), 3));
      const idx = new Uint32Array(inn);
      for (let k = 0; k < inn; k++) idx[k] = I[i0 + k] - v0;
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(b.c),
        roughness: 0.62,
        metalness: 0.06,
      });
      const m = new THREE.Mesh(g, mat);
      m.userData.partName = b.n;
      const grp = new THREE.Group();
      grp.add(m);
      root.add(grp);
      parts[b.n] = grp;
      allMeshes.push(m);
    }

    if (isBaseRobot) {
      addExtraFormexParts(root, parts);
      for (const name of ['side_guard_l', 'side_guard_r', 'rear_bumper', 'hood_riser_l', 'hood_riser_r', 'hood_top']) {
        parts[name].traverse(o => { if (o.isMesh) allMeshes.push(o); });
      }
    }

    // Store base color & original positions
    const origPos = {};
    for (const [name, grp] of Object.entries(parts)) {
      origPos[name] = grp.position.clone();
      grp.traverse(o => {
        if (o.isMesh) {
          o.userData.origColor = o.material.color.clone();
        }
      });
    }

    const [lo, hi] = meta.box;
    const c = lo.map((v, k) => (v + hi[k]) / 2);
    const size = Math.max(...hi.map((v, k) => v - lo[k]));
    const target = new THREE.Vector3(c[0], c[2], -c[1]);
    const camera = new THREE.PerspectiveCamera(34, 1, size / 100, size * 20);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.target.copy(target);

    const setCamDir = (dx, dy, dz) => {
      camera.position.set(target.x + size * dx, target.y + size * dy, target.z + size * dz);
      controls.target.copy(target);
      controls.update();
    };
    const home = () => setCamDir(1.15, 0.78, 1.52);
    home();
    root.updateMatrixWorld(true);

    // Roller spinner pivot
    const spinners = [];
    if (isBaseRobot && !isAssembly) {
      ROLL.forEach(names => {
        const g = parts[names[0]];
        if (!g) return;
        const box = new THREE.Box3().setFromObject(parts[names[1]] ? parts[names[1]].children[0] : g.children[0]);
        const cc = box.getCenter(new THREE.Vector3());
        const local = root.worldToLocal(cc.clone());
        const piv = new THREE.Group();
        piv.position.copy(local);
        root.add(piv);
        for (const nn of names) {
          const gg = parts[nn];
          if (!gg) continue;
          root.remove(gg);
          gg.position.sub(local);
          piv.add(gg);
          origPos[nn] = gg.position.clone();
        }
        piv.userData.origPos = piv.position.clone();
        spinners.push([piv, -1]);
      });
    }

    // Gate pivot
    let gateP = null, gateOn = false, gateA = 0;
    if (isBaseRobot && parts.gate && !isAssembly) {
      gateP = new THREE.Group();
      gateP.position.set(0, -167, 64);
      root.add(gateP);
      root.remove(parts.gate);
      parts.gate.position.set(0, 167, -64);
      gateP.add(parts.gate);
      gateP.userData.open = Math.PI;
      gateP.userData.origPos = gateP.position.clone();
      origPos.gate = parts.gate.position.clone();
    }

    // State
    let spin = false;
    let explodeVal = 0;
    let extraFormexOn = true;
    let activeFilter = 'all';
    let currentStep = 10;
    let showGhost = true;
    let stepAnimT = 1;
    let autoPlayTimer = null;
    let selectedPart = null;
    let need = true;
    let last = 0;

    function applyExplode(val) {
      explodeVal = val;
      for (const [name, grp] of Object.entries(parts)) {
        const info = PART_INFO[name];
        if (!info) continue;
        const [ex, ey, ez] = info.exp;
        if (name === 'gate' && gateP) {
          gateP.position.set(
            gateP.userData.origPos.x + ex * val,
            gateP.userData.origPos.y + ey * val,
            gateP.userData.origPos.z + ez * val
          );
        } else if (['roller', 'bands', 'roller_axle'].includes(name) && spinners.length) {
          // Move spinner pivot once
          if (name === 'roller') {
            const p = spinners[0][0];
            p.position.set(
              p.userData.origPos.x + ex * val,
              p.userData.origPos.y + ey * val,
              p.userData.origPos.z + ez * val
            );
          }
        } else {
          const op = origPos[name];
          grp.position.set(op.x + ex * val, op.y + ey * val, op.z + ez * val);
        }
      }
      need = true;
    }

    function applyVisuals() {
      if (!isBaseRobot) return;
      for (const [name, grp] of Object.entries(parts)) {
        const info = PART_INFO[name];
        if (!info) continue;

        if (isAssembly) {
          const st = info.step;
          if (st < currentStep) {
            grp.visible = true;
            grp.position.copy(origPos[name]);
            grp.traverse(o => {
              if (!o.isMesh) return;
              o.material.transparent = false;
              o.material.opacity = 1;
              o.material.depthWrite = true;
              o.material.emissive.setHex(selectedPart === name ? 0x3a2208 : 0x000000);
            });
          } else if (st === currentStep) {
            grp.visible = true;
            const ease = 1 - Math.pow(1 - Math.min(1, stepAnimT), 3);
            const k = (1 - ease) * 0.9;
            const [ex, ey, ez] = info.exp;
            const op = origPos[name];
            grp.position.set(op.x + ex * k, op.y + ey * k, op.z + ez * k);
            grp.traverse(o => {
              if (!o.isMesh) return;
              o.material.transparent = false;
              o.material.opacity = 1;
              o.material.depthWrite = true;
              o.material.emissive.setHex(0x6e2800);
            });
          } else {
            grp.visible = showGhost;
            grp.position.copy(origPos[name]);
            grp.traverse(o => {
              if (!o.isMesh) return;
              o.material.transparent = true;
              o.material.opacity = 0.12;
              o.material.depthWrite = false;
              o.material.emissive.setHex(0x000000);
            });
          }
        } else {
          if (info.extra && !extraFormexOn) {
            grp.visible = false;
            continue;
          }
          grp.visible = true;
          const match = activeFilter === 'all' || info.mat === activeFilter;
          grp.traverse(o => {
            if (!o.isMesh) return;
            o.material.transparent = !match;
            o.material.opacity = match ? 1 : 0.14;
            o.material.depthWrite = match;
            if (selectedPart === name) {
              o.material.emissive.setHex(0x552200);
            } else if (activeFilter !== 'all' && match) {
              o.material.emissive.setHex(0x1f2d1a);
            } else {
              o.material.emissive.setHex(0x000000);
            }
          });
        }
      }
      need = true;
    }

    // Inspector badge
    const badge = el.querySelector('.part-badge');
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    canvas.addEventListener('pointerdown', e => {
      downPos = [e.clientX, e.clientY];
    });
    canvas.addEventListener('pointerup', e => {
      if (!isBaseRobot || !downPos) return;
      const dist = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]);
      downPos = null;
      if (dist > 6) return; // was dragging
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const visibleMeshes = allMeshes.filter(m => m.parent && m.parent.visible);
      const hits = raycaster.intersectObjects(visibleMeshes, false);
      if (hits.length) {
        const pname = hits[0].object.userData.partName;
        selectedPart = pname;
        const info = PART_INFO[pname];
        if (badge && info) {
          badge.hidden = false;
          badge.innerHTML = `<strong>${info.label}</strong><span>${MAT_LABELS[info.mat]} • ${info.dim} • Bước ${info.step}</span>`;
        }
      } else {
        selectedPart = null;
        if (badge) badge.hidden = true;
      }
      applyVisuals();
    });

    // Resize & render loop
    const fit = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      need = true;
    };
    new ResizeObserver(fit).observe(canvas);
    fit();
    controls.addEventListener('change', () => { need = true; });

    const loop = t => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      if (spin) {
        for (const [p, s] of spinners) p.rotation.x += s * dt * 14;
        need = true;
      }
      if (gateP) {
        const tg = gateOn ? (gateP.userData.open || Math.PI) : 0;
        if (Math.abs(tg - gateA) > 1e-3) {
          gateA += Math.sign(tg - gateA) * Math.min(Math.abs(tg - gateA), dt * 5);
          gateP.rotation.x = gateA;
          need = true;
        }
      }
      if (isAssembly && stepAnimT < 1) {
        stepAnimT = Math.min(1, stepAnimT + dt * 1.9);
        applyVisuals();
      }
      if (controls.update()) need = true;
      if (need) {
        renderer.render(scene, camera);
        need = false;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    if (msg) msg.remove();

    // Wire up controls
    const expSlider = el.querySelector('input[data-act="explode"]');
    if (expSlider) {
      expSlider.addEventListener('input', () => applyExplode(+expSlider.value / 100));
    }

    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const a = b.dataset.act;
      if (a === 'reset') {
        home();
        if (expSlider) { expSlider.value = 0; applyExplode(0); }
        selectedPart = null;
        if (badge) badge.hidden = true;
        applyVisuals();
      }
      if (a === 'spin') {
        spin = !spin;
        b.textContent = spin ? 'Dừng roller' : 'Bật roller';
        b.classList.toggle('active', spin);
      }
      if (a === 'gate') {
        gateOn = !gateOn;
        const L = b.dataset.labels ? b.dataset.labels.split('|') : ['Hạ cửa giữ bóng', 'Dựng cửa lên'];
        b.textContent = gateOn ? L[1] : L[0];
        b.classList.toggle('active', gateOn);
      }
      if (a === 'formex-extra') {
        extraFormexOn = !extraFormexOn;
        b.textContent = extraFormexOn ? 'Ẩn ốp Formex thêm' : 'Hiện ốp Formex thêm';
        b.classList.toggle('active', extraFormexOn);
        applyVisuals();
      }
      if (a === 'filter') {
        activeFilter = b.dataset.val;
        el.querySelectorAll('button[data-act="filter"]').forEach(x => x.classList.toggle('active', x === b));
        applyVisuals();
      }
      if (a === 'ghost') {
        showGhost = !showGhost;
        b.textContent = showGhost ? 'Ẩn khung mờ' : 'Hiện khung mờ';
        b.classList.toggle('active', showGhost);
        applyVisuals();
      }
    });

    // Expose assembly API for the page's step UI
    if (isAssembly) {
      const setStep = (s, moveCam = true) => {
        currentStep = Math.max(1, Math.min(ASSEMBLY_STEPS.length, s));
        stepAnimT = 0;
        if (moveCam) {
          const [dx, dy, dz] = ASSEMBLY_STEPS[currentStep - 1].cam;
          setCamDir(dx, dy, dz);
        }
        applyVisuals();
        el.dispatchEvent(new CustomEvent('assembly-step', { detail: { step: currentStep } }));
      };
      el._assembly = {
        setStep,
        getStep: () => currentStep,
        toggleAuto: btn => {
          if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
            if (btn) btn.textContent = '▶ Tự chạy lắp ráp';
            return;
          }
          if (currentStep >= ASSEMBLY_STEPS.length) setStep(1);
          if (btn) btn.textContent = '⏸ Dừng tự chạy';
          autoPlayTimer = setInterval(() => {
            if (currentStep >= ASSEMBLY_STEPS.length) {
              clearInterval(autoPlayTimer);
              autoPlayTimer = null;
              if (btn) btn.textContent = '▶ Tự chạy lắp ráp';
            } else {
              setStep(currentStep + 1);
            }
          }, 2600);
        },
      };
      setStep(1, true);
    } else {
      applyVisuals();
    }

    new MutationObserver(() => {
      scene.background = bg();
      need = true;
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  const io = new IntersectionObserver(
    es => es.forEach(e => {
      if (e.isIntersecting) {
        io.unobserve(e.target);
        build(e.target);
      }
    }),
    { rootMargin: '300px' }
  );
  document.querySelectorAll('.viewer').forEach(v => io.observe(v));
})();
