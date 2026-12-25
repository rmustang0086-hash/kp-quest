// ตัวเชื่อมข้อมูล: ออนไลน์ผ่าน Supabase หรือเก็บในเครื่องเมื่อยังไม่ได้ตั้งค่า
(function () {
  const KP = window.KP;
  const cfg = window.KP_CONFIG || {};
  const online = Boolean(cfg.url && cfg.key);
  const TOKEN = "kp_token";

  const store = {
    get(k, fallback) {
      try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* เครื่องปิดการเก็บข้อมูล */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* เช่นเดียวกัน */ } }
  };

  // สูตรเดียวกับ kp_submit ใน setup.sql
  function scoreOf(correct, ms) {
    let streak = 0;
    return correct.map((ok, i) => {
      if (!ok) { streak = 0; return 0; }
      streak++;
      const t = Math.min(60000, Math.max(0, ms[i]));
      return 100 + Math.floor((50 * (60000 - t)) / 60000) + Math.min(50, 10 * (streak - 1));
    });
  }
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  // ---------- ออนไลน์ ----------
  async function rpc(name, body) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 15000);
    try {
      const res = await fetch(cfg.url.replace(/\/+$/, "") + "/rest/v1/rpc/" + name, {
        method: "POST",
        headers: { apikey: cfg.key, "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: stop.signal
      });
      if (!res.ok) return { ok: false, error: "server" };
      return await res.json();
    } catch {
      return { ok: false, error: "network" };
    } finally {
      clearTimeout(timer);
    }
  }
  const token = () => store.get(TOKEN, null);
  function keep(result) {
    if (result.ok && result.token) store.set(TOKEN, result.token);
    return result;
  }
  const remote = {
    register: async (nick, pin) => keep(await rpc("kp_register", { p_nick: nick, p_pin: pin })),
    login: async (nick, pin) => keep(await rpc("kp_login", { p_nick: nick, p_pin: pin })),
    me: async () => (token() ? rpc("kp_me", { p_token: token() }) : { ok: false, error: "no_player" }),
    submit: (round, correct, ms) => rpc("kp_submit", { p_token: token(), p_round: round, p_correct: correct, p_ms: ms }),
    buy: (item) => rpc("kp_buy", { p_token: token(), p_item: item }),
    wear: (item) => rpc("kp_wear", { p_token: token(), p_item: item }),
    board: (period) => rpc("kp_board", { p_period: period }),
    gacha: () => rpc("kp_gacha", { p_token: token() }),
    sendSticker: (to, id) => rpc("kp_sticker_send", { p_token: token(), p_to: to, p_sticker: id }),
    stickers: (after) => rpc("kp_sticker_feed", { p_token: token(), p_after: after }),
    logout: () => store.del(TOKEN)
  };

  // ---------- ในเครื่อง ----------
  const LOCAL = "kp_local";
  const load = () => store.get(LOCAL, null);
  const drawDays = (p) => [...new Set(p.results.map((r) => r.day))]
    .filter((d) => p.results.filter((r) => r.day === d).length === 3 && !(p.draws || []).includes(d) && Date.now() - Date.parse(d) < 8 * 86400000);
  const profile = (p) => ({
    ok: true, nick: p.nick, coins: p.coins, owned: p.owned, outfit: p.outfit, draws: drawDays(p).length,
    total: sum(p.results.map((r) => r.score)),
    played: Object.fromEntries(p.results.slice(-9).map((r) => [r.round, r.score]))
  });
  const change = (fn) => async (...args) => {
    const p = load();
    if (!p) return { ok: false, error: "no_player" };
    const out = fn(p, ...args) || {};
    if (out.error) return { ok: false, error: out.error };
    store.set(LOCAL, p);
    return { ...profile(p), ...out };
  };
  const local = {
    register: async (nick) => {
      const p = { nick, coins: 0, owned: [], outfit: { ...KP.START_OUTFIT }, results: [] };
      store.set(LOCAL, p);
      return profile(p);
    },
    login: async () => ({ ok: false, error: "bad_login" }),
    me: change(() => {}),
    submit: change((p, round, correct, ms) => {
      if (p.results.some((r) => r.round === round)) return { error: "already_played" };
      if (![0, 1800000].some((ago) => KP.roundAt(Date.now() - ago).id === round)) return { error: "round_closed" };
      const score = sum(scoreOf(correct, ms)), day = round.slice(0, 10);
      p.results.push({ round, day, score, correct: correct.filter(Boolean).length });
      const bonus = p.results.filter((r) => r.day === day).length === 3 ? 300 : 0;
      p.coins += score + bonus;
      return { score, bonus };
    }),
    buy: change((p, id) => {
      const item = KP.item(id);
      if (!item || item.gacha) return { error: "no_item" };
      if (!item.price || p.owned.includes(id)) return {};
      if (p.coins < item.price) return { error: "no_coins" };
      p.coins -= item.price;
      p.owned.push(id);
    }),
    wear: change((p, id) => {
      const item = KP.item(id);
      if (!item || (item.price && !p.owned.includes(id))) return { error: "no_item" };
      p.outfit[item.slot] = id;
    }),
    board: async (period) => {
      const p = load(), now = new Date();
      const today = now.toISOString().slice(0, 10);
      const monday = new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
      const from = { day: today, week: monday }[period] || "";
      const rows = p ? p.results.filter((r) => r.day >= from) : [];
      return {
        ok: true,
        rows: rows.length ? [{ nick: p.nick, outfit: p.outfit, score: sum(rows.map((r) => r.score)), correct: sum(rows.map((r) => r.correct)) }] : []
      };
    },
    gacha: change((p) => {
      const day = drawDays(p)[0];
      if (!day) return { error: "no_draw" };
      const left = KP.ITEMS.filter((it) => it.price > 0 && !p.owned.includes(it.id));
      p.draws = [...(p.draws || []), day];
      if (!left.length) {
        p.coins += 1500;
        return { item: null, won: 1500 };
      }
      const weight = (it) => KP.ODDS[KP.rarity(it)] / left.filter((x) => KP.rarity(x) === KP.rarity(it)).length;
      const best = left.map((it) => [-Math.log(1 - Math.random()) / weight(it), it]).sort((a, b) => a[0] - b[0])[0][1];
      p.owned.push(best.id);
      return { item: best.id, won: 0 };
    }),
    sendSticker: async () => ({ ok: true }),
    stickers: async () => ({ ok: true, rows: [] }),
    logout: () => store.del(LOCAL)
  };

  Object.assign(KP, { api: online ? remote : local, online, store, scoreOf });
})();
