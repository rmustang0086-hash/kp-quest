// ตัวละครและของแต่งตัว วาดด้วย SVG ทั้งหมด
(function () {
  const KP = window.KP;
  const INK = "#4a3560", SKIN = "#ffe2cf";
  const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${L} ${extra}/>`;
  const line = (d, color = INK, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circ = (x, y, r, fill, stroke = true) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${stroke ? L : ""}/>`;
  const oval = (x, y, rx, ry, fill, stroke = true) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${stroke ? L : ""}/>`;
  const box = (x, y, w, h, fill, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
  const star = (x, y, s, fill) => `<path d="M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z" fill="${fill}"/>`;

  // ธีมคริสต์มาสเปิดเอง 1 ธ.ค. ถึง 5 ม.ค. ตามเวลาไทย
  const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(5, 10);
  const xmas = today >= "12-01" || today <= "01-05";
  document.documentElement.classList.toggle("xmas", xmas);
  const santaHat = path("M50 58C52 14 96 -2 134 12C152 20 164 40 162 60L146 58C144 48 140 42 134 38L148 58Z", "#e5484d") + path("M44 52Q100 34 156 52L156 68Q100 52 44 68Z", "#fff") + circ(158, 66, 11, "#fff");

  // [รหัส, ช่อง, ชื่อ, ราคา, ได้จากกาชาเท่านั้น] ต้องตรงกับ database/setup.sql
  const ITEMS = [
    ["h_short", "hair", "ผมสั้น", 0], ["h_bob", "hair", "ผมบ๊อบ", 0], ["h_twin", "hair", "มัดแกละ", 1500],
    ["h_bun", "hair", "ดังโงะคู่", 1800], ["h_curly", "hair", "ผมหยิก", 2200], ["h_spiky", "hair", "ผมตั้ง", 2200], ["h_long", "hair", "ผมยาว", 2600],
    ["h_pony", "hair", "หางม้า", 2400], ["h_wave", "hair", "ผมลอนม่วง", 2800],
    ["h_side", "hair", "ปัดข้าง", 1000], ["h_knot", "hair", "จุกเดียว", 1200], ["h_part", "hair", "แสกกลาง", 1600], ["h_braid", "hair", "เปียคู่", 2000], ["h_afro", "hair", "แอฟโฟร", 2500],
    ["h_hime", "hair", "ฮิเมะคัท", 2700], ["h_mohawk", "hair", "โมฮอว์ก", 3000], ["h_wolf", "hair", "วูล์ฟคัท", 3200], ["h_candy", "hair", "ชมพูปลายฟ้า", 5500], ["h_rainbow", "hair", "ผมสายรุ้ง", 15000, true],
    ["c_tee", "cloth", "เสื้อยืด", 0], ["c_hoodie", "cloth", "ฮู้ดดี้", 1200], ["c_school", "cloth", "ชุดนักเรียน", 1800], ["c_rain", "cloth", "เสื้อกันฝน", 2000],
    ["c_suit", "cloth", "สูทวันสัมภาษณ์", 3000], ["c_hanbok", "cloth", "ฮันบก", 5000], ["c_wizard", "cloth", "ชุดจอมเวท", 6500], ["c_khaki", "cloth", "ชุดสีกากี", 9000],
    ["c_sport", "cloth", "ชุดวอร์ม", 1400], ["c_overall", "cloth", "เอี๊ยมยีนส์", 1600], ["c_thai", "cloth", "ชุดไทยสไบ", 5500], ["c_hero", "cloth", "ฮีโร่ผ้าคลุม", 7000],
    ["c_santa", "cloth", "ชุดซานต้า", 15000, true], ["c_royal", "cloth", "ชุดเจ้าชาย", 15000, true],
    ["t_none", "hat", "ไม่ใส่", 0], ["t_ribbon", "hat", "โบ", 800], ["t_beanie", "hat", "หมวกไหมพรม", 1000], ["t_beret", "hat", "เบเรต์", 1200],
    ["t_cat", "hat", "หูแมว", 1800], ["t_grad", "hat", "หมวกบัณฑิต", 3500], ["t_gat", "hat", "หมวกคัท", 4500], ["t_crown", "hat", "มงกุฎ", 10000],
    ["t_straw", "hat", "หมวกฟาง", 1400], ["t_flower", "hat", "มงกุฎดอกไม้", 2200], ["t_phone", "hat", "หูฟัง", 2600], ["t_santa", "hat", "หมวกซานต้า", 3000], ["t_witch", "hat", "หมวกจอมเวท", 4000],
    ["t_halo", "hat", "วงแหวนเทวดา", 15000, true],
    ["t_sprout", "hat", "ต้นอ่อน", 700], ["t_cap", "hat", "หมวกแก๊ป", 900], ["t_party", "hat", "หมวกปาร์ตี้", 1100], ["t_bunny", "hat", "หูกระต่าย", 1900], ["t_chef", "hat", "หมวกเชฟ", 2100],
    ["t_frog", "hat", "หมวกกบ", 2300], ["t_pirate", "hat", "หมวกโจรสลัด", 4200], ["t_viking", "hat", "หมวกไวกิ้ง", 5200], ["t_astro", "hat", "หมวกอวกาศ", 15000, true],
    ["p_none", "pet", "ไม่มี", 0], ["p_chick", "pet", "ลูกเจี๊ยบ", 2000], ["p_slime", "pet", "สไลม์", 2500], ["p_cat", "pet", "แมวส้ม", 3000],
    ["p_shiba", "pet", "ชิบะ", 4000], ["p_tiger", "pet", "เสือน้อย", 8000], ["p_dragon", "pet", "มังกรน้อย", 12000],
    ["p_rabbit", "pet", "กระต่าย", 2300], ["p_ghost", "pet", "ผีน้อย", 3200], ["p_penguin", "pet", "เพนกวิน", 3500], ["p_fox", "pet", "จิ้งจอก", 4500], ["p_panda", "pet", "แพนด้า", 6000],
    ["p_unicorn", "pet", "ยูนิคอร์น", 15000, true],
    ["p_hamster", "pet", "แฮมสเตอร์", 2200], ["p_frog", "pet", "กบน้อย", 2400], ["p_pig", "pet", "หมูน้อย", 2600], ["p_turtle", "pet", "เต่าน้อย", 2800], ["p_koala", "pet", "โคอาล่า", 3800],
    ["p_hippo", "pet", "ฮิปโปน้อย", 4200], ["p_elephant", "pet", "ช้างน้อย", 5800], ["p_robot", "pet", "หุ่นยนต์จิ๋ว", 7000], ["p_phoenix", "pet", "ฟีนิกซ์", 15000, true],
    ["b_sky", "bg", "ท้องฟ้า", 0], ["b_class", "bg", "ห้องเรียน", 1500], ["b_sakura", "bg", "ซากุระ", 2500], ["b_city", "bg", "เมืองกลางคืน", 3500],
    ["b_palace", "bg", "พระราชวัง", 6000], ["b_space", "bg", "อวกาศ", 8000]
  ].map(([id, slot, name, price, gacha = false]) => ({ id, slot, name, price, gacha }));
  // ระดับความหายาก ใช้เกณฑ์เดียวกับ kp_gacha
  const rarity = (it) => (it.gacha ? "SSR" : it.price > 5000 ? "SR" : it.price > 2500 ? "R" : "N");
  const START_OUTFIT = { hair: "h_short", cloth: "c_tee", hat: "t_none", pet: "p_none", bg: "b_sky" };

  // ---------- ผม: [ชั้นหลังศีรษะ, ชั้นหน้าศีรษะ, ส่วนตั้งสูงที่ซ่อนเมื่อใส่หมวกครอบ] ----------
  const COVER = ["t_beanie", "t_beret", "t_grad", "t_gat", "t_straw", "t_santa", "t_witch", "t_cap", "t_party", "t_chef", "t_frog", "t_pirate", "t_viking", "t_astro"];
  const bangs = "M48 98C38 48 68 28 100 28C132 28 162 48 152 98C148 88 144 80 138 73C129 82 119 80 112 70C103 82 87 83 78 71C70 81 55 84 48 98Z";
  const shine = (c) => line("M70 50Q82 40 96 39", c, 5);
  const HAIR = {
    h_short: ["", path(bangs, "#6b4a3a") + shine("#94705c")],
    h_bob: [path("M46 78C34 120 40 138 62 138L138 138C160 138 166 120 154 78Z", "#3d3552"), path(bangs, "#3d3552") + shine("#6a5f8a")],
    h_twin: [oval(34, 118, 17, 36, "#ff8fae") + oval(166, 118, 17, 36, "#ff8fae") + circ(43, 84, 8, "#ffd95a") + circ(157, 84, 8, "#ffd95a"), path(bangs, "#ff8fae") + shine("#ffc7d6")],
    h_bun: [circ(58, 36, 19, "#8a5a44") + circ(142, 36, 19, "#8a5a44"), path(bangs, "#8a5a44") + shine("#b98469") + line("M50 36Q58 28 66 36", INK, 2) + line("M134 36Q142 28 150 36", INK, 2)],
    h_curly: [[44, 72, 18, 40, 98, 17, 48, 122, 15, 156, 72, 18, 160, 98, 17, 152, 122, 15].reduce((s, _, i, a) => (i % 3 ? s : s + circ(a[i], a[i + 1], a[i + 2], "#e8863c")), ""),
      [58, 58, 17, 78, 42, 18, 100, 37, 19, 122, 42, 18, 142, 58, 17].reduce((s, _, i, a) => (i % 3 ? s : s + circ(a[i], a[i + 1], a[i + 2], "#e8863c")), "") + line("M90 34Q100 27 108 34", "#ffc08a", 4)],
    h_spiky: ["", path("M48 96L36 70L52 66L44 38L68 46L72 18L92 36L108 12L118 36L142 20L138 48L162 44L150 68L166 74L152 96C148 86 144 80 138 73L124 82L112 70L98 83L80 70L66 84Z", "#4c8fe0") + line("M78 46L84 38", "#a3cbff", 5)],
    h_long: [path("M46 76C30 130 34 172 50 184L150 184C166 172 170 130 154 76Z", "#f5c95c"), path(bangs, "#f5c95c") + shine("#ffeab0")],
    h_pony: [path("M130 44C168 26 192 60 182 106C178 124 164 126 160 112C164 88 152 70 132 62Z", "#b5713f") + circ(141, 50, 9, "#5cc8f2"), path(bangs, "#b5713f") + shine("#dda071")],
    h_wave: [path("M46 74C26 92 40 108 30 124C22 142 40 150 38 168C58 180 80 172 100 176C120 172 142 180 162 168C160 150 178 142 170 124C160 108 174 92 154 74Z", "#a78bea"), path(bangs, "#a78bea") + shine("#d6c6ff")],
    h_side: ["", path("M48 98C36 48 66 26 102 27C134 28 162 48 152 98C150 84 146 70 134 56C120 76 88 86 60 84C54 88 50 92 48 98Z", "#40384f") + line("M134 56Q132 44 124 36", INK, 2) + shine("#786c8f")],
    h_knot: ["", path("M49 92C42 48 68 29 100 29C132 29 158 48 151 92C146 72 128 60 100 60C72 60 54 72 49 92Z", "#7a4a35") + line("M78 58Q80 48 88 42M122 58Q120 48 112 42", INK, 2), circ(100, 17, 17, "#7a4a35") + line("M88 31Q100 36 112 31", INK, 10) + line("M88 31Q100 36 112 31", "#ff5d73", 6) + line("M92 14Q100 7 108 14", "#a97760", 4)],
    h_part: ["", path("M45 106C34 48 66 27 100 27C134 27 166 48 155 106C150 92 134 84 116 67C108 60 103 56 100 49C97 56 92 60 84 67C66 84 50 92 45 106Z", "#4b3a4a") + line("M100 49L100 34", INK, 2) + line("M66 52Q74 42 86 38", "#83708a", 5)],
    h_braid: [[[38, 1], [162, -1]].map(([x, d]) => [112, 129, 146].map((y, i) => oval(x + d * i * 2, y, 13 - i, 11, "#c65f3c")).join("") + path(`M${x + d * 5 - 7} 160L${x + d * 5 + 7} 160L${x + d * 5 + 4} 174L${x + d * 5 - 4} 174Z`, "#c65f3c") + circ(x + d * 5, 158, 6, "#7be0c3")).join(""), path(bangs, "#c65f3c") + shine("#ec9a78")],
    h_afro: [[100, 26, 28, 66, 34, 25, 134, 34, 25, 42, 60, 25, 158, 60, 25, 36, 92, 23, 164, 92, 23, 48, 118, 19, 152, 118, 19].reduce((s, _, i, a) => (i % 3 ? s : s + circ(a[i], a[i + 1], a[i + 2], "#5b3b34")), "") + oval(100, 74, 62, 52, "#5b3b34", false),
      `<path d="M49 92C44 54 66 36 100 36C134 36 156 54 151 92C148 80 142 72 134 72C128 62 116 62 110 68C104 60 94 60 88 67C80 61 70 64 66 72C58 72 51 80 49 92Z" fill="#5b3b34"/>` + line("M49 92C51 80 58 72 66 72C70 64 80 61 88 67C94 60 104 60 110 68C116 62 128 62 134 72C142 72 148 80 151 92") + line("M66 34Q74 24 84 24", "#8a6257", 5)],
    h_hime: [path("M46 76C38 120 38 160 42 184L158 184C162 160 162 120 154 76Z", "#2f2b45"), path("M45 126C34 48 66 27 100 27C134 27 166 48 155 126L141 126C143 106 142 92 139 79Q100 87 61 79C58 92 57 106 59 126Z", "#2f2b45") + line("M82 82L83 68M100 84L100 68M118 82L117 68", "#6b6590", 2) + line("M62 54Q100 38 138 54", "#6b6590", 5)],
    h_mohawk: ["", path("M50 86C47 54 70 43 100 43C130 43 153 54 150 86C144 70 128 62 100 62C72 62 56 70 50 86Z", "#a5718f"), path("M86 66C77 44 75 26 79 8L90 18L100 -3L110 18L121 8C125 26 123 44 114 66L107 58L100 75L93 58Z", "#ff4f8b") + line("M91 42L89 28M100 40L100 20M109 42L111 28", "#ffb0cb", 4)],
    h_wolf: [path("M46 74C36 100 40 116 26 132L44 132L36 152L58 144L60 160L80 146L120 146L140 160L142 144L164 152L156 132L174 132C160 116 164 100 154 74Z", "#aeb6cf"), path("M44 112C34 48 66 27 100 27C134 27 166 48 156 112L146 92L142 100L134 74L124 88L114 70L102 90L92 70L78 88L68 73L58 100L54 92Z", "#aeb6cf") + shine("#e6eaf6")],
    h_candy: [path("M46 76C26 124 34 158 30 178Q46 190 62 182Q82 192 100 184Q118 192 138 182Q154 190 170 178C166 158 174 124 154 76Z", "#ff9cc2") + path("M33 148Q44 158 54 148Q64 158 74 148H126Q136 158 146 148Q156 158 167 148Q166 166 170 178Q154 190 138 182Q118 192 100 184Q82 192 62 182Q46 190 30 178Q34 166 33 148Z", "#8fd3ff"), path("M45 106C34 48 66 27 100 27C134 27 166 48 155 106C150 92 134 86 122 68C110 80 86 82 74 72C66 86 50 92 45 106Z", "#ff9cc2") + shine("#ffd6e6")],
    h_rainbow: [[["#ff7a96", 26, 158], ["#ffb35c", 38, 174], ["#ffe27a", 51, 182], ["#7ee8a2", 64, 184]].map(([c, x, y]) => [`M60 66C${x - 8} 96 ${x + 8} 128 ${x} ${y}`, `M140 66C${208 - x} 96 ${192 - x} 128 ${200 - x} ${y}`].map((d) => line(d, INK, 20) + line(d, c, 14)).join("")).join(""),
      path(bangs, "#b79cf0") + line("M58 74Q58 48 82 37", "#ff7a96", 8) + line("M74 64Q78 48 95 36", "#ffe27a", 8) + line("M100 62L103 36", "#7ee8a2", 8) + line("M124 66Q124 48 112 37", "#8fd3ff", 8) + line("M142 74Q142 50 122 38", "#ff9cc2", 8)]
  };

  // ---------- เสื้อผ้า ----------
  const torso = "M80 131Q100 137 120 131L127 180Q100 188 73 180Z";
  const arms = (c) => ["M80 141L65 160", "M120 141L135 160"].map((d) => line(d, INK, 19) + line(d, c, 13)).join("") + circ(62, 164, 7, SKIN) + circ(138, 164, 7, SKIN);
  const legs = (c, shoe) => `<g class="leg-a">${path("M83 174L83 198L97 198L97 174Z", c) + path("M78 205Q78 195 90 195L98 195L98 205Z", shoe)}</g><g class="leg-b">${path("M103 174L103 198L117 198L117 174Z", c) + path("M122 205Q122 195 110 195L102 195L102 205Z", shoe)}</g>`;
  const buttons = (c, ys) => ys.map((y) => circ(100, y, 2.4, c, false)).join("");
  const CLOTH = {
    c_tee: legs("#5b7fc7", "#fff") + arms("#7be0c3") + path(torso, "#7be0c3") + star(100, 158, 10, "#fff"),
    c_hoodie: legs("#4a4a68", "#ffd95a") + arms("#ff9bb0") + path(torso, "#ff9bb0") + path("M84 164L116 164L120 178Q100 184 80 178Z", "#ff7a96") + line("M94 136L93 150", "#fff") + line("M106 136L107 150", "#fff"),
    c_school: legs(SKIN, "#4a3560") + arms("#fff") + path(torso, "#fff") + path("M76 160L66 188Q100 197 134 188L124 160Q100 166 76 160Z", "#3f5fa8") + line("M88 166L83 188", "#2d4580", 2) + line("M112 166L117 188", "#2d4580", 2) + path("M92 137L100 144L108 137L106 152L100 146L94 152Z", "#ff5d73"),
    c_rain: legs("#6fb7e8", "#ff7a59") + arms("#ffd43b") + path("M79 131Q100 137 121 131L134 187Q100 196 66 187Z", "#ffd43b") + line("M100 137L100 190", INK, 2) + circ(107, 150, 3, INK, false) + circ(107, 166, 3, INK, false),
    c_suit: legs("#38405f", "#251d33") + arms("#46507a") + path(torso, "#46507a") + path("M88 134L100 160L112 134Q100 138 88 134Z", "#fff") + path("M97 139L103 139L105 157L100 163L95 157Z", "#ff5d73", 'stroke-width="2"'),
    c_hanbok: arms("#fff0b8") + path("M80 150L56 196Q100 208 144 196L120 150Z", "#f0607f") + line("M84 162L72 196", "#c93d5e", 2) + line("M100 160L100 200", "#c93d5e", 2) + line("M116 162L128 196", "#c93d5e", 2) + path("M80 131Q100 137 120 131L122 156Q100 162 78 156Z", "#fff0b8") + line("M90 134L104 152L112 134", "#5c79d6", 4) + path("M102 150L96 180L104 180L108 152Z", "#5c79d6", 'stroke-width="2"'),
    c_wizard: arms("#7a5cd0") + path("M79 131Q100 137 121 131L142 198Q100 208 58 198Z", "#7a5cd0") + star(82, 178, 8, "#ffe27a") + star(118, 166, 6, "#ffe27a") + star(110, 190, 5, "#ffe27a") + path("M82 131Q100 146 118 131L114 143Q100 153 86 143Z", "#ffe27a"),
    c_khaki: legs("#b08a52", "#3b2a20") + arms("#c9a366") + path(torso, "#c9a366") + path("M86 133L100 147L114 133Q100 138 86 133Z", "#dfbd84") + buttons("#ffe27a", [153, 162]) + line("M75 171Q100 178 125 171", "#3b2a20", 6) + box(95, 170, 10, 8, "#ffe27a", 2) + path("M84 152L95 152L95 162L84 162Z", "#d8b577", 'stroke-width="2"') + box(106, 150, 12, 3, "#e5484d") + box(106, 153, 12, 3, "#fff") + box(106, 156, 12, 3, "#3f5fa8") + line("M76 138L87 134", "#ffe27a", 5) + line("M124 138L113 134", "#ffe27a", 5),
    c_sport: legs("#3f5fa8", "#fff") + arms("#e5484d") + path(torso, "#e5484d") + line("M100 137L100 183", "#fff", 4) + line("M84 136L80 178", "#fff", 3) + line("M116 136L120 178", "#fff", 3) + line("M90 134Q100 142 110 134", "#fff", 5),
    c_overall: legs("#4f7fc4", "#8a5a44") + arms("#ffe27a") + path(torso, "#ffe27a") + line("M87 134L88 152", INK, 9) + line("M113 134L112 152", INK, 9) + line("M87 134L88 152", "#4f7fc4", 5) + line("M113 134L112 152", "#4f7fc4", 5) + path("M84 149H116V165L126 181Q100 188 74 181L84 165Z", "#4f7fc4") + path("M92 158H108V168Q100 173 92 168Z", "#7ba3dd", 'stroke-width="2"') + circ(88, 153, 2.6, "#ffd43b", false) + circ(112, 153, 2.6, "#ffd43b", false),
    c_thai: legs(SKIN, "#d9a02b") + arms(SKIN) + path("M78 152L69 194Q100 202 131 194L122 152Z", "#2f9e78") + line("M71 187Q100 195 129 187", "#ffd95a", 6) + line("M100 160L100 184", "#ffd95a", 4) + path("M80 133Q100 139 120 133L122 157Q100 163 78 157Z", "#ffd3e2") + path("M80 132L94 134L124 154L121 170Z", "#ff8fae") + line("M77 158Q100 165 123 158", "#ffd43b", 6) + circ(100, 162, 4, "#e5484d"),
    c_hero: path("M78 134L50 194Q74 206 100 200Q126 206 150 194L122 134Z", "#e5484d") + legs("#3f5fa8", "#e5484d") + arms("#4f7fe0") + path(torso, "#4f7fe0") + star(100, 154, 13, "#ffd43b") + line("M75 173Q100 180 125 173", "#ffd43b", 6),
    c_santa: legs("#c93348", "#3b2a20") + arms("#e5484d") + path("M79 131Q100 137 121 131L132 186Q100 195 68 186Z", "#e5484d") + line("M100 138L100 184", "#fff", 8) + line("M69 186Q100 195 131 186", INK, 13) + line("M69 186Q100 195 131 186", "#fff", 9) + line("M84 134Q100 142 116 134", "#fff", 8) + line("M74 165Q100 172 126 165", INK, 8) + path("M93 162H107V174H93Z", "#ffd43b", 'stroke-width="2"'),
    c_royal: legs("#fff", "#3b2a20") + arms("#5b4bb5") + path("M79 131Q100 137 121 131L129 184Q100 192 71 184Z", "#5b4bb5") + line("M72 182Q100 190 128 182", "#ffd43b", 5) + line("M85 135L122 172", INK, 12) + line("M85 135L122 172", "#e5484d", 8) + buttons("#ffd43b", [146, 160, 174]) + line("M74 139L88 133", "#ffd43b", 7) + line("M126 139L112 133", "#ffd43b", 7) + star(113, 148, 7, "#ffe27a")
  };

  // ---------- หมวก ----------
  const HAT = {
    t_none: "",
    t_ribbon: path("M138 44L118 30L118 58Z", "#ff5d73") + path("M138 44L158 30L158 58Z", "#ff5d73") + circ(138, 44, 6, "#ffd95a"),
    t_beanie: path("M50 62C50 18 150 18 150 62Z", "#5cc8f2") + path("M44 56Q100 42 156 56L156 72Q100 58 44 72Z", "#fff") + circ(100, 20, 12, "#fff"),
    t_beret: path("M42 52C38 22 82 12 118 16C160 20 164 46 150 56Q100 38 42 52Z", "#e5484d") + line("M106 16L110 7", INK, 5),
    t_cat: path("M54 56L50 14L86 34Z", "#4a3f63") + path("M146 56L150 14L114 34Z", "#4a3f63") + path("M59 45L58 26L74 36Z", "#ffb3c4", 'stroke-width="1"') + path("M141 45L142 26L126 36Z", "#ffb3c4", 'stroke-width="1"'),
    t_grad: path("M62 44Q100 30 138 44L138 60Q100 44 62 60Z", "#38405f") + path("M100 8L166 32L100 54L34 32Z", "#46507a") + line("M100 31L152 40L152 64", "#ffd95a", 4) + circ(152, 68, 6, "#ffd95a"),
    t_gat: oval(100, 48, 74, 14, "#3a3348") + path("M72 46L78 4Q100 -2 122 4L128 46Q100 54 72 46Z", "#4b4260") + line("M73 40Q100 48 127 40", "#e5484d", 5),
    t_crown: path("M60 54L52 12L78 32L100 4L122 32L148 12L140 54Q100 42 60 54Z", "#ffd43b") + circ(100, 34, 6, "#ff5d73") + circ(76, 40, 4, "#5cc8f2") + circ(124, 40, 4, "#5cc8f2"),
    t_straw: oval(100, 52, 74, 14, "#f2cf7e") + path("M62 48C64 10 136 10 138 48Q100 58 62 48Z", "#f9e0a0") + line("M63 43Q100 54 137 43", "#e5484d", 7),
    t_flower: line("M52 62Q100 28 148 62", "#4fae6d", 6) + [[56, 60, "#ff8fae"], [76, 47, "#fff"], [100, 41, "#ff5d73"], [124, 47, "#fff"], [144, 60, "#ff8fae"]].map(([x, y, c]) => circ(x, y, 11, c) + circ(x, y, 4, "#ffd43b", false)).join(""),
    t_phone: line("M46 88C42 14 158 14 154 88", INK, 14) + line("M46 88C42 14 158 14 154 88", "#5cc8f2", 8) + oval(46, 94, 11, 18, "#ff7a96") + oval(154, 94, 11, 18, "#ff7a96"),
    t_santa: santaHat,
    t_witch: oval(100, 52, 70, 13, "#6a4cc0") + path("M64 47Q86 30 92 4Q108 -6 124 10Q112 12 117 24L136 47Q100 57 64 47Z", "#7a5cd0") + line("M66 45Q100 55 134 45", "#ffd43b", 6) + star(103, 27, 8, "#ffe27a"),
    t_halo: `<ellipse cx="100" cy="16" rx="38" ry="10" fill="none" stroke="${INK}" stroke-width="13"/><ellipse cx="100" cy="16" rx="38" ry="10" fill="none" stroke="#ffe27a" stroke-width="7"/>` + star(146, 26, 7, "#fff3b0") + star(56, 28, 5, "#fff3b0"),
    t_sprout: line("M100 34Q98 22 101 14", INK, 9) + line("M100 34Q98 22 101 14", "#4fae6d", 4) + path("M100 16C84 18 72 10 70 -1C86 -4 99 4 100 16Z", "#7ed957") + path("M101 16C103 4 116 -3 131 0C130 12 117 19 101 16Z", "#7ed957"),
    t_cap: path("M50 62C50 14 150 14 150 62Q100 46 50 62Z", "#4f7fe0") + line("M100 25L100 50", "#3a62b8", 2) + circ(100, 25, 5, "#ffd43b") + path("M54 58Q100 42 146 58Q166 66 158 74Q148 78 138 70Q100 56 62 70Q52 78 42 74Q34 66 54 58Z", "#ff7a59") + star(100, 41, 8, "#fff"),
    t_party: path("M70 48L100 -1L130 48Q100 58 70 48Z", "#ff8fae") + line("M83 29Q100 37 115 25", "#ffe27a", 6) + line("M76 42Q100 52 123 39", "#5cc8f2", 6) + path("M70 48L100 -1L130 48Q100 58 70 48Z", "none") + circ(100, 3, 7, "#ffd43b"),
    t_bunny: path("M66 44C50 24 50 -2 62 -3C76 -3 84 18 84 36Z", "#fff") + path("M116 36C116 18 124 -3 138 -3C150 -2 150 24 134 44Z", "#fff") + path("M68 34C60 20 58 7 63 6C70 7 76 20 77 31Z", "#ffb3c4", 'stroke-width="1"') + path("M123 31C124 20 130 7 137 6C142 7 140 20 132 34Z", "#ffb3c4", 'stroke-width="1"') + line("M52 60Q100 22 148 60", INK, 10) + line("M52 60Q100 22 148 60", "#ffb3c4", 5),
    t_chef: circ(70, 26, 19, "#fff") + circ(130, 26, 19, "#fff") + circ(100, 17, 21, "#fff") + `<path d="M60 26H140V48H60Z" fill="#fff"/>` + path("M58 38Q100 26 142 38L144 62Q100 46 56 62Z", "#fff") + line("M84 26L86 32M116 26L114 32", "#cfc6dc", 3),
    t_frog: circ(68, 22, 15, "#7ed957") + circ(132, 22, 15, "#7ed957") + path("M48 64C46 18 154 18 152 64Q100 44 48 64Z", "#7ed957") + circ(68, 21, 9, "#fff") + circ(132, 21, 9, "#fff") + circ(69, 22, 4.5, INK, false) + circ(131, 22, 4.5, INK, false) + line("M84 40Q100 49 116 40") + circ(76, 42, 4, "#ffb3c4", false) + circ(124, 42, 4, "#ffb3c4", false),
    t_pirate: path("M32 60C40 34 60 6 100 5C140 6 160 34 168 60Q134 40 100 41Q66 40 32 60Z", "#3a3348") + line("M41 50Q66 33 100 33Q134 33 159 50", "#ffd43b", 4) + circ(100, 19, 9, "#fff", false) + box(95, 23, 10, 8, "#fff", 2) + circ(96.5, 19, 2.3, INK, false) + circ(103.5, 19, 2.3, INK, false),
    t_viking: path("M56 46C36 46 26 28 32 4C40 20 50 24 64 28Z", "#fff5e0") + path("M144 46C164 46 174 28 168 4C160 20 150 24 136 28Z", "#fff5e0") + path("M52 58C52 14 148 14 148 58Q100 42 52 58Z", "#aeb6cf") + line("M100 24L100 46", INK, 11) + line("M100 24L100 46", "#ffd43b", 6) + path("M48 54Q100 36 152 54L152 67Q100 50 48 67Z", "#ffd43b") + [66, 100, 134].map((x) => circ(x, x === 100 ? 52 : 56, 3, "#b9814f", false)).join(""),
    t_astro: `<circle cx="100" cy="76" r="71" fill="#d9f3ff" fill-opacity=".1" stroke="${INK}" stroke-width="9"/><circle cx="100" cy="76" r="71" fill="none" stroke="#fff" stroke-width="4"/>` + line("M46 58Q54 34 76 24", "#fff", 7) + line("M41 74L41 77", "#fff", 7) + path("M58 128Q100 146 142 128L146 141Q100 160 54 141Z", "#fff") + circ(100, 146, 4, "#e5484d") + circ(84, 144, 3, "#5cc8f2", false) + circ(116, 144, 3, "#ffd43b", false)
  };

  // ---------- สัตว์เลี้ยง ----------
  const eyes = (x, y, gap = 9) => circ(x - gap, y, 2.8, INK, false) + circ(x + gap, y, 2.8, INK, false);
  const smile = (x, y) => line(`M${x - 4} ${y}Q${x} ${y + 4} ${x + 4} ${y}`, INK, 2);
  // ชิ้นที่ขยับได้ ชื่อคลาสต้องขึ้นต้นด้วย pet เพราะ photo.js ใช้หาท่าทางตอนถ่ายรูป
  const part = (name, body) => `<g class="pet-${name}">${body}</g>`;
  const shadow = (x = 166, w = 18) => oval(x, 208, w, 4, "#4a356030", false);
  const rope = (d, fill, w = 9) => line(d, INK, w) + line(d, fill, w - 5.5);
  const face = (fill, ears, extra) => ears + oval(166, 172, 21, 18, fill) + extra + eyes(166, 171) + smile(166, 177);
  const beast = (fill, ears, extra) => oval(166, 194, 17, 13, fill) + face(fill, ears, extra);
  // ท่าเดินด้านข้างของสัตว์สี่ขา ใช้หัวเดิมย่อลงมาไว้ด้านหน้า
  const leg = (n, x, fill, foot) => part("l" + n, line(`M${x} 194L${x} 205`, INK, 11) + line(`M${x} 194L${x} 205`, fill, 5.5) + (foot ? line(`M${x} 205L${x} 205.5`, foot, 5.5) : ""));
  const side = (fill, head, { tail = "", marks = "", foot = "" } = {}) => part("gait", part("tail", tail) + leg(3, 153, fill, foot) + leg(4, 174, fill, foot) + oval(159, 190, 20, 12, fill) + marks + leg(1, 147, fill, foot) + leg(2, 169, fill, foot) +
    `<g transform="translate(175 176) scale(.72) translate(-166 -172)">${part("head", head)}</g>`);
  // นั่งหันหน้าตอนหยุด หันข้างตอนเดิน
  const walker = (fill, head, opt = {}) => part("sit", part("tail-s", opt.sitTail || "") + oval(166, 194, 17, 13, fill) + (opt.belly || "") + part("head", head)) + part("run", shadow() + side(fill, head, opt));
  const dots = (x1, x2, y) => circ(x1, y, 3, "#ffb3c4", false) + circ(x2, y, 3, "#ffb3c4", false);
  const HAMSTER = face("#f2b56b", circ(151, 157, 7, "#f2b56b") + circ(181, 157, 7, "#f2b56b") + circ(151, 157, 3, "#ffb3c4", false) + circ(181, 157, 3, "#ffb3c4", false), oval(156, 180, 8, 7, "#fff5e6", false) + oval(176, 180, 8, 7, "#fff5e6", false) + circ(166, 175, 2.2, "#ff7a96", false));
  const PET = {
    p_none: "",
    p_chick: shadow(166, 14) + line("M160 203L160 209M172 203L172 209", "#ff9a3c") + part("peck", circ(166, 186, 19, "#ffe15c") + eyes(166, 182, 7) + path("M161 187L171 187L166 193Z", "#ff9a3c", 'stroke-width="2"') + line("M166 167L168 160", INK) + part("arm-l", oval(149, 190, 5, 8, "#ffcf3d")) + part("arm-r", oval(183, 190, 5, 8, "#ffcf3d"))),
    p_slime: shadow(166, 22) + part("goo", path("M142 204C138 176 156 162 166 158C176 162 194 176 190 204Q166 211 142 204Z", "#7ee8a2") + eyes(166, 187) + smile(166, 193) + oval(156, 175, 5, 3, "#d8ffe4", false)),
    p_cat: walker("#ffb35c", face("#ffb35c", path("M148 164L147 146L161 156Z", "#ffb35c") + path("M184 164L185 146L171 156Z", "#ffb35c"), line("M166 156L166 162", "#d97a24")), { sitTail: rope("M179 202Q197 203 192 186", "#ffb35c"), tail: rope("M143 188Q129 184 133 167", "#ffb35c"), marks: line("M152 180L153 186M161 179L161 185", "#d97a24") }),
    p_shiba: walker("#e39a55", face("#e39a55", path("M149 163L150 147L162 156Z", "#e39a55") + path("M183 163L182 147L170 156Z", "#e39a55"), oval(166, 179, 11, 8, "#fff5e6", false) + circ(166, 175, 2.5, INK, false)), { sitTail: rope("M180 200Q194 200 192 190Q188 185 185 191", "#e39a55"), tail: rope("M144 185Q131 182 133 172Q138 166 142 173", "#e39a55"), belly: oval(166, 197, 9, 8, "#fff5e6", false), foot: "#fff5e6" }),
    p_tiger: walker("#ffa53d", face("#ffa53d", circ(150, 157, 7, "#ffa53d") + circ(182, 157, 7, "#ffa53d"), line("M160 156L160 161") + line("M166 155L166 162") + line("M172 156L172 161") + oval(166, 180, 9, 6, "#fff", false)), { sitTail: rope("M179 202Q198 203 193 185", "#ffa53d") + line("M193 188L193 185", INK, 7), tail: rope("M143 188Q128 186 130 170", "#ffa53d") + line("M130 173L130 170", INK, 7), marks: line("M149 181L151 188M157 179L158 187M165 180L165 186") }),
    p_dragon: shadow(166, 15) + part("fly", part("wing-a", path("M153 188L137 167Q136 176 131 181Q138 183 140 192Q147 187 153 188Z", "#ffd95a")) + part("wing-b", path("M179 188L192 167Q193 176 195 181Q190 183 189 192Q185 187 179 188Z", "#ffd95a")) + path("M174 200Q188 206 190 194L185 194L194 184L198 196L194 195Q194 212 172 207Z", "#6fd6c0") + oval(158, 206, 5, 4, "#6fd6c0") + oval(172, 206, 5, 4, "#6fd6c0") + beast("#6fd6c0", path("M153 158L150 144L162 154Z", "#ffd95a") + path("M179 158L182 144L170 154Z", "#ffd95a"), oval(166, 180, 10, 6, "#d9fff6", false))),
    p_rabbit: part("sit", beast("#fff", part("lop-l", path("M158 160C146 150 148 140 155 141C162 143 165 151 164 158Z", "#fff")) + part("lop-r", path("M174 160C186 150 184 140 177 141C170 143 167 151 168 158Z", "#fff")), part("nose", oval(166, 175, 2.8, 2.1, "#ff8fae", false)) + circ(153, 177, 3.5, "#ffb3c4", false) + circ(179, 177, 3.5, "#ffb3c4", false))) +
      part("run", shadow(164) + part("hop", circ(138, 187, 6, "#fff") + part("fore", oval(175, 203, 9, 4.5, "#fff")) + oval(159, 192, 20, 13, "#fff") + part("hind", oval(150, 204, 11, 4.5, "#fff") + circ(147, 195, 9.5, "#fff") + oval(150, 200, 7, 4, "#fff", false)) +
        part("ears", path("M178 168C168 164 154 152 158 146C165 143 177 155 183 166Z", "#fff") + path("M182 167C176 158 170 144 177 141C184 141 189 156 189 167Z", "#fff") + line("M179 148Q183 155 184 161", "#ffb3c4", 3)) + circ(181, 178, 13, "#fff") + circ(185, 175, 2.8, INK, false) + circ(194, 179, 2.4, "#ff8fae", false) + circ(180, 182, 3.2, "#ffb3c4", false) + line("M187 184Q190 185 192 183", INK, 2))),
    p_ghost: shadow(166, 14) + part("float", path("M146 205V180C146 158 186 158 186 180V205L179 199L172 205L166 199L160 205L153 199Z", "#f1ecff") + eyes(166, 180) + smile(166, 186) + circ(152, 187, 3.5, "#ffb3c4", false) + circ(180, 187, 3.5, "#ffb3c4", false)),
    p_penguin: shadow() + part("waddle", part("arm-l", line("M148 183L140 195", INK, 8)) + part("arm-r", line("M184 183L192 195", INK, 8)) + oval(158, 207, 7, 3.5, "#ff9a3c") + oval(174, 207, 7, 3.5, "#ff9a3c") + oval(166, 183, 21, 24, "#46507a") + oval(166, 190, 14, 15, "#fff", false) + oval(159, 176, 8, 8, "#fff", false) + oval(173, 176, 8, 8, "#fff", false) + eyes(166, 176, 7) + path("M161 181L171 181L166 187Z", "#ff9a3c", 'stroke-width="2"')),
    p_fox: walker("#ff8a4c", face("#ff8a4c", path("M148 165L146 143L163 156Z", "#ff8a4c") + path("M184 165L186 143L169 156Z", "#ff8a4c"), oval(166, 181, 13, 7, "#fff5e6", false) + circ(166, 176, 2.5, INK, false)), { sitTail: path("M178 200Q204 198 196 172Q184 176 180 190Z", "#ff8a4c") + path("M196 172Q200 181 197 187Q190 185 187 179Q191 174 196 172Z", "#fff5e6", 'stroke-width="2"'), tail: path("M146 184Q134 172 125 180Q124 194 146 195Z", "#ff8a4c") + path("M125 180Q124 189 131 192Q135 184 133 177Q129 176 125 180Z", "#fff5e6", 'stroke-width="2"'), foot: INK }),
    p_panda: shadow() + part("roll", oval(166, 194, 18, 14, "#fff") + oval(154, 192, 6, 8, INK, false) + oval(178, 192, 6, 8, INK, false) + part("head", circ(150, 157, 7, INK) + circ(182, 157, 7, INK) + oval(166, 172, 21, 18, "#fff") + oval(157, 171, 6, 7, INK, false) + oval(175, 171, 6, 7, INK, false) + circ(158, 170, 2.4, "#fff", false) + circ(174, 170, 2.4, "#fff", false) + circ(166, 177, 2.4, INK, false) + smile(166, 180))),
    p_unicorn: walker("#fff", face("#fff", path("M151 163L149 149L160 156Z", "#fff") + path("M181 163L183 149L172 156Z", "#fff") + path("M161 157L166 138L171 157Z", "#ffd43b"), circ(148, 164, 6, "#ff9db1") + circ(145, 174, 6, "#b79cf0") + circ(148, 184, 5, "#8fd3ff") + dots(157, 179, 178)), { sitTail: path("M182 200Q202 196 194 176Q184 180 180 192Z", "#b79cf0"), tail: path("M145 183Q127 174 126 196Q135 192 136 202Q144 200 146 191Z", "#b79cf0") + line("M141 187Q133 186 132 193", "#ff9db1", 4), foot: "#b79cf0" }),
    p_hamster: part("sit", oval(166, 194, 17, 13, "#f2b56b") + part("head", HAMSTER)) + part("run", shadow(166, 14) + `<g transform="translate(165 189) scale(.68) translate(-162 -190)">${side("#f2b56b", HAMSTER)}</g>` + part("ball", `<circle cx="166" cy="185" r="23" fill="#8fdcff" fill-opacity=".12" ${L}/>` + line("M158 166Q166 163 174 166M158 204Q166 207 174 204M147 178Q144 185 147 192M185 178Q188 185 185 192", "#5cc8f2", 3)) + line("M150 180Q152 170 161 167", "#fff", 4)),
    p_frog: shadow(166, 20) + part("leap", oval(150, 203, 9, 5, "#7ed957") + oval(182, 203, 9, 5, "#7ed957") + oval(166, 194, 17, 13, "#7ed957") + part("throat", oval(166, 196, 10, 8, "#e6ffd6", false)) + circ(154, 160, 8, "#7ed957") + circ(178, 160, 8, "#7ed957") + oval(166, 174, 23, 15, "#7ed957") + circ(154, 160, 5, "#fff", false) + circ(178, 160, 5, "#fff", false) + eyes(166, 160, 12) + line("M156 177Q166 184 176 177") + dots(149, 183, 176)),
    p_pig: walker("#ffb3c4", path("M149 165L147 149L162 156Z", "#ff9db1") + path("M183 165L185 149L170 156Z", "#ff9db1") + oval(166, 172, 21, 18, "#ffb3c4") + eyes(166, 169, 11) + oval(166, 177, 8, 6, "#ff8fae") + circ(163, 177, 1.6, INK, false) + circ(169, 177, 1.6, INK, false), { sitTail: line("M181 194Q192 192 189 185Q184 184 187 190"), tail: line("M141 186Q132 184 134 178Q140 176 137 183"), foot: "#ff8fae" }),
    p_turtle: shadow(164, 24) + `<g transform="translate(332 0) scale(-1 1)">${part("neck", oval(148, 178, 13, 13, "#a8e07a") + eyes(147, 177, 5) + smile(147, 182) + circ(139, 182, 2.4, "#ffb3c4", false) + circ(155, 182, 2.4, "#ffb3c4", false)) + part("t1", oval(158, 205, 7, 5, "#a8e07a")) + part("t2", oval(183, 205, 7, 5, "#a8e07a")) + path("M191 198L199 202L190 205Z", "#a8e07a") + path("M146 202C146 171 194 171 194 202Q170 210 146 202Z", "#3d9d74") + path("M162 185L178 185L184 195L170 201L156 195Z", "#6cc79b", 'stroke-width="2"')}</g>`,
    p_koala: walker("#b9c0d0", circ(146, 162, 10, "#b9c0d0") + circ(186, 162, 10, "#b9c0d0") + circ(146, 162, 5, "#ffd3e2", false) + circ(186, 162, 5, "#ffd3e2", false) + oval(166, 172, 21, 18, "#b9c0d0") + oval(166, 176, 5, 7, INK, false) + eyes(166, 171, 11) + line("M161 184Q166 187 171 184", INK, 2), { belly: oval(166, 197, 9, 8, "#eef0f6", false) }),
    p_hippo: walker("#a79bb5", circ(151, 158, 6, "#a79bb5") + circ(181, 158, 6, "#a79bb5") + circ(151, 158, 2.5, "#ffb3c4", false) + circ(181, 158, 2.5, "#ffb3c4", false) + oval(166, 170, 19, 16, "#a79bb5") + oval(166, 181, 22, 12, "#cbbfd6") + eyes(166, 166, 9) + circ(158, 177, 2, INK, false) + circ(174, 177, 2, INK, false) + line("M154 185Q166 191 178 185", INK, 2) + dots(149, 183, 181), { tail: line("M141 187L134 183", INK, 4) }),
    p_elephant: walker("#8fb8e8", part("ear-l", oval(145, 170, 13, 16, "#8fb8e8") + oval(145, 171, 7, 10, "#ffd3e2", false)) + part("ear-r", oval(187, 170, 13, 16, "#8fb8e8") + oval(187, 171, 7, 10, "#ffd3e2", false)) + oval(166, 170, 19, 18, "#8fb8e8") + eyes(166, 168) + part("trunk", rope("M166 176Q166 196 178 192", "#8fb8e8", 13)) + circ(153, 176, 3, "#ffb3c4", false), { tail: line("M142 185Q133 186 133 195", INK, 4), foot: "#dcebfb" }),
    p_robot: shadow() + circ(158, 206, 4, INK) + circ(174, 206, 4, INK) + part("bot", part("bulb", line("M166 158L166 149", INK, 4) + circ(166, 146, 4.5, "#ff5d73")) + part("arm-l", line("M150 188L141 197", INK, 6)) + part("arm-r", line("M182 188L191 197", INK, 6)) + `<rect x="152" y="182" width="28" height="22" rx="6" fill="#aeb6cf" ${L}/><rect x="145" y="157" width="42" height="27" rx="9" fill="#d5dbea" ${L}/>` + box(150, 162, 32, 17, "#38405f", 6) + part("blink", circ(159, 169, 3, "#7be0c3", false) + circ(173, 169, 3, "#7be0c3", false)) + line("M163 174Q166 177 169 174", "#7be0c3", 2) + circ(166, 193, 4, "#ffd43b")),
    p_phoenix: shadow(162, 13) + part("fly", part("flame", path("M157 200Q148 206 153 213Q159 209 164 213Q170 209 175 213Q180 206 172 200Z", "#ffb03a") + line("M164 202L164 207", "#ffe27a", 4)) + part("wing-a", path("M155 184Q142 180 134 164Q129 176 134 183Q132 190 139 194Q147 198 155 195Z", "#ff9a3c")) + part("wing-b", path("M177 184Q188 180 195 164Q199 176 195 183Q196 190 190 194Q184 198 177 195Z", "#ff9a3c")) + oval(165, 192, 16, 13, "#ff7a4c") + path("M157 160C151 148 159 144 159 140C165 146 165 150 167 152C167 146 173 144 175 141C179 150 175 156 175 162Z", "#ffd43b") + circ(165, 172, 17, "#ff7a4c") + oval(165, 197, 9, 7, "#ffd95a", false) + eyes(165, 170, 7) + path("M160 175L170 175L165 182Z", "#ffd43b", 'stroke-width="2"') + circ(154, 177, 3, "#ffc0a8", false) + circ(176, 177, 3, "#ffc0a8", false))
  };

  // ---------- ฉากหลัง ----------
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="0" cy="0" r="12"/><circle cx="15" cy="-6" r="15"/><circle cx="32" cy="0" r="12"/><rect x="0" y="0" width="32" height="12"/></g>`;
  const hill = (c, y) => `<path d="M0 ${y}Q50 ${y - 20} 100 ${y - 4}T200 ${y - 8}V220H0Z" fill="${c}"/>`;
  const BG = {
    b_sky: box(0, 0, 200, 220, "#9fdcff") + cloud(14, 66) + cloud(146, 88, 0.8) + hill("#a8e6a1", 178) + hill("#7fd48a", 196),
    b_class: box(0, 0, 200, 220, "#ffeccc") + box(20, 24, 160, 92, "#b9814f", 6) + box(27, 31, 146, 78, "#3f7a63", 3) + line("M38 48L70 48", "#cfe8dc", 3) + line("M38 60L58 60", "#cfe8dc", 3) + line("M146 88L162 88", "#cfe8dc", 3) + box(0, 180, 200, 40, "#d9a871") + line("M0 180L200 180", "#b9814f", 4),
    b_sakura: box(0, 0, 200, 220, "#ffe3ec") + line("M200 90Q160 66 128 30", "#8a5a44", 9) + [[190, 40, 26], [160, 26, 24], [128, 22, 20], [176, 66, 20], [10, 20, 26], [36, 10, 20]].map(([x, y, r]) => circ(x, y, r, "#ffb6cb", false)).join("") + [[30, 90], [60, 60], [172, 120], [18, 140], [150, 100]].map(([x, y]) => oval(x, y, 5, 3, "#ff8fae", false)).join("") + hill("#c9ecb4", 188),
    b_city: box(0, 0, 200, 220, "#2f2a5c") + circ(166, 58, 15, "#ffe9a8", false) + [[6, 92, 34], [44, 64, 30], [78, 104, 36], [118, 74, 32], [154, 98, 40]].map(([x, y, w], n) => box(x, y, w, 130, n % 2 ? "#4b4590" : "#3c3778") + [0, 1, 2, 3].map((i) => box(x + 6, y + 10 + i * 18, 7, 9, i % 2 ? "#ffd95a" : "#ff8fae") + box(x + w - 13, y + 10 + i * 18, 7, 9, i % 2 ? "#5cc8f2" : "#ffd95a")).join("")).join("") + box(0, 190, 200, 30, "#241f47"),
    b_palace: box(0, 0, 200, 220, "#bfe6f7") + path("M8 82Q50 72 100 36Q150 72 192 82L180 92L20 92Z", "#3f7a8c") + box(30, 92, 140, 82, "#e8674f") + [40, 72, 118, 150].map((x) => box(x, 92, 9, 82, "#a83b33")).join("") + box(26, 88, 148, 9, "#4fae88") + box(12, 172, 176, 12, "#e6ddd0") + box(0, 184, 200, 36, "#d2c6b4"),
    b_space: box(0, 0, 200, 220, "#221a4d") + [[24, 30, 6], [60, 16, 4], [180, 90, 6], [16, 110, 4], [150, 16, 5], [186, 140, 4], [30, 160, 5]].map(([x, y, s]) => star(x, y, s, "#fff3b0")).join("") + circ(164, 66, 17, "#ff9bb0", false) + line("M138 74Q164 82 191 57", "#ffd95a", 5) + `<path d="M0 196Q100 168 200 196V220H0Z" fill="#8d7fd6"/>` + oval(50, 202, 14, 4, "#6f61bd", false) + oval(150, 204, 18, 4, "#6f61bd", false)
  };

  const FACES = {
    happy: oval(80, 100, 7, 10, INK, false) + oval(120, 100, 7, 10, INK, false) + circ(83, 95, 3, "#fff", false) + circ(123, 95, 3, "#fff", false) + line("M94 114Q100 120 106 114"),
    joy: line("M72 102Q80 92 88 102", INK, 4) + line("M112 102Q120 92 128 102", INK, 4) + path("M91 111Q100 128 109 111Z", "#ff5d73"),
    silly: line("M72 100L88 92M72 92L88 100", INK, 4) + oval(120, 98, 9, 11, "#fff") + circ(122, 100, 4, INK, false) + path("M90 110Q100 120 112 109Z", INK) + path("M98 115Q98 129 105 129Q112 128 109 113Z", "#ff7a96", 'stroke-width="2"'),
    sad: oval(80, 101, 6, 8, INK, false) + oval(120, 101, 6, 8, INK, false) + line("M70 88L86 91") + line("M130 88L114 91") + line("M94 119Q100 113 106 119") + path("M132 106Q138 116 132 118Q126 116 132 106Z", "#8fd3ff", 'stroke-width="2"')
  };

  const known = (map, id, fallback) => (Object.prototype.hasOwnProperty.call(map, id) ? map[id] : map[fallback]);
  function parts(outfit, face) {
    const o = { ...START_OUTFIT, ...(outfit || {}) };
    const hair = known(HAIR, o.hair, "h_short"), pet = known(PET, o.pet, "") === undefined ? "p_none" : o.pet;
    return oval(100, 206, 42, 7, "#4a356030", false) + hair[0] + known(CLOTH, o.cloth, "c_tee") +
      circ(50, 100, 9, SKIN) + circ(150, 100, 9, SKIN) + oval(100, 90, 52, 46, SKIN) +
      oval(67, 113, 8, 5, "#ffb0b0", false) + oval(133, 113, 8, 5, "#ffb0b0", false) +
      (FACES[face] || FACES.happy) + hair[1] + (COVER.includes(o.hat) ? "" : hair[2] || "") + known(HAT, o.hat, "t_none") + `<g class="pet ${pet}">${PET[pet]}</g>`;
  }
  // mode: full = มีฉากหลัง, body = ตัวละครอย่างเดียว, head = เฉพาะหัวสำหรับกระดานอันดับ
  function avatar(outfit, mode = "full", face = "happy") {
    const o = { ...START_OUTFIT, ...(outfit || {}) };
    const bg = known(BG, o.bg, "b_sky");
    const body = `<svg viewBox="0 -6 200 222" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${parts(o, face)}</svg>`;
    if (mode === "body") return body;
    if (mode === "head") return `<svg viewBox="28 -6 144 144" aria-hidden="true"><g transform="translate(0 -8)">${bg}</g>${parts({ ...o, pet: "p_none" }, face)}</svg>`;
    // ฉากขยายเต็มกรอบ ส่วนตัวละครต้องเห็นครบทั้งตัวเสมอ
    return `<div class="layers"><svg viewBox="0 20 200 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${bg}</svg>${body}</div>`;
  }

  // ---------- บอสข้อสอบประจำรอบ ----------
  function monster(slot, hurt) {
    const c = { m: "#ffd95a", n: "#ff9a6b", e: "#a08be8" }[slot] || "#7ee8a2";
    const eye = hurt
      ? line("M62 84L76 94M76 84L62 94M104 84L118 94M118 84L104 94", INK, 4)
      : circ(69, 90, 11, "#fff") + circ(111, 90, 11, "#fff") + circ(71, 92, 5, INK, false) + circ(109, 92, 5, INK, false) + line("M54 74L80 81", INK, 5) + line("M126 74L100 81", INK, 5);
    return `<svg viewBox="0 0 180 180" aria-hidden="true">${oval(90, 168, 52, 8, "#4a356030", false)}
      ${path("M36 40L20 14L58 26Z", c) + path("M144 40L160 14L122 26Z", c)}
      ${line("M34 104L14 88", INK, 8) + line("M146 104L166 88", INK, 8)}
      ${path("M34 26H146V150L132 162L118 150L104 162L90 150L76 162L62 150L48 162L34 150Z", c)}
      ${box(48, 38, 84, 26, "#fffbf0", 6)}<text x="90" y="58" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">ข้อสอบ</text>
      ${eye}${path(hurt ? "M76 122Q90 108 104 122Q90 130 76 122Z" : "M68 116Q90 138 112 116Z", "#e5484d")}${hurt ? "" : path("M78 119L84 128L89 121Z", "#fff", 'stroke-width="1"')}${xmas ? `<g transform="translate(27 -6) scale(.63)">${santaHat}</g>` : ""}</svg>`;
  }

  // ภาพตัวอย่างของแต่ละชิ้นในร้าน
  function thumb(item) {
    const S = (view, body) => `<svg viewBox="${view}" aria-hidden="true">${body}</svg>`;
    if (item.slot === "bg") return S("0 0 200 220", BG[item.id]);
    if (item.id.endsWith("_none")) return S("0 0 60 60", `<circle cx="30" cy="30" r="17" fill="none" stroke="#c9bfd6" stroke-width="5"/><path d="M18 42L42 18" stroke="#c9bfd6" stroke-width="5"/>`);
    if (item.slot === "hair") return S("14 -6 172 196", HAIR[item.id][0] + oval(100, 90, 52, 46, SKIN) + HAIR[item.id][1] + (HAIR[item.id][2] || ""));
    if (item.slot === "cloth") return S("44 122 112 92", CLOTH[item.id]);
    if (item.slot === "hat") return S(item.id === "t_astro" ? "8 -6 184 168" : "22 -8 156 90", HAT[item.id]);
    return S("126 138 76 76", PET[item.id]);
  }

  Object.assign(KP, { xmas, rarity, ODDS: { N: 55, R: 30, SR: 10, SSR: 5 }, ITEMS, START_OUTFIT, avatar, monster, thumb, item: (id) => ITEMS.find((i) => i.id === id) });
})();
