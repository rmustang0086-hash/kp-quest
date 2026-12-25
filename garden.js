// สวนโชว์ชุด: ตัวละครของทุกคนเดินเอง ผู้เล่นดูได้อย่างเดียว
(function () {
  const KP = window.KP;
  const INK = "#4a3560";
  const WIDTH = 1100;
  const xmas = KP.xmas;
  const C = xmas
    ? { grass: "#e9f5fd", tuft: "#d0e6f5", path: "#e6dccb", edge: "#cdbfa9", water: "#c4ecfb", flowers: ["#e5484d", "#ffc933"] }
    : { grass: "#93dc88", tuft: "#83d07c", path: "#f3dcae", edge: "#e2c08a", water: "#74cdf0", flowers: ["#ff8fae", "#ffd95a", "#fff", "#b79cf0"] };
  // จุดทำกิจกรรมเป็นคู่: gap คือระยะจากกึ่งกลางถึงแต่ละคน
  const ZONES = [{ kind: "badminton", x: 200, y: 0.58, gap: 74 }, { kind: "chat", x: 385, y: 0.45, gap: 38 }, { kind: "ball", x: 712, y: 0.74, gap: 70 }];
  const SILLY = ["spin", "flip", "dance", "jelly"];
  const TALKS = [
    ["ข้อเมื่อกี้ยากมาก", "ฉันเดาเอา", "เดาถูกไหม", "ผิดจ้า"], ["ชุดนี้สวยไหม", "สวยมาก!", "เก็บเหรียญตั้งนาน", "คุ้มอยู่นะ"],
    ["อ่านหนังสือยัง", "อ่านแล้ว 1 หน้า", "เก่งมาก", "หน้าปก"], ["วันนี้เล่นครบยัง", "เหลือรอบเย็น", "อย่าลืมนะ", "โอเคเลย"],
    ["หิวข้าว", "เพิ่งกินไปเอง", "นั่นมันของว่าง", "จริงด้วย"], ["ใครได้ที่ 1", "ไม่บอก", "ต้องเป็นฉันแน่", "ฝันไปก่อน"]
  ];
  const BULBS = ["#ff5d73", "#ffd43b", "#45c78c", "#5cc8f2"];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

  // ตำแหน่ง y ทั้งหมดเป็นสัดส่วนของความสูงสวน
  const PLAZA = { x: 550, y: 0.6, rx: 170, ry: 0.17 };
  const POND = { x: 880, y: 0.5, rx: 120, ry: 0.13 };
  const TREES = [[90, 0.42, "apple"], [250, 0.33, "pink"], [335, 0.9, "apple"], [120, 0.88, "pink"], [720, 0.34, "apple"], [850, 0.95, "pink"], [1030, 0.32, "pink"], [1020, 0.84, "apple"]];
  const FLOWERS = [[40, 0.6], [190, 0.55], [215, 0.7], [390, 0.36], [430, 0.93], [470, 0.33], [600, 0.32], [640, 0.92], [790, 0.7], [860, 0.76], [960, 0.72], [920, 0.92], [1065, 0.6], [30, 0.76]];

  function ground(H) {
    const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
    const y = (v) => Math.round(v * H);
    const hedge = Array.from({ length: 20 }, (_, i) => `<circle cx="${i * 60 + 10}" cy="${y(0.09) + (i % 2) * 8}" r="42" fill="${i % 2 ? "#4fae6d" : "#5dbd79"}" ${S}/>`).join("");
    const fence = Array.from({ length: 28 }, (_, i) => `<path d="M${i * 40 + 6} ${y(0.24)}V${y(0.24) - 34}l9 -9l9 9V${y(0.24)}Z" fill="#fffbf0" ${S}/>`).join("");
    const hang = y(0.24) - 46;
    const lights = !xmas ? "" : `<path d="M0 ${hang}${Array.from({ length: 14 }, (_, i) => `Q${i * 80 + 40} ${hang + 30} ${i * 80 + 80} ${hang}`).join("")}" fill="none" stroke="#2f6b4a" stroke-width="3"/>` +
      Array.from({ length: 42 }, (_, i) => `<circle class="bulb" style="animation-delay:-${(i % 4) * 0.4}s" cx="${i * 26.67 + 13}" cy="${hang + [9, 15, 9][i % 3] + 4}" r="6" fill="${BULBS[i % 4]}" stroke="${INK}" stroke-width="2"/>`).join("");
    const petals = FLOWERS.map(([x, v], i) => {
      const c = C.flowers[i % C.flowers.length];
      return [[0, 0], [16, 7], [-13, 9]].map(([dx, dy]) => `<g transform="translate(${x + dx} ${y(v) + dy})"><path d="M0 0V9" stroke="#3f9a5c" stroke-width="3"/>${[[0, -5], [5, 0], [0, 5], [-5, 0]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.4" fill="${c}"/>`).join("")}<circle r="3" fill="#f2a63b"/></g>`).join("");
    }).join("");
    const ring = (k, fill, extra = "") => `<ellipse cx="${PLAZA.x}" cy="${y(PLAZA.y)}" rx="${PLAZA.rx * k}" ry="${y(PLAZA.ry) * k}" fill="${fill}" ${extra}/>`;
    return `<svg class="ground" width="${WIDTH}" height="${H}" viewBox="0 0 ${WIDTH} ${H}" aria-hidden="true">
      <defs><pattern id="grass" width="56" height="48" patternUnits="userSpaceOnUse"><path d="M8 18l8 -12l8 12ZM36 42l8 -12l8 12Z" fill="${C.tuft}"/></pattern></defs>
      <rect width="${WIDTH}" height="${H}" fill="${C.grass}"/><rect width="${WIDTH}" height="${H}" fill="url(#grass)"/>
      <rect width="${WIDTH}" height="${y(0.12)}" fill="#4fae6d"/>${hedge}
      <path d="M0 ${y(0.24) - 22}H${WIDTH}" stroke="${INK}" stroke-width="11"/><path d="M0 ${y(0.24) - 22}H${WIDTH}" stroke="#fffbf0" stroke-width="5"/>${fence}${lights}
      <path d="M-20 ${y(0.7)}Q250 ${y(0.56)} ${PLAZA.x} ${y(0.62)}T${WIDTH + 20} ${y(0.76)}" fill="none" stroke="${C.edge}" stroke-width="58"/>
      <path d="M-20 ${y(0.7)}Q250 ${y(0.56)} ${PLAZA.x} ${y(0.62)}T${WIDTH + 20} ${y(0.76)}" fill="none" stroke="${C.path}" stroke-width="46"/>
      ${ring(1, "#fff1d6", S)}${ring(0.8, "none", 'stroke="#ffb3c4" stroke-width="7" stroke-dasharray="20 13"')}${ring(0.5, "#ffdbe4")}
      <ellipse cx="${POND.x}" cy="${y(POND.y)}" rx="${POND.rx}" ry="${y(POND.ry)}" fill="#f3e3c0" ${S}/>
      <ellipse cx="${POND.x}" cy="${y(POND.y) + 3}" rx="${POND.rx - 13}" ry="${y(POND.ry) - 11}" fill="${C.water}"/>
      <path d="M${POND.x - 60} ${y(POND.y) - 8}q14 -8 28 0M${POND.x + 10} ${y(POND.y) + 18}q14 -8 28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      ${xmas ? "" : `<path d="M${POND.x + 50} ${y(POND.y) - 6}a17 9 0 1 1 -12 -9l3 8Z" fill="#5dbd79" ${S}/><circle cx="${POND.x + 34}" cy="${y(POND.y) - 9}" r="5" fill="#ff8fae"/>`}
      ${petals}</svg>`;
  }

  function tree(kind) {
    const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
    const cold = xmas && kind === "pink";
    const leaf = cold ? "#f4fbff" : kind === "pink" ? "#ffb6cb" : "#5fc47c", light = cold ? "#cfe8f7" : kind === "pink" ? "#ffd6e2" : "#8fe0a0";
    const snow = xmas && !cold ? `<path d="M14 44C10 32 22 26 34 28C36 14 48 6 62 6C84 4 98 20 98 32C104 34 108 38 111 43Q100 50 92 42Q82 54 70 42Q58 52 48 42Q38 52 30 42Q22 50 14 44Z" fill="#fff" ${S}/>` : "";
    const fruit = kind === "pink" ? "" : [[38, 62], [66, 40], [88, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#f0525f" ${S}/>`).join("");
    return `<svg viewBox="0 0 124 150" aria-hidden="true"><ellipse cx="62" cy="142" rx="34" ry="7" fill="#4a356030"/>
      <path d="M52 92L48 142Q62 148 76 142L72 92Z" fill="#a8744e" ${S}/>
      <path d="M62 6C84 4 98 20 98 32C116 38 122 58 112 74C112 94 90 104 74 98C62 108 40 106 34 94C14 94 4 74 14 58C8 40 22 26 34 28C36 14 48 6 62 6Z" fill="${leaf}" ${S}/>
      <path d="M32 46Q38 26 58 22" fill="none" stroke="${light}" stroke-width="8" stroke-linecap="round"/>${fruit}${snow}</svg>`;
  }

  // ---------- ของตกแต่งคริสต์มาส ----------
  function bigTree() {
    const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const gift = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" ${S}/><path d="M${x + w / 2} ${y}V${y + h}" stroke="${r}" stroke-width="6"/><path d="M${x + w / 2} ${y}q-13 -13 -13 -2q0 3 13 2q13 -13 13 -2q0 3 -13 2Z" fill="${r}" stroke="${INK}" stroke-width="2"/>`;
    const layer = (top, base, half) => `<path d="M90 ${top}L${90 + half} ${base}Q${90 + half * 0.66} ${base + 11} ${90 + half * 0.34} ${base}Q90 ${base + 13} ${90 - half * 0.34} ${base}Q${90 - half * 0.66} ${base + 11} ${90 - half} ${base}Z" fill="#3fa066" ${S}/><path d="M90 ${top}L${90 + half * 0.36} ${top + (base - top) * 0.36}Q${90 + half * 0.16} ${top + (base - top) * 0.5} 90 ${top + (base - top) * 0.34}Q${90 - half * 0.18} ${top + (base - top) * 0.5} ${90 - half * 0.36} ${top + (base - top) * 0.36}Z" fill="#fff"/>`;
    const balls = [[70, 82], [108, 90], [56, 128], [90, 134], [126, 126], [38, 182], [72, 188], [110, 184], [144, 180]].map(([x, y], i) => `<circle class="bulb" style="animation-delay:-${(i % 4) * 0.4}s" cx="${x}" cy="${y}" r="7" fill="${BULBS[i % 4]}" stroke="${INK}" stroke-width="2.5"/>`).join("");
    return `<svg viewBox="0 0 180 240" aria-hidden="true"><ellipse cx="90" cy="228" rx="78" ry="9" fill="#4a356030"/>
      <path d="M78 196V226H102V196Z" fill="#a8744e" ${S}/>${layer(96, 196, 74)}${layer(56, 142, 56)}${layer(24, 96, 38)}${balls}
      <path d="M90 2L96 16L111 17L100 27L104 42L90 34L76 42L80 27L69 17L84 16Z" fill="#ffd43b" ${S}/>
      ${gift(18, 204, 34, 25, "#e5484d", "#ffe27a")}${gift(56, 212, 24, 18, "#5cc8f2", "#fff")}${gift(112, 200, 42, 30, "#ffd43b", "#e5484d")}</svg>`;
  }
  const RACKET = `<svg viewBox="0 0 36 60" aria-hidden="true"><path d="M18 34V57" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M18 34V57" stroke="#ff7a96" stroke-width="3" stroke-linecap="round"/><ellipse cx="18" cy="18" rx="13" ry="16" fill="#ffffffc0" stroke="${INK}" stroke-width="5"/><ellipse cx="18" cy="18" rx="13" ry="16" fill="none" stroke="#5cc8f2" stroke-width="2.5"/><path d="M12 5V31M18 3V33M24 5V31M6 12H30M5 18H31M6 24H30" stroke="#9a8bb0" stroke-width="1"/></svg>`;
  const FLYERS = {
    badminton: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 15L3 3L9 5L12 2L15 5L21 3L16 15Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="17" r="5" fill="#ff7a96" stroke="${INK}" stroke-width="2"/></svg>`,
    ball: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M12 7L17 10.6L15 16.4H9L7 10.6Z" fill="${INK}"/><path d="M12 7V2M17 10.6L22 9M15 16.4L18 20.5M9 16.4L6 20.5M7 10.6L2 9" stroke="${INK}" stroke-width="2"/></svg>`
  };
  const net = () => `<svg viewBox="0 0 40 70" aria-hidden="true"><path d="M8 14L32 4V38L8 48Z" fill="#ffffff90" stroke="${INK}" stroke-width="2"/><path d="M8 25L32 15M8 36L32 26M16 11V45M24 8V42" stroke="#9a8bb0" stroke-width="1.5"/><path d="M8 12V68M32 3V58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M8 14L32 4" stroke="#fff" stroke-width="4"/></svg>`;
  const bench = () => `<svg viewBox="0 0 170 62" aria-hidden="true"><ellipse cx="85" cy="56" rx="78" ry="5" fill="#4a356030"/><path d="M24 34V56M146 34V56" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M24 34V56M146 34V56" stroke="#a8744e" stroke-width="7" stroke-linecap="round"/><rect x="5" y="4" width="160" height="13" rx="6" fill="#d79a68" stroke="${INK}" stroke-width="3"/><rect x="3" y="25" width="164" height="15" rx="6" fill="#c98a5a" stroke="${INK}" stroke-width="3"/></svg>`;

  function snowman() {
    const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    return `<svg viewBox="0 0 110 130" aria-hidden="true"><ellipse cx="55" cy="122" rx="36" ry="6" fill="#4a356030"/>
      <path d="M26 82L6 66M84 82L104 64M12 71L6 78M98 69L106 74" fill="none" ${S}/>
      <circle cx="55" cy="92" r="32" fill="#fff" ${S}/><circle cx="55" cy="48" r="25" fill="#fff" ${S}/>
      <path d="M33 62Q55 78 77 62L78 71Q55 86 32 71Z" fill="#e5484d" ${S}/><path d="M66 72L72 94L82 90L76 68Z" fill="#e5484d" ${S}/>
      <circle cx="46" cy="45" r="3" fill="${INK}"/><circle cx="64" cy="45" r="3" fill="${INK}"/><path d="M55 50L74 55L55 57Z" fill="#ff9a3c" stroke="${INK}" stroke-width="2"/>
      <circle cx="52" cy="92" r="3" fill="${INK}"/><circle cx="52" cy="104" r="3" fill="${INK}"/>
      <path d="M30 28H80" stroke-width="7" ${S}/><path d="M39 27V6H71V27Z" fill="#4b4260" ${S}/><path d="M39 21H71" stroke="#e5484d" stroke-width="5"/></svg>`;
  }
  // [x, y, กว้าง, สูง, ระยะกันชนแนวนอน, ภาพ]
  const props = (H) => {
    const k = Math.min(1, H / 520);
    const [court, seat] = ZONES;
    const play = [[court.x, court.y, 40, 70, 0, net()], [seat.x, seat.y - 0.012, 170, 62, 0, bench()]];
    return !xmas ? play : [...play, [PLAZA.x, 0.5, 180 * k, 240 * k, 84 * k, bigTree()], [450, 0.89, 110 * k, 130 * k, 40 * k, snowman()], [985, 0.68, 110 * k, 130 * k, 40 * k, snowman()]];
  };

  const worn = (outfit) => ["cloth", "hair", "hat", "pet", "bg"].map((s) => KP.item(outfit[s])).filter((it) => it && it.price > 0);

  function mount(frame, players, myNick) {
    const scroller = frame.querySelector(".garden-view"), card = frame.querySelector(".garden-card");
    const H = scroller.clientHeight;
    const y = (v) => v * H;

    const extras = props(H);

    // ---------- เส้นทาง ----------
    const blocks = [{ x: POND.x, y: y(POND.y), rx: POND.rx + 34, ry: y(POND.ry) + 14 }, ...TREES.map(([x, v]) => ({ x, y: y(v), rx: 34, ry: 15 })), ...extras.filter((e) => e[4]).map(([x, v, , , rx]) => ({ x, y: y(v), rx, ry: 18 }))];
    const blocked = (px, py) => blocks.some((b) => ((px - b.x) / b.rx) ** 2 + ((py - b.y) / b.ry) ** 2 < 1);
    const clear = (a, b) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8);
      for (let i = 1; i <= n; i++) if (blocked(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false;
      return true;
    };
    const spot = () => {
      if (Math.random() < 0.25) {
        const t = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 0.85;
        return { x: PLAZA.x + Math.cos(t) * r * PLAZA.rx, y: y(PLAZA.y) + Math.sin(t) * r * y(PLAZA.ry) };
      }
      return { x: rand(55, WIDTH - 55), y: rand(y(0.33), y(0.93)) };
    };
    const reserved = (p) => ZONES.some((z) => Math.abs(p.x - z.x) < z.gap + 62 && Math.abs(p.y - y(z.y)) < 52);
    const crowded = (p, self) => walkers.some((w) => w !== self && Math.hypot(w.goal.x - p.x, (w.goal.y - p.y) * 1.5) < 112);
    // ถ้าคนแน่นจนหาที่ว่างไม่ได้ ยอมให้ยืนใกล้กันได้ แต่ไม่ยอมให้เดินทะลุสิ่งกีดขวาง
    function choose(self, from) {
      let spare = null;
      for (let i = 0; i < 40; i++) {
        const p = spot();
        if (blocked(p.x, p.y) || reserved(p) || (from && !clear(from, p))) continue;
        if (!crowded(p, self)) return p;
        spare = spare || p;
      }
      return spare || from || { x: PLAZA.x, y: y(PLAZA.y + 0.05) };
    }

    // ทางไปจุดกิจกรรม: เดินตรง หรืออ้อมผ่านจุดพัก 1 จุด
    function route(from, to) {
      if (clear(from, to)) return [to];
      let best = null, length = Infinity;
      for (let i = 0; i < 40; i++) {
        const p = { x: rand(55, WIDTH - 55), y: rand(y(0.33), y(0.95)) };
        const far = Math.hypot(p.x - from.x, p.y - from.y) + Math.hypot(p.x - to.x, p.y - to.y);
        if (far < length && clear(from, p) && clear(p, to)) {
          best = [p, to];
          length = far;
        }
      }
      return best;
    }

    // ---------- สร้างฉากและตัวละคร ----------
    const walkers = [];
    for (const p of players) {
      const at = choose(null, null);
      walkers.push({ ...p, x: at.x, y: at.y, goal: at, path: [], job: null, look: "happy", state: "rest", until: rand(0, 2.5), speed: rand(30, 46), flip: Math.random() < 0.5 });
    }
    scroller.innerHTML = `<div class="world" style="width:${WIDTH}px;height:${H}px">${ground(H)}
      ${TREES.map(([x, v, k]) => `<div class="tree" style="left:${x}px;top:${y(v)}px;z-index:${Math.round(y(v))};transform:scale(${Math.min(1, H / 520).toFixed(2)})">${tree(k)}</div>`).join("")}
      ${extras.map(([x, v, w, h, , art]) => `<div class="prop" style="left:${x - w / 2}px;top:${y(v) - h * 0.95}px;width:${w}px;height:${h}px;z-index:${Math.round(y(v))}">${art}</div>`).join("")}
      ${walkers.map((w, i) => `<button class="walker ${w.nick === myNick ? "mine" : ""}" data-walker="${i}" aria-label="ดูชุดของ ${esc(w.nick)}"><span class="turn"><span class="body">${KP.avatar(w.outfit, "body")}</span></span><i class="spark" aria-hidden="true">✦</i><span class="sticker" aria-hidden="true" hidden></span><span class="tag">${esc(w.nick)}</span></button>`).join("")}
      ${Object.entries(FLYERS).map(([k, art]) => `<i class="flyer" data-kind="${k}" hidden>${art}</i>`).join("")}
      ${walkers.map(() => '<span class="bubble" aria-hidden="true" hidden></span>').join("")}</div>`;
    const bubbles = scroller.querySelectorAll(".bubble");
    scroller.querySelectorAll(".walker").forEach((el, i) => {
      walkers[i].el = el;
      walkers[i].body = el.querySelector(".body");
      walkers[i].bubble = bubbles[i];
      walkers[i].sticker = el.querySelector(".sticker");
    });

    function dress(w, face, gear) {
      const look = face + (gear ? "+racket" : "");
      if (w.look === look) return;
      w.look = look;
      w.body.innerHTML = KP.avatar(w.outfit, "body", face) + (gear ? `<span class="gear">${RACKET}</span>` : "");
    }
    function setState(w, state, seconds) {
      w.state = state;
      w.until = clock + (seconds || 0);
      w.el.classList.toggle("walking", state === "walk");
      w.el.classList.toggle("posing", state === "pose");
      w.el.classList.toggle("sitting", state === "sit");
      const trick = state === "silly" ? pickOne(SILLY) : "";
      for (const s of SILLY) w.el.classList.toggle("silly-" + s, s === trick);
      dress(w, state === "pose" ? "joy" : state === "silly" ? "silly" : "happy", state === "racket");
    }
    function place(w) {
      const size = 0.82 + 0.26 * (w.y / H);
      w.el.style.transform = `translate(${w.x.toFixed(1)}px, ${w.y.toFixed(1)}px) scale(${size.toFixed(3)})`;
      w.el.style.zIndex = Math.round(w.y);
      w.el.classList.toggle("flip", w.flip);
      if (w.bubble.hidden) return;
      // กล่องคำพูดอยู่ชั้นบนสุด และไม่ให้หลุดขอบสวน
      const half = w.bubble.offsetWidth / 2 + 4;
      const bx = Math.max(half, Math.min(WIDTH - half, w.x)), by = Math.max(w.bubble.offsetHeight + 6, w.y - 114 * size);
      w.bubble.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) translate(-50%, -100%)`;
    }

    // ---------- สุ่มพูด ----------
    let deck = [], nextLine = 1;
    function chatter() {
      for (const w of walkers) {
        if (w.sayUntil && clock >= w.sayUntil) {
          w.sayUntil = 0;
          w.bubble.hidden = true;
        }
      }
      if (clock < nextLine) return;
      nextLine = clock + rand(1.6, 3.4);
      const talking = walkers.filter((w) => !w.bubble.hidden);
      if (talking.length >= 4) return;
      // เลือกคนที่อยู่ในจอก่อน และไม่ให้กล่องคำพูดซ้อนกัน
      const free = walkers.filter((w) => w.bubble.hidden && w.sticker.hidden && !(w.job && w.job.kind === "chat")
        && talking.every((t) => Math.abs(t.x - w.x) > 190 || Math.abs(t.y - w.y) > 56));
      const near = free.filter((w) => w.x > scroller.scrollLeft + 40 && w.x < scroller.scrollLeft + scroller.clientWidth - 40);
      const w = pickOne(near.length ? near : free);
      if (!w) return;
      if (!deck.length) deck = KP.LINES.slice().sort(() => Math.random() - 0.5);
      w.bubble.textContent = deck.pop().replace(/\|/g, "\n");
      w.bubble.hidden = false;
      w.sayUntil = clock + 5;
    }
    function step(w, dt) {
      if (w.state !== "walk") {
        if (w.job || clock < w.until) return;
        if (w.state === "rest" && Math.random() < 0.55) return setState(w, Math.random() < 0.5 ? "pose" : "silly", rand(2.2, 3.6));
        w.goal = choose(w, w);
        w.flip = w.goal.x < w.x;
        return setState(w, "walk");
      }
      const dx = w.goal.x - w.x, dy = w.goal.y - w.y, left = Math.hypot(dx, dy), go = w.speed * dt;
      if (left <= go) {
        w.x = w.goal.x;
        w.y = w.goal.y;
        if (w.path.length) {
          w.goal = w.path.shift();
          w.flip = w.goal.x < w.x;
          return;
        }
        if (w.job) return setState(w, "ready");
        return setState(w, pickOne(["pose", "silly", "rest"]), rand(1.8, 3.6));
      }
      w.x += (dx / left) * go;
      w.y += (dy / left) * go;
    }

    // ---------- กิจกรรมเป็นคู่ ----------
    let clock = 0, last = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const zones = ZONES.map((z) => ({ ...z, cy: y(z.y), phase: "idle", until: 0, crew: [], flyer: scroller.querySelector(`[data-kind="${z.kind}"]`) }));
    function invite(z, instant) {
      const free = walkers.filter((w) => !w.job).sort(() => Math.random() - 0.5);
      const seats = [z.x - z.gap, z.x + z.gap].map((x) => ({ x, y: z.cy }));
      const crew = [];
      for (const w of free) {
        if (crew.length === 2) break;
        const path = instant ? [] : route(w, seats[crew.length]);
        if (path) crew.push({ w, path });
      }
      if (crew.length < 2) {
        z.until = clock + 4;
        return;
      }
      z.phase = "gather";
      z.crew = crew.map(({ w, path }, i) => {
        w.job = z;
        if (instant) {
          Object.assign(w, seats[i], { goal: seats[i], path: [] });
          setState(w, "ready");
        } else {
          w.goal = path.shift();
          w.path = path;
          w.flip = w.goal.x < w.x;
          setState(w, "walk");
        }
        return w;
      });
    }
    function begin(z) {
      z.phase = "play";
      z.until = clock + rand(13, 21);
      z.t = 0;
      z.turn = 0;
      z.talk = pickOne(TALKS);
      z.crew.forEach((w, i) => {
        // หันสัตว์เลี้ยงไว้ด้านนอก จะได้ไม่ขวางกลางวง
        w.flip = i === 0;
        setState(w, z.kind === "chat" ? "sit" : z.kind === "badminton" ? "racket" : "ready");
      });
      if (z.flyer) z.flyer.hidden = false;
      if (z.kind === "chat") say(z);
    }
    function say(z) {
      z.crew.forEach((w, i) => {
        w.sayUntil = 0;
        w.bubble.hidden = i !== z.turn % 2;
        w.bubble.textContent = z.talk[z.turn % z.talk.length];
        dress(w, i === z.turn % 2 ? "joy" : "happy");
      });
    }
    function finish(z) {
      z.phase = "idle";
      z.until = clock + rand(4, 9);
      if (z.flyer) z.flyer.hidden = true;
      for (const w of z.crew) {
        w.job = null;
        if (z.kind === "chat") w.bubble.hidden = true;
        setState(w, "pose", rand(1.5, 2.5));
      }
      z.crew = [];
    }
    function hit(z, w) {
      if (calm) return;
      if (z.kind === "badminton") w.body.querySelector(".gear").animate([{ transform: "rotate(-120deg)" }, { transform: "rotate(-5deg)" }, { transform: "rotate(-60deg)" }], 420);
      else {
        const leg = w.body.querySelector(".leg-a");
        if (leg) leg.animate([{ transform: "none" }, { transform: "translate(-16px, -12px)" }, { transform: "none" }], 320);
        w.body.animate([{ transform: "none" }, { transform: "rotate(9deg)" }, { transform: "none" }], 320);
      }
    }
    function runZone(z, dt) {
      if (z.phase === "idle") return clock >= z.until ? invite(z) : undefined;
      if (z.phase === "gather") return z.crew.every((w) => w.state === "ready") ? begin(z) : undefined;
      if (clock >= z.until) return finish(z);
      z.t += dt / { badminton: 1.05, ball: 0.95, chat: 2.3 }[z.kind];
      if (z.t >= 1) {
        z.t -= 1;
        z.turn++;
        if (z.kind === "chat") say(z);
        else hit(z, z.crew[z.turn % 2]);
      }
      if (z.kind === "chat") return;
      const side = z.turn % 2 ? -1 : 1, reach = z.kind === "badminton" ? z.gap - 34 : z.gap - 24;
      const x = z.x + side * (z.t * 2 - 1) * reach, arc = 4 * z.t * (1 - z.t);
      const up = z.kind === "badminton" ? 58 + arc * 52 : 9 + arc * 34;
      const turn = z.kind === "badminton" ? side * (z.t * 180) : side * z.t * 360;
      z.flyer.style.transform = `translate(${x.toFixed(1)}px, ${(z.cy - up).toFixed(1)}px) rotate(${turn.toFixed(0)}deg)`;
      z.flyer.style.zIndex = Math.round(z.cy) + 1;
    }

    // ---------- กล้อง ----------
    let follow = walkers.find((w) => w.nick === myNick) || walkers[0];
    const target = () => Math.max(0, Math.min(WIDTH - scroller.clientWidth, follow.x - scroller.clientWidth / 2));
    let cam = target();
    const letGo = (e) => { if (!e.target.closest("button")) follow = null; };
    scroller.addEventListener("wheel", () => (follow = null), { passive: true });
    scroller.addEventListener("touchmove", () => (follow = null), { passive: true });
    scroller.addEventListener("pointerdown", letGo);
    scroller.addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow")) follow = null; });
    function track(w) {
      cam = scroller.scrollLeft;
      follow = w;
    }

    // เปิดสวนมาให้เห็นกิจกรรมเลย ไม่ต้องรอเดินมารวมตัว
    zones.forEach((z) => invite(z, true));
    walkers.forEach(place);
    scroller.scrollLeft = cam;
    function frameStep(now) {
      if (!scroller.isConnected) return;
      const dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      clock += dt;
      zones.forEach((z) => runZone(z, dt));
      chatter();
      for (const w of walkers) {
        step(w, dt);
        place(w);
      }
      if (follow) {
        cam += (target() - cam) * Math.min(1, dt * 3);
        scroller.scrollLeft = cam;
      }
      requestAnimationFrame(frameStep);
    }
    requestAnimationFrame(frameStep);

    // ---------- สติกเกอร์ ----------
    let picked = null;
    function stick(w, id, from) {
      w.sticker.innerHTML = (from ? `<small>จาก ${esc(from)}</small>` : "") + KP.STICKERS[id].art;
      // คนที่ยืนชิดขอบบนให้สติกเกอร์เลื่อนลงมา จะได้ไม่หลุดกรอบ
      w.sticker.style.marginBottom = -Math.max(0, 178 - w.y) + "px";
      if (w.sayUntil) {
        w.sayUntil = 0;
        w.bubble.hidden = true;
      }
      w.sticker.hidden = false;
      clearTimeout(w.stickerTimer);
      w.stickerTimer = setTimeout(() => (w.sticker.hidden = true), 4500);
    }
    function sticker({ from, to, sticker: id }) {
      if (!Object.prototype.hasOwnProperty.call(KP.STICKERS, id)) return;
      const a = walkers.find((w) => w.nick === from), b = to && walkers.find((w) => w.nick === to);
      if (!b) return a && stick(a, id);
      if (!a || calm) return stick(b, id, from);
      const fly = document.createElement("i");
      fly.className = "sticker-fly";
      fly.innerHTML = KP.STICKERS[id].art;
      scroller.firstElementChild.append(fly);
      const at = (x, y0, s) => `translate(${x}px, ${y0}px) scale(${s})`;
      fly.animate([{ transform: at(a.x, a.y - 120, 0.4) }, { transform: at((a.x + b.x) / 2, Math.max(40, Math.min(a.y, b.y) - 210), 1.2) }, { transform: at(b.x, b.y - 130, 0.9) }], { duration: 900, easing: "ease-in-out" })
        .onfinish = () => { fly.remove(); stick(b, id, from); };
    }

    // ---------- การ์ดโชว์ชุด ----------
    return {
      show(i) {
        const w = walkers[i], items = worn(w.outfit);
        track(w);
        picked = w.nick === myNick ? null : w.nick;
        // คนที่เล่นอยู่ปล่อยให้เล่นต่อ ส่วนคนที่เดินอยู่ให้หยุดโพส
        if (!w.job) {
          w.path = [];
          setState(w, "pose", 4);
        }
        card.innerHTML = `<div class="card-look">${KP.avatar(w.outfit, "full", "joy")}</div>
          <div class="card-info"><h2>${esc(w.nick)}</h2>
            ${items.length ? `<p>${items.map((it) => esc(it.name)).join(", ")}</p><b><i class="coin" aria-hidden="true"></i> มูลค่าชุด ${items.reduce((n, it) => n + it.price, 0).toLocaleString("en-US")}</b>` : "<p>ใส่ชุดเริ่มต้น</p>"}</div>
          <button class="card-close" data-do="closeCard" aria-label="ปิด">×</button>`;
        card.hidden = false;
      },
      close() {
        card.hidden = true;
        picked = null;
      },
      picked: () => picked,
      sticker,
      scene: { scroller, walkers },
      findMe() {
        const w = walkers.find((v) => v.nick === myNick);
        if (w) track(w);
      }
    };
  }

  KP.garden = { mount };
})();
