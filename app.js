(function () {
  const KP = window.KP;
  const { api, store, online } = KP;
  const app = document.getElementById("app");
  const toastBox = document.getElementById("toast");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const num = (n) => Number(n || 0).toLocaleString("en-US");
  const total = (a) => a.reduce((x, y) => x + y, 0);

  const ERRORS = {
    bad_nick: "ชื่อต้องยาว 2-16 ตัวอักษร", bad_pin: "PIN ต้องเป็นตัวเลข 4-6 หลัก",
    nick_taken: "มีคนใช้ชื่อนี้แล้ว ลองชื่ออื่น หรือกด เข้าสู่ระบบ ถ้าเป็นชื่อของคุณ",
    bad_login: "ชื่อหรือ PIN ไม่ถูกต้อง", locked: "ใส่ PIN ผิดหลายครั้ง ลองใหม่ในอีก 10 นาที",
    network: "ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง", server: "ฐานข้อมูลยังไม่พร้อม ลองใหม่อีกครั้ง",
    no_coins: "เหรียญยังไม่พอ", already_played: "รอบนี้ส่งคะแนนไปแล้ว", round_closed: "รอบนี้ปิดแล้ว รอเล่นรอบถัดไป",
    no_draw: "เล่นครบ 3 รอบก่อน ถึงจะหมุนกาชาได้",
    slow_down: "ส่งสติกเกอร์เร็วไป พักแป๊บนึง", bad_sticker: "ส่งสติกเกอร์นี้ไม่ได้",
    no_player: "กรุณาเข้าสู่ระบบอีกครั้ง", bad_answers: "เกมมีเวอร์ชันใหม่ กรุณารีเฟรชหน้าเว็บ"
  };
  const message = (r) => ERRORS[r.error] || "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง";

  let me = null;
  let screen = "loading";
  let mode = "register";
  let slotTab = "cloth";
  let trying = null;
  let period = "day";
  let board = null;
  let garden = null;
  let prize = null;
  let quiz = null;
  let result = null;
  let busy = false;
  let toastTimer;

  function toast(text) {
    toastBox.textContent = text;
    toastBox.className = "show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastBox.className = ""), 2800);
  }
  const coin = '<i class="coin" aria-hidden="true"></i>';

  // ---------- ส่วนประกอบร่วม ----------
  const topbar = () => `<header class="top">
    <div class="who"><span class="face">${KP.avatar(me.outfit, "head")}</span><b>${esc(me.nick)}</b></div>
    <div class="top-right">${KP.music.button()}<div class="money" aria-label="เหรียญ ${num(me.coins)}">${coin}<b>${num(me.coins)}</b></div></div></header>`;
  const nav = () => `<nav class="nav">${[["home", "หน้าหลัก"], ["shop", "แต่งตัว"], ["garden", "สวน"], ["board", "อันดับ"]]
    .map(([k, t]) => `<button data-go="${k}" ${screen === k ? 'aria-current="page"' : ""}>${t}</button>`).join("")}</nav>`;

  // ---------- เข้าเล่น ----------
  function viewLogin() {
    const reg = mode === "register";
    return `<main class="login">${KP.music.button()}
      <div class="scene">${KP.avatar({ hair: "h_twin", cloth: "c_hanbok", hat: "t_none", pet: "p_tiger", bg: "b_palace" }, "full", "joy")}</div>
      <h1><span>ก.พ.</span> เควสต์</h1>
      <p class="lead">แข่งทำข้อสอบภาค ก วันละ 3 รอบ เก็บคะแนนไปแต่งตัว</p>
      <form class="panel" id="login">
        <label>ชื่อในเกม<input name="nick" maxlength="16" autocomplete="username" required></label>
        ${online ? `<label>PIN 4-6 หลัก<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="${reg ? "new-password" : "current-password"}" required></label>
        <p class="hint">${reg ? "ใช้ PIN นี้เข้าเล่นจากเครื่องอื่น อย่าใช้เลขเดียวกับบัตรหรือธนาคาร" : "ใช้ชื่อและ PIN ที่ตั้งไว้ตอนสมัคร"}</p>`
        : '<p class="hint">ตอนนี้เป็นโหมดเล่นคนเดียว ข้อมูลเก็บในเครื่องนี้</p>'}
        <button class="btn pink big">${reg ? "เริ่มเล่น" : "เข้าสู่ระบบ"}</button>
        ${online ? `<button type="button" class="link" data-do="mode">${reg ? "มีชื่อในเกมแล้ว เข้าสู่ระบบ" : "ยังไม่มีชื่อ สมัครใหม่"}</button>` : ""}
      </form></main>`;
  }

  // ---------- หน้าหลัก ----------
  const runKey = () => "kp_run_" + me.nick;
  const pendingKey = () => "kp_pending_" + me.nick;
  function clock(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
  }
  function viewHome() {
    const now = KP.roundAt(Date.now());
    const done = me.played[now.id];
    const run = store.get(runKey(), null);
    const resume = run && run.round === now.id && run.correct.length > 0;
    const count = KP.SLOTS.filter((s) => me.played[now.day + "-" + s.key] !== undefined).length;
    return `${topbar()}<main class="home">
      <section class="stage">${KP.avatar(me.outfit, "full", done !== undefined ? "joy" : "happy")}</section>
      <section class="panel round">
        <div class="round-head"><h2>${now.slot.name}</h2><p>${done !== undefined ? "รอบใหม่ใน" : "ปิดรอบใน"} <b id="clock">${clock(now.endsAt - Date.now())}</b></p></div>
        ${done !== undefined
          ? `<p class="scored">ได้ <b>${num(done)}</b> คะแนน</p><button class="btn mint" data-do="practice">ฝึกต่อแบบไม่เก็บคะแนน</button>`
          : `<button class="btn pink big" data-do="play">${resume ? `เล่นต่อข้อ ${run.correct.length + 1}` : `ลุยข้อสอบ ${KP.ROUND_SIZE} ข้อ`}</button>`}
      </section>
      <section class="panel">
        <h3>ภารกิจวันนี้ <small>${count}/3 รอบ</small></h3>
        <ol class="slots">${KP.SLOTS.map((s, i) => {
          const got = me.played[now.day + "-" + s.key];
          const state = got !== undefined ? "done" : i === now.slotIndex ? "open" : i < now.slotIndex ? "missed" : "wait";
          const text = { done: num(got), open: "เล่นได้", missed: "พลาดไป", wait: "รอเปิด" }[state];
          return `<li class="${state}"><b>${s.time}</b><span>${s.name.replace("รอบ", "")}</span><em>${text}</em></li>`;
        }).join("")}</ol>
        <p class="hint">เล่นครบ 3 รอบ รับ 300 เหรียญ และหมุนกาชา 1 ครั้ง</p>
        <button class="btn ${me.draws ? "butter" : "plain"}" data-go="gacha">${me.draws ? `หมุนกาชาได้ ${me.draws} ครั้ง` : "ดูตู้กาชา"}</button>
      </section>
      <button class="link" data-do="logout">ออกจากระบบ</button>
    </main>${nav()}`;
  }

  // ---------- ทำข้อสอบ ----------
  function startRound() {
    const now = KP.roundAt(Date.now());
    if (me.played[now.id] !== undefined) return go("home");
    const saved = store.get(runKey(), null);
    const run = saved && saved.round === now.id && saved.correct.length <= KP.ROUND_SIZE ? saved : { round: now.id, correct: [], ms: [] };
    quiz = { ...run, practice: false, slot: now.slot.key, questions: KP.buildRound(now.id, now.number), picked: null, startedAt: Date.now() };
    if (run.correct.length === KP.ROUND_SIZE) return finish();
    go("quiz");
  }
  function startPractice() {
    const seed = "practice-" + Date.now() + "-" + Math.random();
    quiz = {
      round: null, correct: [], ms: [], practice: true, slot: ["m", "n", "e"][Math.floor(Math.random() * 3)],
      questions: KP.buildRound(seed, Math.floor(Math.random() * 100000)), picked: null, startedAt: Date.now()
    };
    go("quiz");
  }
  function streakNow() {
    let n = 0;
    for (let i = quiz.correct.length - 1; i >= 0 && quiz.correct[i]; i--) n++;
    return n;
  }
  function viewQuiz() {
    const answered = quiz.picked !== null;
    const i = quiz.correct.length - (answered ? 1 : 0);
    const q = quiz.questions[i];
    const right = answered && quiz.correct[i];
    const hits = quiz.correct.filter(Boolean).length;
    const points = KP.scoreOf(quiz.correct, quiz.ms);
    const streak = streakNow();
    const wide = q.choices.some((c) => c.length > 13);
    return `<main class="quiz">
      <header class="quiz-top"><button class="leave" data-do="leave" aria-label="พักแล้วกลับหน้าหลัก">‹</button>
        <div class="steps" role="img" aria-label="ข้อ ${i + 1} จาก ${KP.ROUND_SIZE}">${quiz.questions.map((_, k) => `<i class="${k < quiz.correct.length ? (quiz.correct[k] ? "ok" : "no") : k === i ? "now" : ""}"></i>`).join("")}</div>
        <b class="points">${num(total(points))}</b>${KP.music.button()}</header>
      <section class="arena ${answered ? (right ? "win" : "lose") : ""}">
        <div class="hp"><span>ลุงข้อสอบ</span><div><i style="width:${100 - (hits * 100) / KP.ROUND_SIZE}%"></i></div></div>
        <div class="hero">${KP.avatar({ ...me.outfit, pet: "p_none" }, "body", answered ? (right ? "joy" : "sad") : "happy")}</div>
        <div class="boss">${KP.monster(quiz.slot, right || hits === KP.ROUND_SIZE)}</div>
        ${right ? `<strong class="pop">+${points[i]}${streak > 1 ? `<small>คอมโบ ×${streak}</small>` : ""}</strong>` : ""}
      </section>
      <div class="speed" aria-hidden="true"><i id="speed" style="width:${answered ? 0 : 100}%"></i></div>
      <section class="panel question">
        <p class="topic">${esc(q.topic)}${quiz.practice ? " (ฝึก)" : ""}</p>
        <h2>${esc(q.q)}</h2>
        ${q.seq ? `<p class="seq">${q.seq.map((s) => `<span>${esc(s)}</span>`).join("")}<span class="ask">?</span></p>` : ""}
        ${q.table ? `<div class="scroll"><table><thead><tr>${q.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${q.table.rows.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
      </section>
      <div class="choices ${wide ? "wide" : ""}">${q.choices.map((c, k) => {
        const cls = !answered ? "" : k === q.answer ? "right" : k === quiz.picked ? "wrong" : "dim";
        const note = !answered ? "" : k === q.answer ? '<span class="sr">คำตอบที่ถูก</span>' : k === quiz.picked ? '<span class="sr">คำตอบของคุณ</span>' : "";
        return `<button class="${cls}" data-pick="${k}" ${answered ? "disabled" : ""}><b>${"กขคง"[k]}</b><span>${esc(c)}</span>${note}</button>`;
      }).join("")}</div>
      ${answered ? `<section class="panel explain" id="explain" tabindex="-1"><h3>${right ? "ถูกต้อง!" : `ยังไม่ใช่ ตอบข้อ ${"กขคง"[q.answer]}`}</h3><p>${esc(q.explain)}</p>
        <button class="btn pink big" data-do="next">${i === KP.ROUND_SIZE - 1 ? "ดูผลคะแนน" : "ข้อต่อไป"}</button></section>` : ""}
    </main>`;
  }
  function pick(k) {
    if (quiz.picked !== null) return;
    const q = quiz.questions[quiz.correct.length];
    quiz.ms.push(Date.now() - quiz.startedAt);
    quiz.correct.push(k === q.answer);
    quiz.picked = k;
    if (!quiz.practice) store.set(runKey(), { round: quiz.round, correct: quiz.correct, ms: quiz.ms });
    render(true);
    const box = document.getElementById("explain");
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function next() {
    if (quiz.correct.length === KP.ROUND_SIZE) return finish();
    quiz.picked = null;
    quiz.startedAt = Date.now();
    render();
  }

  // ---------- สรุปผล ----------
  async function finish() {
    result = {
      practice: quiz.practice, correct: quiz.correct.slice(), topics: quiz.questions.map((q) => q.topic),
      score: total(KP.scoreOf(quiz.correct, quiz.ms)), bonus: 0, state: quiz.practice ? "saved" : "sending"
    };
    if (!quiz.practice) store.set(pendingKey(), { round: quiz.round, correct: quiz.correct, ms: quiz.ms });
    go("result");
    if (!quiz.practice) {
      await sendPending();
      if (screen === "result") render();
    }
  }
  async function sendPending() {
    const p = store.get(pendingKey(), null);
    if (!p) return;
    const r = await api.submit(p.round, p.correct, p.ms);
    if (r.ok) {
      me = r;
      if (result) Object.assign(result, { score: r.score, bonus: r.bonus, state: "saved" });
    } else if (result) {
      result.state = "failed";
      result.error = message(r);
    }
    // เก็บไว้ส่งใหม่เฉพาะเมื่อปัญหาเกิดจากการเชื่อมต่อ
    if (r.ok || !["network", "server"].includes(r.error)) {
      store.del(pendingKey());
      store.del(runKey());
      if (!r.ok) {
        const fresh = await api.me();
        if (fresh.ok) me = fresh;
      }
    }
  }
  function viewResult() {
    const hits = result.correct.filter(Boolean).length;
    const passed = hits >= KP.ROUND_SIZE * 0.6;
    const title = hits === KP.ROUND_SIZE ? "เพอร์เฟกต์!" : passed ? "ผ่านเกณฑ์ 60%" : "เกือบแล้ว สู้ต่อ!";
    const waiting = store.get(pendingKey(), null);
    return `<main class="result"><section class="stage">${KP.avatar(me.outfit, "full", passed ? "joy" : "sad")}</section>
      <section class="panel"><h1>${title}</h1>
        <p class="big-score">${num(result.score)}<small>คะแนน</small></p>
        <p>ตอบถูก ${hits} จาก ${KP.ROUND_SIZE} ข้อ</p>
        ${result.practice ? '<p class="hint">รอบฝึก ไม่นับอันดับและไม่ได้เหรียญ</p>'
          : result.state === "saved" ? `<p class="gain">${coin} +${num(result.score)} เหรียญ${result.bonus ? ` และโบนัสครบ 3 รอบ +${num(result.bonus)}` : ""}</p>`
          : result.state === "sending" ? '<p class="hint">กำลังส่งคะแนน…</p>'
          : `<p class="error" role="alert">ส่งคะแนนไม่สำเร็จ: ${esc(result.error)}</p>${waiting ? '<button class="btn sky" data-do="resend">ส่งคะแนนอีกครั้ง</button>' : ""}`}
        <ul class="recap">${result.correct.map((ok, i) => `<li class="${ok ? "ok" : "no"}"><b>${i + 1}</b>${esc(result.topics[i])}<em>${ok ? "ถูก" : "ผิด"}</em></li>`).join("")}</ul>
        <button class="btn pink big" data-go="${result.practice ? "home" : "board"}">${result.practice ? "กลับหน้าหลัก" : "ดูอันดับ"}</button>
        ${!result.practice && result.state === "saved" && me.draws ? '<button class="btn butter" data-go="gacha">เล่นครบ 3 รอบแล้ว ไปหมุนกาชา</button>' : ""}
        <button class="btn mint" data-do="practice">ฝึกต่ออีกชุด</button>
      </section></main>${nav()}`;
  }

  // ---------- ห้องแต่งตัว ----------
  const SHOP = [["cloth", "ชุด"], ["hair", "ผม"], ["hat", "หมวก"], ["pet", "สัตว์เลี้ยง"], ["bg", "ฉาก"]];
  const has = (it) => it.price === 0 || me.owned.includes(it.id);
  function viewShop() {
    const look = trying ? { ...me.outfit, [trying.slot]: trying.id } : me.outfit;
    let action = '<p class="hint">แตะของเพื่อลองใส่</p>';
    if (trying) {
      action = has(trying)
        ? `<button class="btn mint" data-do="wear" ${busy ? "disabled" : ""}>ใส่${trying.price ? esc(trying.name) : "ชิ้นนี้"}</button>`
        : trying.gacha ? `<p class="need">${esc(trying.name)} ได้จากกาชาเท่านั้น</p>`
        : me.coins >= trying.price
          ? `<button class="btn pink" data-do="buy" ${busy ? "disabled" : ""}>ซื้อ${esc(trying.name)} ${coin} ${num(trying.price)}</button>`
          : `<p class="need">${esc(trying.name)} ขาดอีก ${coin} ${num(trying.price - me.coins)}</p>`;
    }
    return `${topbar()}<main class="shop"><section class="stage">${KP.avatar(look)}</section>
      <div class="action">${action}</div>
      <div class="tabs" role="group" aria-label="ประเภทของ">${SHOP.map(([k, t]) => `<button data-slot="${k}" aria-pressed="${k === slotTab}">${t}</button>`).join("")}</div>
      <section class="goods">${KP.ITEMS.filter((it) => it.slot === slotTab).map((it) => {
        const worn = me.outfit[it.slot] === it.id;
        return `<button data-item="${it.id}" class="${trying && trying.id === it.id ? "trying" : ""}">
          <span class="thumb">${KP.thumb(it)}</span><b>${esc(it.name)}</b>
          <em>${worn ? "ใส่อยู่" : has(it) ? "มีแล้ว" : it.gacha ? "กาชาเท่านั้น" : `${coin} ${num(it.price)}`}</em></button>`;
      }).join("")}</section></main>${nav()}`;
  }
  async function shopAction(kind) {
    if (busy || !trying) return;
    busy = true;
    const item = trying;
    render(true);
    let r = kind === "buy" ? await api.buy(item.id) : { ok: true };
    if (r.ok) r = await api.wear(item.id);
    busy = false;
    if (r.ok) {
      me = r;
      trying = null;
      toast(kind === "buy" ? `ได้${item.name}แล้ว ใส่ให้เลย` : "เปลี่ยนแล้ว");
    } else {
      toast(message(r));
      const fresh = await api.me();
      if (fresh.ok) me = fresh;
    }
    if (screen === "shop") render(true);
  }

  // ---------- กาชา ----------
  const MACHINE = `<svg viewBox="0 0 200 230" aria-hidden="true"><ellipse cx="100" cy="222" rx="76" ry="7" fill="#4a356030"/>
    <g stroke="#4a3560" stroke-width="4" stroke-linejoin="round"><path d="M38 118H162L172 216H28Z" fill="#ff7a96"/><circle cx="100" cy="74" r="66" fill="#e9f8ff"/>
    ${[[66, 100, "#ffd43b"], [98, 112, "#7be0c3"], [132, 100, "#b79cf0"], [80, 74, "#ff9db1"], [116, 76, "#5cc8f2"], [58, 70, "#7be0c3"], [142, 68, "#ffd43b"]].map(([x, y, c]) => `<g class="ball"><circle cx="${x}" cy="${y}" r="16" fill="#fff"/><path d="M${x - 16} ${y}a16 16 0 0 1 32 0Z" fill="${c}"/></g>`).join("")}
    <path d="M30 116H170V132H30Z" fill="#ffd43b"/><circle cx="72" cy="166" r="19" fill="#fffbf0"/><path class="knob" d="M72 152V180" stroke-width="10" stroke-linecap="round"/><rect x="108" y="148" width="42" height="46" rx="8" fill="#4a3560"/></g>
    <path d="M60 32Q78 16 98 18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>`;
  function viewGacha() {
    const it = prize && prize.item && KP.item(prize.item);
    const tier = it && KP.rarity(it);
    return `${topbar()}<main class="gacha"><h1>ตู้กาชา</h1>
      <section class="panel machine ${busy ? "rolling" : ""}" aria-live="polite">${prize
        ? `<div class="prize ${tier || "N"}">${it ? `<b class="tier">${tier}</b><div class="prize-look">${it.slot === "bg" ? KP.avatar({ ...me.outfit, bg: it.id }) : KP.avatar({ ...me.outfit, [it.slot]: it.id }, "body", "joy")}</div><h2>${esc(it.name)}</h2><p class="hint">ของใหม่เข้าตู้เสื้อผ้าแล้ว</p>` : `<div class="prize-look">${KP.avatar(me.outfit, "body", "joy")}</div><h2>${coin} +${num(prize.won)}</h2><p class="hint">มีของครบทุกชิ้นแล้ว รับเหรียญแทน</p>`}</div>`
        : MACHINE}</section>
      ${it && me.outfit[it.slot] !== it.id ? `<button class="btn mint" data-do="wearPrize" ${busy ? "disabled" : ""}>ใส่เลย</button>` : ""}
      ${me.draws ? `<button class="btn pink big" data-do="draw" ${busy ? "disabled" : ""}>${busy ? "กำลังหมุน…" : `หมุนกาชา (เหลือ ${me.draws} ครั้ง)`}</button>`
        : `<p class="center">${prize ? "พรุ่งนี้เล่นครบ 3 รอบ มาหมุนใหม่ได้" : "เล่นครบ 3 รอบในวันเดียว ได้หมุน 1 ครั้ง"}</p><button class="btn sky" data-go="home">กลับหน้าหลัก</button>`}
      <section class="panel odds"><h3>โอกาสได้ของ</h3><ul>${Object.entries(KP.ODDS).map(([k, v]) => `<li><b class="tier ${k}">${k}</b>${v}%<small>${{ N: "ของทั่วไป", R: "ของดี", SR: "ของหรู", SSR: "มีแค่ในกาชา" }[k]}</small></li>`).join("")}</ul>
        <p class="hint">ไม่ได้ของซ้ำกับที่มีอยู่ หมุนย้อนหลังได้ 7 วัน ใช้เหรียญซื้อรอบหมุนไม่ได้</p></section></main>${nav()}`;
  }
  async function draw() {
    if (busy || !me.draws) return;
    busy = true;
    prize = null;
    render();
    const [r] = await Promise.all([api.gacha(), new Promise((ok) => setTimeout(ok, 1500))]);
    busy = false;
    if (r.ok) {
      me = r;
      prize = { item: r.item, won: r.won };
    } else {
      toast(message(r));
      const fresh = await api.me();
      if (fresh.ok) me = fresh;
    }
    if (screen === "gacha") render();
  }
  async function wearPrize() {
    if (busy) return;
    busy = true;
    const r = await api.wear(prize.item);
    busy = false;
    if (r.ok) {
      me = r;
      toast("ใส่แล้ว ไปอวดในสวนได้เลย");
    } else toast(message(r));
    if (screen === "gacha") render(true);
  }

  // ---------- อันดับ ----------
  function viewBoard() {
    const rows = board && board.ok ? board.rows : [];
    const mine = (r) => r.nick === me.nick;
    const podium = [rows[1], rows[0], rows[2]];
    return `${topbar()}<main class="board"><h1>อันดับนักสอบ</h1>
      <div class="tabs" role="group" aria-label="ช่วงเวลา">${[["day", "วันนี้"], ["week", "สัปดาห์นี้"], ["all", "ตลอดกาล"]].map(([k, t]) => `<button data-period="${k}" aria-pressed="${k === period}">${t}</button>`).join("")}</div>
      ${!board ? '<p class="panel empty">กำลังโหลดอันดับ…</p>'
        : !board.ok ? `<div class="panel empty"><p>${esc(message(board))}</p><button class="btn sky" data-period="${period}">โหลดใหม่</button></div>`
        : !rows.length ? '<div class="panel empty"><p>ยังไม่มีคะแนนในช่วงนี้<br>เล่นก่อน ได้ที่ 1 ก่อน</p><button class="btn pink" data-go="home">ไปเล่น</button></div>'
        : `<section class="podium">${podium.map((r, i) => (r ? `<div class="p${[2, 1, 3][i]} ${mine(r) ? "mine" : ""}">${KP.avatar(r.outfit, "body", i === 1 ? "joy" : "happy")}<div><b>${[2, 1, 3][i]}</b><span>${esc(r.nick)}</span><em>${num(r.score)}</em></div></div>` : "<div></div>")).join("")}</section>
          ${rows.length > 3 ? `<ol class="ranks" start="4">${rows.slice(3).map((r, i) => `<li class="${mine(r) ? "mine" : ""}"><b>${i + 4}</b><span class="face">${KP.avatar(r.outfit, "head")}</span><span class="nick">${esc(r.nick)}</span><em>${num(r.score)}</em></li>`).join("")}</ol>` : ""}`}
      ${online ? "" : '<p class="hint center">โหมดเล่นคนเดียว เมื่อต่อฐานข้อมูลแล้ว เพื่อนจะขึ้นที่นี่</p>'}
    </main>${nav()}`;
  }
  async function loadBoard(p) {
    period = p;
    board = null;
    if (screen === "board") render(true);
    const r = await api.board(p);
    if (period !== p) return;
    board = r;
    if (screen === "board") render(true);
  }

  // ---------- สวนโชว์ชุด ----------
  function viewGarden() {
    return `${topbar()}<main class="garden"><section class="garden-frame">
      <div class="garden-view" tabindex="0" role="group" aria-label="สวน เลื่อนซ้ายขวาเพื่อดูรอบๆ"><p class="garden-wait">กำลังเปิดประตูสวน…</p></div>
      <button class="find-me" data-do="findMe" hidden>หาตัวฉัน</button>
      <button class="snap" data-do="snap" hidden><svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 7H8L10 3H18L20 7H25V21H3Z" fill="#fff" stroke="#4a3560" stroke-width="2.5" stroke-linejoin="round"/><circle cx="14" cy="13.5" r="4.5" fill="#5cc8f2" stroke="#4a3560" stroke-width="2.5"/></svg>ถ่ายรูป</button>
      <div class="garden-card" aria-live="polite" hidden></div></section>
      <dialog class="photo" aria-label="รูปถ่าย"><img alt="รูปสวนที่ถ่ายไว้">
        <label class="names"><input type="checkbox" name="names" checked>แสดงชื่อในรูป</label>
        <button class="btn pink" data-do="sharePhoto" hidden>แชร์รูป</button>
        <button class="btn sky" data-do="savePhoto">บันทึกรูป</button>
        <p class="hint center">ถ้ากดบันทึกแล้วไม่ได้รูป ให้แตะรูปค้างไว้</p>
        <button class="link" data-do="closePhoto">ปิด</button></dialog>
      <p class="sticker-to center" id="sticker-to" aria-live="polite">${stickerTo(null)}</p>
      <div class="sticker-bar" role="group" aria-label="สติกเกอร์">${Object.entries(KP.STICKERS).map(([id, s]) => `<button data-sticker="${id}" aria-label="ส่งสติกเกอร์ ${s.name}">${s.art}</button>`).join("")}</div></main>${nav()}`;
  }
  const stickerTo = (nick) => (nick ? `ส่งสติกเกอร์ให้ <b>${esc(nick)}</b>` : "ส่งให้ทุกคน หรือแตะเพื่อนก่อนเพื่อส่งให้คนเดียว");
  function showTarget() {
    const box = document.getElementById("sticker-to");
    if (box) box.innerHTML = stickerTo(garden && garden.picked());
  }
  let stickerAt = 0;
  async function sendSticker(id) {
    if (!garden) return;
    if (Date.now() - stickerAt < 2000) return toast(ERRORS.slow_down);
    stickerAt = Date.now();
    const to = garden.picked();
    garden.close();
    showTarget();
    garden.sticker({ from: me.nick, to, sticker: id });
    const r = await api.sendSticker(to, id);
    if (!r.ok) toast(message(r));
  }
  // ถามฐานข้อมูลเป็นระยะเฉพาะตอนเปิดสวนอยู่
  async function watchStickers(g) {
    const key = "kp_sticker_seen_" + me.nick, mine = me.nick;
    while (garden === g && screen === "garden") {
      if (!document.hidden) {
        const r = await api.stickers(store.get(key, 0));
        if (garden !== g || screen !== "garden") return;
        if (r.ok && r.rows.length) {
          store.set(key, r.rows[r.rows.length - 1].id);
          const toMe = [...new Set(r.rows.filter((s) => s.to === mine).map((s) => s.from))];
          if (toMe.length) toast(`${toMe.slice(0, 3).join(", ")}${toMe.length > 3 ? " และเพื่อนๆ" : ""} ส่งสติกเกอร์ให้คุณ`);
          for (const s of r.rows) {
            if (garden !== g || screen !== "garden") return;
            g.sticker(s);
            await new Promise((ok) => setTimeout(ok, 1300));
          }
        }
      }
      await new Promise((ok) => setTimeout(ok, 5000));
    }
  }
  async function loadGarden() {
    garden = null;
    const r = await api.board("all");
    const frame = document.querySelector(".garden-frame");
    if (screen !== "garden" || !frame) return;
    if (!r.ok) {
      frame.querySelector(".garden-view").innerHTML = `<div class="garden-wait"><p>${esc(message(r))}</p><button class="btn sky" data-go="garden">ลองใหม่</button></div>`;
      return;
    }
    // ใส่ตัวเราด้วยเสมอ แม้ยังไม่มีคะแนน
    const others = r.rows.filter((p) => p.nick !== me.nick);
    garden = KP.garden.mount(frame, [...others, { nick: me.nick, outfit: me.outfit }], me.nick);
    frame.querySelector(".find-me").hidden = frame.querySelector(".snap").hidden = false;
    watchStickers(garden);
  }

  // ---------- แสดงผลและเหตุการณ์ ----------
  const VIEWS = {
    loading: () => '<main class="empty"><p>กำลังโหลด…</p></main>',
    offline: () => `<main class="empty"><p>${ERRORS.network}</p><button class="btn pink" data-do="retry">ลองใหม่</button></main>`,
    login: viewLogin, home: viewHome, quiz: viewQuiz, result: viewResult, shop: viewShop, gacha: viewGacha, garden: viewGarden, board: viewBoard
  };
  let shownRound = "";
  function render(stay) {
    app.innerHTML = VIEWS[screen]();
    KP.music.hush(screen === "quiz");
    shownRound = KP.roundAt(Date.now()).id;
    if (!stay) window.scrollTo(0, 0);
  }
  function go(name) {
    screen = name;
    trying = null;
    if (!busy) prize = null;
    if (name === "board") loadBoard(period);
    render();
    if (name === "garden") loadGarden();
  }
  async function enter() {
    const r = await api.me();
    if (r.ok) {
      me = r;
      await sendPending();
      go("home");
    } else go(r.error === "no_player" ? "login" : "offline");
  }

  const DO = {
    mode() { mode = mode === "register" ? "login" : "register"; render(); },
    play: startRound, practice: startPractice, next,
    leave() { go("home"); },
    music() { KP.music.toggle(); },
    draw, wearPrize,
    findMe() { garden.findMe(); },
    closeCard() { garden.close(); showTarget(); },
    async snap() {
      if (busy) return;
      busy = true;
      const frame = document.querySelector(".garden-frame");
      frame.classList.add("flash");
      try { await KP.photo.open(document.querySelector(".photo"), garden.scene); }
      catch { toast("ถ่ายรูปไม่สำเร็จ ลองใหม่อีกครั้ง"); }
      busy = false;
      frame.classList.remove("flash");
    },
    async sharePhoto() { if (!(await KP.photo.share())) { document.querySelector(".photo").close(); toast("แชร์ไม่ได้ ลองกดบันทึกรูปแทน"); } },
    savePhoto() { KP.photo.save(); },
    closePhoto() { document.querySelector(".photo").close(); },
    wear() { shopAction("wear"); },
    buy() { shopAction("buy"); },
    retry() { go("loading"); enter(); },
    async resend() { result.state = "sending"; render(true); await sendPending(); if (screen === "result") render(true); },
    logout() {
      const warn = online ? "ออกจากระบบ? กลับเข้ามาใหม่ได้ด้วยชื่อและ PIN" : "ออกจากระบบ? โหมดเล่นคนเดียวจะลบคะแนนและของทั้งหมดในเครื่องนี้";
      if (!confirm(warn)) return;
      if (!online) store.del(runKey());
      api.logout();
      me = null;
      go("login");
    }
  };
  app.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.do) DO[d.do]();
    else if (d.go) go(d.go);
    else if (d.pick) pick(Number(d.pick));
    else if (d.slot) { slotTab = d.slot; trying = null; render(true); }
    else if (d.item) { const it = KP.item(d.item); trying = me.outfit[it.slot] === it.id ? null : it; render(true); }
    else if (d.period) loadBoard(d.period);
    else if (d.walker) { garden.show(Number(d.walker)); showTarget(); }
    else if (d.sticker) sendSticker(d.sticker);
  });
  // ฉากสวนสร้างตามความสูงจอ จึงต้องสร้างใหม่เมื่อหมุนจอ
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (screen !== "garden" || !garden || document.querySelector(".photo").open) return;
      const view = garden.scene.scroller;
      if (view.clientHeight !== view.firstElementChild.clientHeight) go("garden");
    }, 300);
  });
  app.addEventListener("change", (e) => { if (e.target.name === "names") KP.photo.redraw(e.target.closest("dialog")); });
  app.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const f = e.target, nick = f.nick.value.trim(), pin = f.pin ? f.pin.value : "";
    if (nick.length < 2) return toast(ERRORS.bad_nick);
    busy = true;
    f.querySelector(".btn").disabled = true;
    const r = await api[online && mode === "login" ? "login" : "register"](nick, pin);
    busy = false;
    if (r.ok) { me = r; go("home"); }
    else { f.querySelector(".btn").disabled = false; toast(message(r)); }
  });
  setInterval(() => {
    if (screen === "home") {
      const now = KP.roundAt(Date.now());
      if (now.id !== shownRound) return render(true);
      document.getElementById("clock").textContent = clock(now.endsAt - Date.now());
    } else if (screen === "quiz" && quiz.picked === null) {
      const left = Math.max(0, 100 - (Date.now() - quiz.startedAt) / 600);
      document.getElementById("speed").style.width = left + "%";
    }
  }, 250);

  render();
  enter();
})();
