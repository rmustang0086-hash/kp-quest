// ตัวสร้างโจทย์: รหัสรอบเดียวกันได้โจทย์ชุดเดียวกันทุกเครื่อง
(function () {
  const KP = window.KP;

  // ---------- ตัวสุ่มแบบกำหนดต้นทางได้ ----------
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function makeRng(seed) {
    let a = hash(seed);
    const next = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const pick = (arr) => arr[int(0, arr.length - 1)];
    const shuffle = (arr) => {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    };
    return { next, int, pick, shuffle };
  }

  // ---------- รอบแข่ง ----------
  // 07:00 เวลาไทย = 00:00 UTC จึงใช้วันที่ UTC เป็นวันแข่งได้ตรงๆ
  const SLOTS = [
    { key: "m", name: "รอบเช้า", time: "07:00", from: 0, to: 5 },
    { key: "n", name: "รอบกลางวัน", time: "12:00", from: 5, to: 11 },
    { key: "e", name: "รอบเย็น", time: "18:00", from: 11, to: 24 }
  ];
  const HOUR = 3600000;
  function roundAt(ms) {
    const d = new Date(ms);
    const day = d.toISOString().slice(0, 10);
    const i = SLOTS.findIndex((s) => d.getUTCHours() < s.to);
    const dayStart = Date.parse(day + "T00:00:00Z");
    return {
      id: day + "-" + SLOTS[i].key, day, slot: SLOTS[i], slotIndex: i,
      number: Math.floor(dayStart / (24 * HOUR)) * 3 + i,
      endsAt: dayStart + SLOTS[i].to * HOUR
    };
  }
  function roundFromId(id) {
    const slot = SLOTS.find((s) => s.key === id.slice(-1));
    return roundAt(Date.parse(id.slice(0, 10) + "T00:00:00Z") + slot.from * HOUR);
  }

  // ---------- ช่วยสร้างตัวเลือก ----------
  const fmt = (n) => (typeof n === "number" ? n.toLocaleString("en-US") : String(n));
  function numeric(r, correct, wrongs, unit) {
    const values = [correct];
    for (const w of r.shuffle(wrongs)) {
      if (values.length < 4 && Number.isInteger(w) && w > 0 && !values.includes(w)) values.push(w);
    }
    const step = Math.max(1, Math.round(Math.abs(correct) * 0.08));
    for (let k = 1; values.length < 4; k++) {
      const w = correct + (r.next() < 0.5 ? -1 : 1) * k * step;
      if (w > 0 && !values.includes(w)) values.push(w);
    }
    return textual(r, values.map((v) => fmt(v) + (unit ? " " + unit : "")));
  }
  function textual(r, list) {
    const choices = r.shuffle(list);
    return { choices, answer: choices.indexOf(list[0]) };
  }

  // ---------- อนุกรม ----------
  const series = [
    (r) => {
      const a = r.int(2, 20), d = r.int(2, 6), dd = r.int(1, 5), t = [a];
      for (let i = 0; i < 6; i++) t.push(t[i] + d + dd * i);
      const last = d + dd * 5;
      return [t, [t[5] + last - dd, t[6] + dd, t[6] + 1], `ผลต่างเพิ่มขึ้นทีละ ${dd} ผลต่างถัดไปคือ ${last} จึงได้ ${t[5]} + ${last} = ${t[6]}`];
    },
    (r) => {
      const t = [r.int(1, 5), r.int(1, 6), r.int(2, 8)];
      for (let i = 3; i < 8; i++) t.push(t[i - 1] + t[i - 2] + t[i - 3]);
      return [t, [t[6] + t[5], t[6] * 2, t[7] + t[0]], `แต่ละจำนวนเกิดจากผลบวกของ 3 จำนวนก่อนหน้า: ${t[4]} + ${t[5]} + ${t[6]} = ${t[7]}`];
    },
    (r) => {
      const a = r.int(2, 9), t = [a, a + r.int(1, 7)];
      for (let i = 2; i < 7; i++) t.push(t[i - 1] + t[i - 2]);
      return [t, [t[5] * 2, t[6] + t[0], t[5] + t[3]], `แต่ละจำนวนเกิดจากผลบวกของ 2 จำนวนก่อนหน้า: ${t[4]} + ${t[5]} = ${t[6]}`];
    },
    (r) => {
      const k = r.int(2, 3), c = r.int(1, 5), t = [r.int(1, 6)];
      for (let i = 0; i < 5; i++) t.push(t[i] * k + c);
      return [t, [t[4] * k, t[4] * k - c, t[4] + t[3]], `คูณ ${k} แล้วบวก ${c}: ${t[4]} × ${k} + ${c} = ${t[5]}`];
    },
    (r) => {
      const a = r.int(3, 20), p = r.int(2, 6), b = r.int(30, 60), q = r.int(2, 6), t = [];
      for (let i = 0; i < 4; i++) t.push(a + p * i, b - q * i);
      return [t, [t[6] + p, t[7] - q, t[5] + q], `มี 2 อนุกรมสลับกัน ชุดแรกเพิ่มทีละ ${p} ชุดที่สองลดทีละ ${q}: ${t[5]} - ${q} = ${t[7]}`];
    },
    (r) => {
      const s = r.int(1, 5), c = r.int(1, 9), t = [];
      for (let i = 0; i < 6; i++) t.push((s + i) ** 2 + c);
      return [t, [(s + 5) ** 2, t[5] + 2, t[4] + (t[4] - t[3])], `เป็นเลขยกกำลังสองบวก ${c}: ${s + 5}² + ${c} = ${t[5]}`];
    },
    (r) => {
      const t = [];
      for (let i = 0; i < 4; i++) { const a = r.int(4, 12), b = r.int(5, 13); t.push(a, b, a * b); }
      return [t, [t[9] + t[10], t[11] + t[9], t[11] - t[10]], `จัดกลุ่มละ 3 จำนวน ตัวที่สามคือผลคูณ: ${t[9]} × ${t[10]} = ${t[11]}`];
    },
    (r) => {
      const d = r.int(1, 5), t = [r.int(2, 15)];
      for (let i = 0; i < 6; i++) t.push(t[i] + d * 2 ** i);
      return [t, [t[5] + d * 16, t[5] * 2, t[6] + d], `ผลต่างเพิ่มเป็น 2 เท่าทุกครั้ง: ${t[5]} + ${d * 32} = ${t[6]}`];
    },
    (r) => {
      const t = [r.int(1, 5)];
      for (let i = 0; i < 5; i++) t.push(t[i] * (i + 2));
      return [t, [t[4] * 5, t[4] * 7, t[4] * 4], `คูณด้วย 2, 3, 4, 5, 6 ตามลำดับ: ${t[4]} × 6 = ${t[5]}`];
    },
    (r) => {
      const s = r.int(1, 3), c = r.int(1, 6), t = [];
      for (let i = 0; i < 5; i++) t.push((s + i) ** 3 + c);
      return [t, [(s + 4) ** 3, (s + 4) ** 2 + c, t[4] + 2], `เป็นเลขยกกำลังสามบวก ${c}: ${s + 4}³ + ${c} = ${t[4]}`];
    }
  ];
  function seriesQ(r) {
    const [t, wrongs, explain] = r.pick(series)(r);
    const correct = t[t.length - 1];
    return {
      topic: "อนุกรม", q: "จำนวนถัดไปคือข้อใด",
      seq: t.slice(0, -1).map(fmt), ...numeric(r, correct, wrongs), explain
    };
  }

  const operators = [
    ["(ก + ข)²", (a, b) => (a + b) ** 2, (a, b) => [a * a + b * b, (a + b + 1) ** 2, (a + b - 1) ** 2]],
    ["(ก × ข) + ก + ข", (a, b) => a * b + a + b, (a, b) => [a * b, a * b + a, a * b + b]],
    ["ก² + ข", (a, b) => a * a + b, (a, b) => [a + b * b, a * a, a * b + b]],
    ["(ก × ข) + 2", (a, b) => a * b + 2, (a, b) => [a * b, a * b + 4, a * b - 2]],
    ["2 × ก + 3 × ข", (a, b) => 2 * a + 3 * b, (a, b) => [3 * a + 2 * b, 2 * (a + b), 3 * (a + b)]]
  ];
  function operatorQ(r) {
    const [rule, f, wrong] = r.pick(operators);
    const lines = [], used = [];
    while (lines.length < 4) {
      const a = r.int(2, 11), b = r.int(2, 11);
      if (a === b || used.some((u) => u[0] === a && u[1] === b)) continue;
      used.push([a, b]);
      lines.push(lines.length < 3 ? `${a} ★ ${b} = ${f(a, b)}` : `แล้ว ${a} ★ ${b} มีค่าเท่าใด`);
    }
    const [a, b] = used[3];
    return {
      topic: "ตัวดำเนินการ", q: "กำหนดให้\n" + lines.join("\n"),
      ...numeric(r, f(a, b), wrong(a, b)), explain: `กฎคือ ก ★ ข = ${rule} ดังนั้น ${a} ★ ${b} = ${fmt(f(a, b))}`
    };
  }

  // ---------- โจทย์เลข ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const word = [
    (r) => {
      const c = r.int(8, 30), w = r.int(5, 25), h = c + w, l = 2 * c + 4 * w;
      return [`ฟาร์มแห่งหนึ่งมีเป็ดกับแพะ นับหัวรวมได้ ${h} หัว นับขารวมได้ ${l} ขา มีเป็ดกี่ตัว`, c, [w, c + 2, h - c + 1], "ตัว",
        `ถ้าเป็นแพะทั้งหมดจะมี ${h * 4} ขา เกินมา ${h * 4 - l} ขา เป็ดขาน้อยกว่าแพะตัวละ 2 ขา จึงมีเป็ด ${h * 4 - l} ÷ 2 = ${c} ตัว`];
    },
    (r) => {
      const [a, b, v] = r.pick([[60, 40, 48], [30, 60, 40], [40, 120, 60], [20, 30, 24], [45, 90, 60], [60, 90, 72], [36, 45, 40], [50, 75, 60]]);
      return [`ขับรถไปทำงานด้วยความเร็ว ${a} กม./ชม. ขากลับใช้เส้นทางเดิมด้วยความเร็ว ${b} กม./ชม. ความเร็วเฉลี่ยทั้งไปและกลับเป็นเท่าใด`, v, [(a + b) / 2, v + 4, v - 4], "กม./ชม.",
        `ระยะทางไปกลับเท่ากัน ใช้ 2ab ÷ (a + b) = 2 × ${a} × ${b} ÷ ${a + b} = ${v}`];
    },
    (r) => {
      const n = r.int(3, 9), k = r.int(2, 5), days = r.int(3, 9), m = n * k, d0 = days;
      return [`คน ${m} คน ทำงานเสร็จใน ${d0} วัน ถ้ามีคนเพียง ${n} คน จะทำงานเดียวกันเสร็จในกี่วัน`, d0 * k, [d0 + k, d0 * (k + 1), d0 * k - 2], "วัน",
        `งานทั้งหมด = ${m} × ${d0} = ${m * d0} แรง หารด้วย ${n} คน ได้ ${d0 * k} วัน`];
    },
    (r) => {
      const p = r.int(4, 40) * 100, d = r.pick([10, 15, 20, 25, 30, 40]), s = (p * (100 - d)) / 100;
      return [`สินค้าราคา ${fmt(p)} บาท ลดราคา ${d}% ต้องจ่ายกี่บาท`, s, [(p * d) / 100, p - d, s + 50], "บาท",
        `ลด ${fmt((p * d) / 100)} บาท เหลือ ${fmt(p)} - ${fmt((p * d) / 100)} = ${fmt(s)} บาท`];
    },
    (r) => {
      const c = r.int(2, 30) * 100, g = r.pick([10, 15, 20, 25, 30]), s = (c * (100 + g)) / 100;
      return [`ขายสินค้าราคา ${fmt(s)} บาท ได้กำไร ${g}% ของต้นทุน ต้นทุนเป็นเท่าใด`, c, [Math.round((s * (100 - g)) / 100), c + 100, c - 50], "บาท",
        `ราคาขายคิดเป็น ${100 + g}% ของต้นทุน ต้นทุน = ${fmt(s)} × 100 ÷ ${100 + g} = ${fmt(c)} บาท`];
    },
    (r) => {
      const s = r.int(8, 18), k = r.int(3, 4), sum = s * (k + 1);
      return [`แม่อายุเป็น ${k} เท่าของลูก ทั้งสองคนอายุรวมกัน ${sum} ปี ลูกอายุกี่ปี`, s, [s + 2, s * k, s - 2], "ปี",
        `ลูก 1 ส่วน แม่ ${k} ส่วน รวม ${k + 1} ส่วน ลูกอายุ ${sum} ÷ ${k + 1} = ${s} ปี`];
    },
    (r) => {
      const mid = r.int(15, 90);
      return [`จำนวนเต็ม 5 จำนวนเรียงกัน รวมกันได้ ${mid * 5} จำนวนที่มากที่สุดคือเท่าใด`, mid + 2, [mid, mid + 1, mid + 4], "",
        `จำนวนตรงกลาง = ${mid * 5} ÷ 5 = ${mid} จำนวนมากที่สุดคือ ${mid} + 2 = ${mid + 2}`];
    },
    (r) => {
      const p = r.int(2, 30) * 1000, i = r.int(2, 6), t = r.int(2, 5), v = (p * i * t) / 100;
      return [`ฝากเงิน ${fmt(p)} บาท ดอกเบี้ยแบบคงต้น ${i}% ต่อปี ครบ ${t} ปีได้ดอกเบี้ยกี่บาท`, v, [(p * i) / 100, v + p / 100, p + v], "บาท",
        `${fmt(p)} × ${i}% × ${t} = ${fmt(v)} บาท`];
    },
    (r) => {
      const [a, b] = r.pick([[6, 8], [8, 12], [10, 15], [12, 18], [9, 12], [15, 20], [10, 12], [14, 21], [16, 24]]), v = lcm(a, b);
      return [`ไฟสองดวงกะพริบทุก ${a} วินาที และทุก ${b} วินาที ถ้ากะพริบพร้อมกันแล้ว อีกกี่วินาทีจะกะพริบพร้อมกันอีกครั้ง`, v, [a * b, a + b, v * 3], "วินาที",
        `หา ค.ร.น. ของ ${a} และ ${b} ได้ ${v}`];
    },
    (r) => {
      const [a, b, c] = r.pick([[2, 3, 5], [1, 2, 3], [3, 4, 5], [2, 5, 7], [1, 3, 4]]), u = r.int(5, 40) * 10;
      return [`แบ่งเงิน ${fmt(u * (a + b + c))} บาท ให้คนสามคนตามอัตราส่วน ${a} : ${b} : ${c} คนที่ได้มากที่สุดได้กี่บาท`, u * c, [u * b, u * (c + 1), u * a], "บาท",
        `รวม ${a + b + c} ส่วน ส่วนละ ${fmt(u)} บาท คนที่ได้มากที่สุดได้ ${c} × ${fmt(u)} = ${fmt(u * c)} บาท`];
    },
    (r) => {
      const v1 = r.int(4, 8) * 10, v2 = r.int(4, 8) * 10 + 10, t = r.int(2, 5);
      return [`รถสองคันอยู่ห่างกัน ${fmt((v1 + v2) * t)} กม. วิ่งเข้าหากันด้วยความเร็ว ${v1} และ ${v2} กม./ชม. จะพบกันในกี่ชั่วโมง`, t, [t + 1, t + 2, t * 2 + 1], "ชั่วโมง",
        `ความเร็วรวม ${v1 + v2} กม./ชม. ใช้เวลา ${fmt((v1 + v2) * t)} ÷ ${v1 + v2} = ${t} ชั่วโมง`];
    },
    (r) => {
      const [a, b, t] = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 30, 5], [10, 40, 8]]);
      return [`ก๊อกแรกเติมน้ำเต็มถังใน ${a} ชั่วโมง ก๊อกที่สองใช้ ${b} ชั่วโมง ถ้าเปิดพร้อมกันจะเต็มในกี่ชั่วโมง`, t, [Math.round((a + b) / 2), b - a, t + 1], "ชั่วโมง",
        `ใช้ (${a} × ${b}) ÷ (${a} + ${b}) = ${t} ชั่วโมง`];
    },
    (r) => {
      const small = r.int(20, 150), diff = r.int(4, 40) * 2, big = small + diff;
      return [`เลขสองจำนวนรวมกันได้ ${big + small} ต่างกัน ${diff} จำนวนที่มากกว่าคือเท่าใด`, big, [small, big + diff, big - 2], "",
        `(ผลบวก + ผลต่าง) ÷ 2 = (${big + small} + ${diff}) ÷ 2 = ${big}`];
    },
    (r) => {
      const gap = r.int(3, 8), n = r.int(12, 40);
      return [`ปลูกต้นไม้ริมถนนด้านเดียวยาว ${gap * n} เมตร ห่างกันต้นละ ${gap} เมตร และปลูกที่หัวและท้ายถนนด้วย ต้องใช้กี่ต้น`, n + 1, [n, n - 1, n + 2], "ต้น",
        `มี ${gap * n} ÷ ${gap} = ${n} ช่วง จำนวนต้นมากกว่าช่วงอยู่ 1 จึงใช้ ${n + 1} ต้น`];
    },
    (r) => {
      const n = r.int(4, 9), avg = r.int(40, 70), up = r.int(1, 4), x = avg + up * (n + 1);
      return [`นักเรียน ${n} คนมีคะแนนเฉลี่ย ${avg} เมื่อรวมอีก 1 คน ค่าเฉลี่ยเป็น ${avg + up} คนที่เพิ่มมาได้กี่คะแนน`, x, [avg + up, avg + up * n, x + up], "คะแนน",
        `คะแนนรวมใหม่ ${(avg + up) * (n + 1)} ลบคะแนนรวมเดิม ${avg * n} ได้ ${x}`];
    }
  ];
  function wordQ(r) {
    const [q, correct, wrongs, unit, explain] = r.pick(word)(r);
    return { topic: "โจทย์เลข", q, ...numeric(r, correct, wrongs, unit), explain };
  }

  // ---------- เปรียบเทียบสดมภ์ และตาราง ----------
  const COL = ["ก มากกว่า ข", "ข มากกว่า ก", "ก เท่ากับ ข", "ข้อมูลไม่พอที่จะสรุป"];
  const bySize = (a, b) => (a > b ? 0 : a < b ? 1 : 2);
  const compare = [
    (r) => {
      const p = r.int(2, 9) * 10, n = r.int(2, 9) * 10;
      return [`${p}% ของ ${n}`, `${n}% ของ ${p}`, "", 2, `ทั้งสองข้างเท่ากับ ${p} × ${n} ÷ 100 = ${(p * n) / 100}`];
    },
    (r) => {
      const p = r.int(2, 9) * 10, a = r.int(2, 9) * 100, q = r.int(2, 9) * 10, b = r.int(2, 9) * 100, x = (p * a) / 100, y = (q * b) / 100;
      return [`${p}% ของ ${a}`, `${q}% ของ ${b}`, "", bySize(x, y), `ก = ${x} และ ข = ${y}`];
    },
    (r) => {
      const n = r.int(4, 12), k = n - r.int(1, 3);
      return ["x", String(k), `x² = ${n * n}`, 3, `x เป็นได้ทั้ง ${n} และ -${n} จึงสรุปไม่ได้`];
    },
    (r) => {
      const b = r.int(3, 9), a = b + r.int(2, 6);
      return [`${a}² - ${b}²`, `(${a} - ${b})²`, "", 0, `ก = ${a * a - b * b} และ ข = ${(a - b) ** 2}`];
    },
    (r) => {
      const k = r.int(2, 9);
      return [`${k + 1}x`, `${k}x + y`, "x > y", 0, `ตัด ${k}x ออกทั้งสองข้าง เหลือเปรียบเทียบ x กับ y ซึ่งโจทย์ให้ x > y`];
    },
    (r) => {
      const k = r.int(2, 9);
      return ["xy", "0", `x > ${k}`, 3, "ไม่ทราบว่า y เป็นบวก ลบ หรือศูนย์ จึงสรุปไม่ได้"];
    },
    (r) => {
      const a = r.int(2, 9), n = r.int(2, 4);
      return [`${a}${"²³⁴"[n - 2]} × ${a}`, `${a}${"³⁴⁵"[n - 2]}`, "", 2, `เลขฐานเดียวกันคูณกัน ให้บวกเลขชี้กำลัง ${n} + 1 = ${n + 1}`];
    },
    (r) => {
      const s = r.int(3, 12), w = s - r.int(1, 2), l = s + (s - w);
      return [`พื้นที่สี่เหลี่ยมจัตุรัสด้านละ ${s}`, `พื้นที่สี่เหลี่ยมผืนผ้า ${w} × ${l}`, "", 0, `ก = ${s * s} และ ข = ${w * l}`];
    }
  ];
  function compareQ(r) {
    const [a, b, given, answer, explain] = r.pick(compare)(r);
    return {
      topic: "เปรียบเทียบ", q: "เปรียบเทียบ ก กับ ข ข้อใดถูกต้อง" + (given ? `\nกำหนดให้ ${given}` : ""),
      table: { head: ["ก", "ข"], rows: [[a, b]] }, choices: COL.slice(), answer, explain
    };
  }
  function tableQ(r) {
    const years = [2566, 2567, 2568, 2569];
    const names = r.shuffle(["กองคลัง", "กองช่าง", "กองการศึกษา", "สำนักปลัด"]).slice(0, 3);
    const data = years.map(() => names.map(() => r.int(4, 25) * 20));
    const table = { head: ["ปี", ...names], rows: years.map((y, i) => [String(y), ...data[i].map(fmt)]) };
    const c = r.int(0, 2), col = data.map((row) => row[c]);
    if (r.next() < 0.5) {
      const sum = col.reduce((x, y) => x + y, 0);
      return {
        topic: "ตารางข้อมูล", q: `ตารางแสดงงบประมาณ (พันบาท) งบเฉลี่ยต่อปีของ${names[c]}เป็นเท่าใด`, table,
        ...numeric(r, sum / 4, [sum / 4 + 20, sum / 4 - 15, sum / 4 + 35], "พันบาท"), explain: `(${col.join(" + ")}) ÷ 4 = ${sum / 4}`
      };
    }
    const totals = data.map((row) => row.reduce((x, y) => x + y, 0)), max = Math.max(...totals);
    if (totals.filter((t) => t === max).length > 1) return tableQ(r);
    return {
      topic: "ตารางข้อมูล", q: "ตารางแสดงงบประมาณ (พันบาท) ปีใดมีงบรวมทุกหน่วยงานมากที่สุด", table,
      choices: years.map(String), answer: totals.indexOf(max),
      explain: years.map((y, i) => `${y}: ${fmt(totals[i])}`).join(", ")
    };
  }

  // ---------- เงื่อนไขและข้อสรุป: ตรวจจากทุกลำดับที่เป็นไปได้ ----------
  function perms(a) {
    if (a.length < 2) return [a];
    return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
  }
  const THEMES = [
    { intro: "เปรียบเทียบความสูงของคน 5 คน", cmp: "สูงกว่า", first: "สูงที่สุด", last: "เตี้ยที่สุด", order: "สูงไปเตี้ย" },
    { intro: "เปรียบเทียบคะแนนสอบของคน 5 คน", cmp: "ได้คะแนนมากกว่า", first: "ได้คะแนนมากที่สุด", last: "ได้คะแนนน้อยที่สุด", order: "มากไปน้อย" },
    { intro: "คน 5 คนมาถึงที่ทำงานไม่พร้อมกัน", cmp: "มาถึงก่อน", first: "มาถึงคนแรก", last: "มาถึงคนสุดท้าย", order: "มาก่อนไปมาหลัง" }
  ];
  const STATE = { t: "เป็นจริง", f: "ไม่เป็นจริง", u: "ไม่แน่ชัด" };
  const LOGIC_CHOICES = ["ข้อสรุปทั้งสองเป็นจริง", "ข้อสรุปทั้งสองไม่เป็นจริง", "ข้อสรุปทั้งสองไม่แน่ชัด", "ข้อสรุปทั้งสองให้ผลต่างกัน"];
  function logicQ(r) {
    const th = r.pick(THEMES);
    const names = r.shuffle(["เอก", "บี", "แนน", "ต้น", "ฟ้า", "โอม", "มิว", "พีท"]).slice(0, 5);
    const all = perms(names);
    const target = r.int(0, 3);
    for (;;) {
      const truth = r.shuffle(names);
      const pairs = [];
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) pairs.push([truth[i], truth[j]]);
      const given = r.shuffle(pairs).slice(0, 4);
      const worlds = all.filter((w) => given.every(([a, b]) => w.indexOf(a) < w.indexOf(b)));
      const pool = [];
      for (const a of names) {
        pool.push({ text: `${a}${th.first}`, test: (w) => w[0] === a });
        pool.push({ text: `${a}${th.last}`, test: (w) => w[4] === a });
        for (const b of names) {
          if (a !== b && !given.some(([x, y]) => x === a && y === b)) {
            pool.push({ text: `${a}${th.cmp}${b}`, test: (w) => w.indexOf(a) < w.indexOf(b) });
          }
        }
      }
      for (const s of pool) {
        const hits = worlds.filter(s.test).length;
        s.state = hits === worlds.length ? "t" : hits === 0 ? "f" : "u";
      }
      const of = (k) => r.shuffle(pool.filter((s) => s.state === k));
      let two;
      if (target < 3) two = of("tfu"[target]).slice(0, 2);
      else two = r.shuffle(["t", "f", "u"]).slice(0, 2).map((k) => of(k)[0]);
      if (two.length < 2 || !two[0] || !two[1]) continue;
      const why = (s) => {
        const yes = worlds.find(s.test), no = worlds.find((w) => !s.test(w));
        if (s.state === "u") return `ไม่แน่ชัด เพราะลำดับ ${yes.join(" > ")} และ ${no.join(" > ")} เป็นไปได้ทั้งคู่`;
        return STATE[s.state] + " ในทุกลำดับที่เป็นไปได้";
      };
      return {
        topic: "เงื่อนไข",
        q: `${th.intro}\n${given.map(([a, b]) => `• ${a}${th.cmp}${b}`).join("\n")}\n\nข้อสรุปที่ 1: ${two[0].text}\nข้อสรุปที่ 2: ${two[1].text}`,
        choices: LOGIC_CHOICES.slice(), answer: target,
        explain: `ข้อสรุปที่ 1 ${why(two[0])}\nข้อสรุปที่ 2 ${why(two[1])}\n(เรียงจาก${th.order})`
      };
    }
  }

  // ---------- โจทย์จากคลัง: วนครบทุกข้อก่อนซ้ำ ----------
  const TOPIC = { thai: "ภาษาไทย", english: "ภาษาอังกฤษ", law: "ข้าราชการที่ดี" };
  function bankQ(subject, position, r) {
    const list = KP.bank[subject];
    const cycle = Math.floor(position / list.length);
    const order = makeRng(subject + "-cycle-" + cycle).shuffle(list.map((_, i) => i));
    const [q, options, explain] = list[order[position % list.length]];
    return { topic: TOPIC[subject], q, ...textual(r, options), explain };
  }

  // number = ลำดับรอบ ใช้เลือกตำแหน่งในคลัง, seed = รหัสรอบ
  function buildRound(seed, number) {
    const r = makeRng("kp-quest-" + seed);
    // หมุนแนวเลขตามลำดับรอบ เพื่อให้เจอครบทุกแนวภายในไม่กี่วัน
    const math = [
      () => (r.next() < 0.7 ? seriesQ(r) : operatorQ(r)),
      () => wordQ(r),
      () => (r.next() < 0.65 ? compareQ(r) : tableQ(r))
    ];
    const kind = number % 3;
    return [
      math[kind](),
      bankQ("thai", number, r),
      Math.floor(number / 3) % 2 === kind % 2 ? logicQ(r) : math[(kind + 1) % 3](),
      bankQ("english", number, r),
      bankQ("law", number, r)
    ];
  }

  Object.assign(KP, { ROUND_SIZE: 5, SLOTS, roundAt, roundFromId, buildRound, makeRng });
})();
