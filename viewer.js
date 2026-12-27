// Interactive 3D viewer for Robot base FAnRoC 2026–2027 (Open-Top High-Clearance Edition)
// Features: Hero 3D viewer + 2-way ramp ball-slide simulation + X-ray view + 8-step LEGO assemble/disassemble viewer + 3D field
(() => {
  const ROLL = [['roller', 'bands', 'roller_axle']];
  const cache = new Map();

  const PART_INFO = {
    deck:         { label: 'Sàn chính Formex 5 mm', mat: 'formex5', dim: '216 × 230 × 5 mm', exp: [0, 0, 20], step: 1 },
    plate_l:      { label: 'Vách hông trái thùng cao (Formex 5 mm)', mat: 'formex5', dim: '219 × 214 × 5 mm', exp: [-48, -18, 22], step: 1 },
    plate_r:      { label: 'Vách hông phải thùng cao (Formex 5 mm)', mat: 'formex5', dim: '219 × 214 × 5 mm', exp: [48, -18, 22], step: 1 },
    servo_shelf:  { label: 'Kệ servo MG996R 360°', mat: 'formex5', dim: '36 × 30 × 5 mm', exp: [64, -32, 16], step: 1 },

    bracket_fl:   { label: 'Giá motor trước trái (PLA)', mat: 'print3d', dim: '11 × 43 × 29 mm', exp: [-26, -18, -22], step: 2 },
    bracket_fr:   { label: 'Giá motor trước phải (PLA)', mat: 'print3d', dim: '11 × 43 × 29 mm', exp: [26, -18, -22], step: 2 },
    bracket_bl:   { label: 'Giá motor sau trái (PLA)', mat: 'print3d', dim: '11 × 43 × 29 mm', exp: [-26, 18, -22], step: 2 },
    bracket_br:   { label: 'Giá motor sau phải (PLA)', mat: 'print3d', dim: '11 × 43 × 29 mm', exp: [26, 18, -22], step: 2 },

    motor_fl:     { label: 'Motor TT trước trái', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [-54, -22, -26], step: 3 },
    motor_fr:     { label: 'Motor TT trước phải', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [54, -22, -26], step: 3 },
    motor_bl:     { label: 'Motor TT sau trái', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [-54, 22, -26], step: 3 },
    motor_br:     { label: 'Motor TT sau phải', mat: 'elec', dim: 'Motor giảm tốc TT', exp: [54, 22, -26], step: 3 },

    wheel_fl:     { label: 'Bánh Mecanum trước trái (Loại A)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [-88, -26, -28], step: 4 },
    wheel_fr:     { label: 'Bánh Mecanum trước phải (Loại B)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [88, -26, -28], step: 4 },
    wheel_bl:     { label: 'Bánh Mecanum sau trái (Loại B)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [-88, 26, -28], step: 4 },
    wheel_br:     { label: 'Bánh Mecanum sau phải (Loại A)', mat: 'elec', dim: 'Ø60 × 26 mm', exp: [88, 26, -28], step: 4 },

    back_stop:        { label: 'Vách ngăn sau thùng cao (Formex 3 mm)', mat: 'formex3', dim: '158 × 187 × 3 mm', exp: [0, 26, 62], step: 5 },
    front_upper_wall: { label: 'Vách chắn trên trước (giữ bóng tầng 2–3)', mat: 'formex3', dim: '158 × 132 × 3 mm', exp: [0, -36, 84], step: 5 },
    tray_floor:       { label: 'Sàn hộc bóng hở nóc (dốc 6°)', mat: 'formex3', dim: '158 × 167 × 3 mm', exp: [0, 0, 62], step: 5 },
    ramp:         { label: 'Dốc trượt 2 chiều thu/nhả bóng (PLA)', mat: 'print3d', dim: '158 × 55 × 38 mm', exp: [0, -76, -12], step: 5 },

    roller:       { label: 'Lõi roller dây thun đặt trên (PLA)', mat: 'print3d', dim: '155 × Ø36 mm', exp: [0, -64, 52], step: 6 },
    roller_axle:  { label: 'Trục thép roller Ø4 mm', mat: 'elec', dim: 'Ø4 × 175 mm', exp: [0, -64, 52], step: 6 },
    bands:        { label: '4 sợi dây thun gom bóng', mat: 'elec', dim: 'Dây thun dài', exp: [0, -64, 52], step: 6 },
    roller_servo: { label: 'Servo MG996R 360° quay roller', mat: 'elec', dim: '40 × 20 × 43 mm', exp: [62, -46, 36], step: 6 },

    gate_bracket: { label: 'Giá servo cửa giữ bóng (PLA)', mat: 'print3d', dim: '11 × 18 × 28 mm', exp: [-54, -64, 42], step: 7 },
    gate_servo:   { label: 'Servo SG90 đóng/mở cửa', mat: 'elec', dim: '23 × 12 × 29 mm', exp: [-68, -68, 44], step: 7 },
    gate:         { label: 'Cửa giữ bóng (PETG)', mat: 'print3d', dim: '170 × 5 × 41 mm', exp: [0, -82, 56], step: 7 },

    board:        { label: 'Mạch ThingBot C3 (gọn phía sau)', mat: 'elec', dim: '80 × 55 × 18 mm', exp: [-8, 48, 56], step: 8 },
    battery:      { label: 'Đế 2 pin 18650 nối tiếp (7,4 V)', mat: 'elec', dim: '64 × 48 × 22 mm', exp: [44, 52, 56], step: 8 },
    receiver:     { label: 'Receiver tay PS2 không dây', mat: 'elec', dim: '42 × 32 × 15 mm', exp: [-48, 48, 52], step: 8 },
    power_switch: { label: 'Công tắc nguồn chính', mat: 'elec', dim: '22 × 15 × 20 mm', exp: [-52, 62, 52], step: 8 },
  };

  const MAT_LABELS = {
    formex5: 'Formex 5 mm (CNC / cắt tay)',
    formex3: 'Formex 3 mm (CNC / cắt tay)',
    print3d: 'In 3D (PLA / PETG)',
    elec:    'Điện tử & Cơ khí mua ngoài',
  };

  const ASSEMBLY_STEPS = [
    {
      title: 'Bước 1 — Ghép sàn chính & 2 vách hông Formex 5 mm',
      desc: 'Cắt 4 tấm Formex 5 mm gồm sàn chính (216×230 mm), 2 vách hông (219×82 mm) và kệ servo. Dán 2 vách hông lên mặt trên sàn để tạo khung hộc chứa bóng hở nóc thoáng rộng.',
      tip: 'Cả 2 vách hông đều đặt ở trên sàn (không thòng xuống gầm), giúp gầm robot thoáng tới 18 mm không bao giờ cạ thảm sân.',
      tools: 'Keo 502 / keo nến, thước ke vuông 90°',
      cam: [1.15, 0.85, 1.38],
    },
    {
      title: 'Bước 2 — Bắt 4 giá motor TT (in 3D PLA)',
      desc: 'Bắt 4 giá motor in 3D xuống mặt dưới sàn Formex 5 mm bằng vít M3 tại 4 góc đối xứng.',
      tip: 'Lót long đền mặt trên sàn để không bị lún Formex; khi cần sửa motor chỉ việc tháo vít M3.',
      tools: '8 vít M3×12 + đai ốc + long đền',
      cam: [1.05, -0.45, 1.45],
    },
    {
      title: 'Bước 3 — Lắp 4 motor giảm tốc TT vàng',
      desc: 'Đặt 4 motor TT vào 4 giá dưới sàn, trục hướng ra 2 bên hông. Gầm dưới motor cách sàn sân 18 mm rất thoáng.',
      tip: 'Bọc ống co nhiệt ở 2 chân đồng motor TT để dây không bị đứt khi chạy va chạm.',
      tools: '8 vít M3×30 + đai ốc khóa',
      cam: [1.15, 0.42, 1.4],
    },
    {
      title: 'Bước 4 — Lắp 4 bánh Mecanum Ø60 mm hình chữ X',
      desc: 'Trước trái & sau phải lắp bánh loại A; trước phải & sau trái lắp bánh loại B. Nhìn từ trên xuống, các con lăn chéo tạo thành chữ X.',
      tip: 'Kiểm tra đúng chữ X để robot chạy ngang (strafe) mượt khi căn bóng.',
      tools: '4 ốc bắt trục bánh TT',
      cam: [0.05, 1.88, 0.4],
    },
    {
      title: 'Bước 5 — Lắp thùng cao hở nóc chứa 36 bóng (sàn dốc 6°) & dốc 2 chiều',
      desc: 'Dán vách ngăn sau cao (158×187 mm), vách chắn trên trước (158×132 mm, nằm cao trên roller) và sàn hộc bóng Formex 3 mm nghiêng dốc 6°. Gắn dốc trượt 2 chiều màu cam nối liền mũi hộc xuống cách sàn 14 mm.',
      tip: 'Thùng nâng cao tới Z = 236 mm (gấp 3× sức chứa cũ: 32–36 bóng xếp 3 lớp!) mà mặt trên (158×165 mm) vẫn HỞ NÓC 100% cho Human Player thả/lấy bóng cực nhanh!',
      tools: 'Keo 502 / keo nến, băng keo giấy giữ góc dốc 6°',
      cam: [1.18, 0.55, -1.35],
    },
    {
      title: 'Bước 6 — Lắp roller dây thun ở trên & servo MG996R 360°',
      desc: 'Luồn 4 sợi dây thun vào lõi roller, xỏ trục thép Ø4 mm qua 2 lỗ trên cao (Z = 80 mm) ở đầu 2 vách hông. Gắn servo MG996R 360° lên kệ phải và nối trục.',
      tip: 'Roller đặt trên cao ngay phía trên dốc trượt: quay vào kéo bóng leo dốc lên hộc, quay ngược hỗ trợ bóng trượt dốc ra sạch 100%.',
      tools: 'Trục thép Ø4×175 mm, 4 dây thun dài, vít M3',
      cam: [0.95, 0.62, -1.48],
    },
    {
      title: 'Bước 7 — Lắp cửa giữ bóng (PETG) & servo SG90',
      desc: 'Gắn giá servo SG90 ra mặt ngoài vách trái, lắp cửa giữ bóng ngay mũi trước roller. Khi thả nút, cửa hạ xuống chặn bóng không trôi ra theo sàn dốc 6°.',
      tip: 'Test góc 0° (mở dựng) và 155° (đóng giữ bóng) trước khi siết ốc tay servo SG90.',
      tools: 'Vít nhỏ SG90, keo 502',
      cam: [-1.02, 0.65, -1.42],
    },
    {
      title: 'Bước 8 — Lắp gọn mạch ThingBot C3, pin 18650 & PS2 phía sau',
      desc: 'Đặt mạch ThingBot C3, đế 2 pin 18650 (7,4 V), receiver PS2 và công tắc gọn vào khoang sau vách ngăn. Không cần nắp che rườm rà — thay pin & nạp code trong 5 giây!',
      tip: 'Cắm đúng chiều servo (Nâu = GND, Đỏ = 5V, Vàng = Tín hiệu) và kê cao robot khi thử code lần đầu.',
      tools: 'Trụ đồng M3, dây rút, băng dính 2 mặt xốp',
      cam: [0.95, 1.05, 1.32],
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

  // Exact surface Z(y) of floor -> anti-plow 7mm 2-way ramp -> 6-degree sloped open-top tray!
  function rampSurfaceZ(y) {
    if (y <= -162) return 0; // field mat
    if (y <= -105) return 7 + ((y + 162) / 57) * 42; // anti-plow front 2-way ramp: Z=7 -> 49 mm
    if (y <= 60) return 49 + ((y + 105) / 165) * 20;  // sloped Formex 3mm tray floor: Z=49 -> 69 mm
    return 69;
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
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    scene.background = bg();

    const root = new THREE.Group();
    root.rotation.x = -Math.PI / 2;
    scene.add(root);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x6a7a6e, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 0.78);
    sun.position.set(0.6, 1.1, 0.85);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xdff0e8, 0.34);
    fill.position.set(-0.8, 0.4, -0.7);
    scene.add(fill);

    // Ground plane in hero viewer so high ground clearance (18mm) is clearly visible!
    if (isBaseRobot && !isAssembly) {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(760, 760),
        new THREE.MeshStandardMaterial({ color: 0xd0dcd0, roughness: 0.95, transparent: true, opacity: 0.4 })
      );
      floor.position.set(0, -40, -0.8);
      root.add(floor);
    }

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

    const origPos = {};
    for (const [name, grp] of Object.entries(parts)) {
      origPos[name] = grp.position.clone();
    }

    const [lo, hi] = meta.box;
    const c = lo.map((v, k) => (v + hi[k]) / 2);
    const size = Math.max(...hi.map((v, k) => v - lo[k]));
    const target = new THREE.Vector3(c[0], c[2], -c[1]);
    const camera = new THREE.PerspectiveCamera(34, 1, size / 100, size * 20);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.target.copy(target);

    let need = true;
    const setCamDir = (dx, dy, dz) => {
      camera.position.set(target.x + size * dx, target.y + size * dy, target.z + size * dz);
      controls.target.copy(target);
      controls.update();
      need = true;
    };
    const home = () => setCamDir(1.18, 0.78, -1.48);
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
        spinners.push([piv, 1]); // +X rotation moves roller bottom (0,0,-R) toward +Y (pulling balls IN!)
      });
    }

    // Gate pivot (concentric with raised SG90 shaft at Y = -153, Z = 111)
    // Drawn CLOSED (hanging vertical Z=51..111). Swings FORWARD & UP (-160 deg) to OPEN cleanly away from roller!
    let gateP = null, gateOpen = false, gateA = 0;
    if (isBaseRobot && parts.gate && !isAssembly) {
      gateP = new THREE.Group();
      gateP.position.set(0, -153, 111);
      root.add(gateP);
      root.remove(parts.gate);
      parts.gate.position.set(0, 153, -111);
      gateP.add(parts.gate);
      gateP.userData.openAngle = -160 * Math.PI / 180;
      gateP.userData.origPos = gateP.position.clone();
      origPos.gate = parts.gate.position.clone();
    }

    // Live 3D Balls for Intake -> Hold (Human reachable!) -> Sloped-Ramp Discharge Simulation
    const BALL_R = 19;
    const ballGroup = new THREE.Group();
    const balls = [];
    if (isBaseRobot && !isAssembly) {
      root.add(ballGroup);
      ballGroup.visible = false;
      const bGeo = new THREE.SphereGeometry(BALL_R, 20, 16);
      const specs = [
        { col: 0xff7b1c, x: -42, startY: -220, boxY: 32,  outY: -232, lz: 0,  delay: 0.00 },
        { col: 0x2fb84c, x:   0, startY: -235, boxY: 34,  outY: -248, lz: 0,  delay: 0.12 },
        { col: 0xff7b1c, x:  42, startY: -225, boxY: 30,  outY: -238, lz: 0,  delay: 0.24 },
        { col: 0x2fb84c, x: -40, startY: -272, boxY: -18, outY: -286, lz: 0,  delay: 0.36 },
        { col: 0xff7b1c, x:   2, startY: -286, boxY: -20, outY: -302, lz: 0,  delay: 0.48 },
        { col: 0x2fb84c, x:  40, startY: -276, boxY: -16, outY: -292, lz: 0,  delay: 0.60 },
        { col: 0xff7b1c, x: -22, startY: -245, boxY:  10, outY: -256, lz: 34, delay: 0.30 },
        { col: 0x2fb84c, x:  22, startY: -255, boxY:   8, outY: -268, lz: 34, delay: 0.42 },
        { col: 0xff7b1c, x:   0, startY: -260, boxY: -32, outY: -274, lz: 34, delay: 0.54 },
      ];
      for (const sp of specs) {
        const bm = new THREE.Mesh(
          bGeo,
          new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.32, metalness: 0.05 })
        );
        ballGroup.add(bm);
        balls.push({ mesh: bm, ...sp });
      }
    }

    // 3D Routed Wiring Harness (ThingBot Mèo -> 4 TT motors, 2 servos, PS2 receiver, switch & 2x18650 battery)
    let wireGroup = null;
    if (isBaseRobot && !isAssembly) {
      wireGroup = new THREE.Group();
      const addWire = (pts, colorHex, r = 1.6) => {
        const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
        const m = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 20, r, 6, false),
          new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
        );
        wireGroup.add(m);
      };
      // Power: Battery (70,94,60) -> Switch (-87,115,58) -> ThingBot (-8,94,58)
      addWire([[56,94,62],[20,116,56],[-45,118,56],[-82,115,58]], 0xdc2626, 2.2); // +7.4V red
      addWire([[-82,112,56],[-55,108,55],[-26,98,58]], 0xdc2626, 2.2);            // switched +7.4V
      addWire([[56,88,60],[36,86,54],[12,92,58]], 0x111827, 2.2);                 // GND black
      // PS2 6-pin ribbon: ThingBot -> Receiver (-77,90,56)
      addWire([[-34,90,58],[-48,90,56],[-64,90,56]], 0x2563eb, 2.0);
      // M1..M4 motor cables routed along deck edges down to 4 TT motors
      addWire([[-24,84,54],[-92,76,52],[-104,-55,46],[-104,-64,34]], 0xef4444, 1.5); // M1 FL
      addWire([[ 18,84,54],[ 92,76,52],[ 104,-55,46],[ 104,-64,34]], 0xef4444, 1.5); // M2 FR
      addWire([[-24,96,54],[-96,90,52],[-104, 62,46],[-104, 62,34]], 0xf97316, 1.5); // M3 BL
      addWire([[ 18,96,54],[ 96,90,52],[ 104, 62,46],[ 104, 62,34]], 0xf97316, 1.5); // M4 BR
      // S1 (MG996R roller servo right) & S2 (SG90 gate servo left) routed neatly along outer tray walls
      addWire([[ 24,78,56],[ 88,66,54],[ 88,-40,56],[ 92,-125,68]], 0xeab308, 1.5);  // S1 yellow
      addWire([[-30,78,56],[-88,66,54],[-88,-50,56],[-92,-146,84]], 0xeab308, 1.5);  // S2 yellow
      root.add(wireGroup);
    }

    let spinDir = 0;
    let explodeVal = 0;
    let xrayOn = false;
    let activeFilter = 'all';
    let currentStep = 1;
    let showGhost = true;
    let stepExploded = false;
    let stepAnimT = 1;
    let autoPlayTimer = null;
    let selectedPart = null;
    let last = 0;

    let demoActive = false;
    let demoT = 0;
    const statusPill = el.querySelector('.demo-status');

    function updateBallDemo(t) {
      ballGroup.visible = true;
      let label = '';
      if (t < 3.4) {
        gateOpen = true;
        spinDir = 1;
        label = '1/3 • GOM BÓNG (R1): Cửa SG90 mở dựng lên, roller MG996R quay ~50 vòng/phút kéo bóng lên dốc';
        for (const b of balls) {
          const p = Math.max(0, Math.min(1, (t - b.delay * 1.7) / 1.9));
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const y = b.startY + (b.boxY - b.startY) * ease;
          const zLift = (b.lz || 0) * Math.max(0, (y + 100) / 110);
          b.mesh.position.set(b.x, y, rampSurfaceZ(y) + BALL_R + zLift);
        }
      } else if (t < 5.3) {
        gateOpen = false;
        spinDir = 0;
        label = '2/3 • THÙNG CAO HỞ NÓC (36 BÓNG): Cửa hạ xuống chắn mũi; xếp 3 lớp bóng mà Human vẫn thò tay lấy/đổi cực nhanh!';
        for (const b of balls) {
          b.mesh.position.set(b.x, b.boxY, rampSurfaceZ(b.boxY) + BALL_R + (b.lz || 0));
        }
      } else if (t < 9.0) {
        gateOpen = true;
        spinDir = -1;
        label = '3/3 • NHẢ BÓNG TRƯỢT DỐC (R2): Cửa dựng lên → bóng cả 3 tầng tự trượt theo sàn dốc 6° & dốc mũi ra ngoài';
        const dt3 = t - 5.3;
        for (const b of balls) {
          const revDelay = (0.75 - b.delay) * 1.1;
          const p = Math.max(0, Math.min(1, (dt3 - revDelay) / 2.2));
          const ease = p * p * (3 - 2 * p);
          const y = b.boxY + (b.outY - b.boxY) * ease;
          const zLift = (b.lz || 0) * Math.max(0, (y + 100) / 110);
          b.mesh.position.set(b.x, y, rampSurfaceZ(y) + BALL_R + zLift);
        }
      } else {
        demoT = 0;
      }
      if (statusPill) {
        statusPill.hidden = false;
        statusPill.textContent = label;
      }
      need = true;
    }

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

    const XRAY_HIDE = new Set(['plate_l', 'wheel_fl', 'wheel_bl', 'gate_servo', 'gate_bracket']);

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
            const k = stepExploded ? (0.15 + 0.95 * ease) : (1 - ease) * 0.95;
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
              o.material.opacity = 0.11;
              o.material.depthWrite = false;
              o.material.emissive.setHex(0x000000);
            });
          }
        } else {
          grp.visible = true;
          const matchFilter = activeFilter === 'all' || info.mat === activeFilter;
          const dimByXray = xrayOn && XRAY_HIDE.has(name);
          const solid = matchFilter && !dimByXray;
          grp.traverse(o => {
            if (!o.isMesh) return;
            o.material.transparent = !solid;
            o.material.opacity = solid ? 1 : (dimByXray ? 0.14 : 0.15);
            o.material.depthWrite = solid;
            if (selectedPart === name) {
              o.material.emissive.setHex(0x552200);
            } else if (activeFilter !== 'all' && matchFilter) {
              o.material.emissive.setHex(0x1f2d1a);
            } else if (xrayOn && (name === 'tray_floor' || name === 'ramp')) {
              o.material.emissive.setHex(0x3a1c00);
            } else {
              o.material.emissive.setHex(0x000000);
            }
          });
        }
      }
      need = true;
    }

    // Click-to-inspect part badge
    const badge = el.querySelector('.part-badge');
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    canvas.addEventListener('pointerdown', e => { downPos = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => {
      if (!isBaseRobot || !downPos) return;
      const dist = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]);
      downPos = null;
      if (dist > 6) return;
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

    const fit = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      need = true;
    };
    el._fit = fit;
    new ResizeObserver(fit).observe(canvas);
    fit();
    controls.addEventListener('change', () => { need = true; });

    const loop = t => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      if (demoActive) {
        demoT += dt;
        updateBallDemo(demoT);
      }
      if (spinDir !== 0) {
        for (const [p, s] of spinners) p.rotation.x += s * spinDir * dt * 5.2; // realistic ~50 RPM MG996R 360
        need = true;
      }
      if (gateP) {
        const tg = gateOpen ? gateP.userData.openAngle : 0;
        if (Math.abs(tg - gateA) > 1e-3) {
          gateA += Math.sign(tg - gateA) * Math.min(Math.abs(tg - gateA), dt * 2.6); // realistic smooth SG90 speed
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
      if (a === 'demo-balls') {
        demoActive = !demoActive;
        if (demoActive) {
          demoT = 0;
          xrayOn = true;
          const xb = el.querySelector('button[data-act="xray"]');
          if (xb) { xb.classList.add('active'); xb.textContent = 'Tắt mặt cắt X-Ray'; }
          setCamDir(-1.32, 0.52, -1.15);
          b.textContent = '⏹ Dừng demo bóng';
          b.classList.add('active');
          applyVisuals();
        } else {
          ballGroup.visible = false;
          spinDir = 0;
          gateOpen = false;
          if (statusPill) statusPill.hidden = true;
          b.textContent = '▶ Demo gom & nhả bóng';
          b.classList.remove('active');
          need = true;
        }
      }
      if (a === 'xray') {
        xrayOn = !xrayOn;
        b.textContent = xrayOn ? 'Tắt mặt cắt X-Ray' : 'Mặt cắt xem dốc';
        b.classList.toggle('active', xrayOn);
        applyVisuals();
      }
      if (a === 'wires' && wireGroup) {
        wireGroup.visible = !wireGroup.visible;
        b.textContent = wireGroup.visible ? 'Ẩn dây điện 3D' : 'Hiện dây điện 3D';
        b.classList.toggle('active', wireGroup.visible);
        need = true;
      }
      if (a === 'spin') {
        demoActive = false;
        spinDir = spinDir === 0 ? 1 : 0;
        b.textContent = spinDir ? 'Dừng roller' : 'Bật roller';
        b.classList.toggle('active', !!spinDir);
      }
      if (a === 'gate') {
        demoActive = false;
        gateOpen = !gateOpen;
        const L = b.dataset.labels ? b.dataset.labels.split('|') : ['Mở cửa (dựng lên)', 'Đóng cửa giữ bóng'];
        b.textContent = gateOpen ? L[1] : L[0];
        b.classList.toggle('active', gateOpen);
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
      if (a === 'toggle-explode-step') {
        stepExploded = !stepExploded;
        stepAnimT = 0;
        b.textContent = stepExploded ? '🧲 Lắp vào vị trí' : '↔ Tách rời bước này';
        b.classList.toggle('active', stepExploded);
        applyVisuals();
      }
    });

    if (isAssembly) {
      const setStep = (s, moveCam = true, exploded = false) => {
        currentStep = Math.max(1, Math.min(ASSEMBLY_STEPS.length, s));
        stepExploded = exploded;
        stepAnimT = 0;
        const eb = el.querySelector('button[data-act="toggle-explode-step"]');
        if (eb) {
          eb.textContent = stepExploded ? '🧲 Lắp vào vị trí' : '↔ Tách rời bước này';
          eb.classList.toggle('active', stepExploded);
        }
        if (moveCam) {
          const [dx, dy, dz] = ASSEMBLY_STEPS[currentStep - 1].cam;
          setCamDir(dx, dy, dz);
        }
        applyVisuals();
        el.dispatchEvent(new CustomEvent('assembly-step', { detail: { step: currentStep } }));
      };
      const stopAuto = () => {
        if (autoPlayTimer) { clearInterval(autoPlayTimer); autoPlayTimer = null; }
      };
      el._assembly = {
        setStep,
        getStep: () => currentStep,
        setAnimFrame: (step, animT, exploded, camDir) => {
          currentStep = step;
          stepAnimT = animT;
          stepExploded = exploded;
          if (camDir) setCamDir(camDir[0], camDir[1], camDir[2]);
          applyVisuals();
          renderer.render(scene, camera);
        },
        toggleAuto: (btn, dir = 1) => {
          if (autoPlayTimer) {
            stopAuto();
            if (btn) btn.textContent = dir > 0 ? '▶ Tự lắp (1→8)' : '◀ Tự tháo (8→1)';
            return;
          }
          if (dir > 0 && currentStep >= ASSEMBLY_STEPS.length) setStep(1);
          if (dir < 0 && currentStep <= 1) setStep(ASSEMBLY_STEPS.length);
          if (btn) btn.textContent = '⏸ Dừng';
          autoPlayTimer = setInterval(() => {
            const next = currentStep + dir;
            if (next < 1 || next > ASSEMBLY_STEPS.length) {
              stopAuto();
              if (btn) btn.textContent = dir > 0 ? '▶ Tự lắp (1→8)' : '◀ Tự tháo (8→1)';
            } else {
              setStep(next, true, dir < 0);
            }
          }, 2400);
        },
      };
      setStep(1, true, false);
    } else {
      el._hero = {
        setDemoFrame: (t, xray, camDir) => {
          xrayOn = xray;
          if (camDir) setCamDir(camDir[0], camDir[1], camDir[2]);
          updateBallDemo(t);
          if (gateP) gateP.rotation.x = gateOpen ? gateP.userData.openAngle : 0;
          for (const [p, s] of spinners) p.rotation.x = s * spinDir * t * 5.2;
          applyVisuals();
          renderer.render(scene, camera);
        },
      };
      applyVisuals();
    }

    new MutationObserver(() => {
      scene.background = bg();
      need = true;
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  const ensureBuild = el => {
    if (el._built) { if (el._fit) el._fit(); return; }
    el._built = true;
    build(el);
  };
  const io = new IntersectionObserver(
    es => es.forEach(e => {
      if (e.isIntersecting) {
        io.unobserve(e.target);
        ensureBuild(e.target);
      }
    }),
    { rootMargin: '300px' }
  );
  document.querySelectorAll('.viewer').forEach(v => { v._ensureBuild = () => ensureBuild(v); io.observe(v); });
})();
