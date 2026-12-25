// สติกเกอร์สำหรับส่งในสวน รหัสต้องตรงกับ kp_sticker_send ใน database/setup.sql
(function () {
  const INK = "#4a3560";
  const S = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const face = (fill, body) => `<circle cx="50" cy="42" r="32" fill="${fill}" ${S}/>${body}`;
  const dot = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
  const line = (d) => `<path d="${d}" fill="none" ${S}/>`;
  const blush = '<ellipse cx="28" cy="50" rx="6" ry="4" fill="#ff9db1"/><ellipse cx="72" cy="50" rx="6" ry="4" fill="#ff9db1"/>';
  const LIST = [
    ["heart", "รักเลย", `<path d="M50 74C20 54 14 38 20 24C27 9 44 10 50 24C56 10 73 9 80 24C86 38 80 54 50 74Z" fill="#ff5d73" ${S}/><path d="M28 26Q31 18 38 19" fill="none" stroke="#ffc4cf" stroke-width="5" stroke-linecap="round"/>${dot(41, 38)}${dot(59, 38)}${line("M44 47Q50 53 56 47")}`],
    ["pretty", "ชุดสวย", `<path d="M38 12L44 18H56L62 12L74 22L65 33L63 40L80 72Q50 82 20 72L37 40L35 33L26 22Z" fill="#ff9db1" ${S}/><path d="M37 40Q50 46 63 40" fill="none" stroke="#fff" stroke-width="5"/><path d="M84 8L87 17L96 20L87 23L84 32L81 23L72 20L81 17ZM14 40L16 46L22 48L16 50L14 56L12 50L6 48L12 46Z" fill="#ffd43b" stroke="${INK}" stroke-width="2"/>`],
    ["great", "เก่งมาก", `<path d="M50 6L62 29L87 32L69 50L74 75L50 63L26 75L31 50L13 32L38 29Z" fill="#ffd43b" ${S}/>${dot(41, 42)}${dot(59, 42)}<path d="M42 50Q50 62 58 50Z" fill="#e5484d" stroke="${INK}" stroke-width="2.5"/>`],
    ["fight", "สู้ๆ", `<path d="M50 4C54 20 76 26 78 50C79 66 66 76 50 76C34 76 21 66 22 50C23 38 32 34 33 22C40 26 42 30 43 34C49 26 50 16 50 4Z" fill="#ff8a3c" ${S}/><path d="M50 40C53 48 64 52 63 62C62 70 56 73 50 73C44 73 38 70 37 62C37 54 46 50 50 40Z" fill="#ffe27a"/>${line("M35 47L44 51M65 47L56 51")}${dot(42, 56)}${dot(58, 56)}${line("M46 65H54")}`],
    ["laugh", "ฮ่าๆ", face("#ffe15c", `${line("M29 38L40 34M29 32L40 35M71 38L60 34M71 32L60 35")}<path d="M32 45H68Q66 66 50 66Q34 66 32 45Z" fill="#8a2f4a" ${S}/><path d="M40 60Q50 52 60 60Q56 65 50 65Q44 65 40 60Z" fill="#ff7a96"/><path d="M22 40Q13 48 18 54Q24 54 24 44ZM78 40Q87 48 82 54Q76 54 76 44Z" fill="#8fd3ff" stroke="${INK}" stroke-width="2"/>`)],
    ["cry", "ฮือๆ", face("#a9d8ff", `<path d="M30 40V72M70 40V72" stroke="#4aa3e8" stroke-width="9" stroke-linecap="round"/>${line("M25 38Q31 32 38 38M62 38Q69 32 75 38")}<ellipse cx="50" cy="56" rx="9" ry="7" fill="#8a2f4a" ${S}/>`)],
    ["wow", "ว้าว", face("#c9b6ff", `<circle cx="37" cy="36" r="9" fill="#fff" ${S}/><circle cx="63" cy="36" r="9" fill="#fff" ${S}/>${dot(37, 36)}${dot(63, 36)}<ellipse cx="50" cy="58" rx="7" ry="9" fill="#8a2f4a" ${S}/>`)],
    ["sleepy", "ง่วง", face("#b9ecd0", `${line("M29 40Q36 46 42 40M58 40Q64 46 71 40")}${blush}<ellipse cx="50" cy="55" rx="5" ry="4" fill="#8a2f4a" stroke="${INK}" stroke-width="2.5"/><path d="M74 6H90L76 22H92M62 2H71L63 11H72" fill="none" stroke="#5c79d6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)]
  ];
  const art = ([, name, body]) => `<svg viewBox="0 0 100 104" aria-hidden="true">${body}<text x="50" y="95" text-anchor="middle" font-family="Mitr, Leelawadee UI, Thonburi, sans-serif" font-size="21" font-weight="600" fill="${INK}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${name}</text></svg>`;
  window.KP.STICKERS = Object.fromEntries(LIST.map((s) => [s[0], { name: s[1], art: art(s) }]));
})();
