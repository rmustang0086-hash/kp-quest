// เพลงคริสต์มาสเสียงกล่องดนตรี สังเคราะห์สดจากโน้ต ทั้งสามเพลงเป็นเพลงเก่าที่หมดลิขสิทธิ์แล้ว
(function () {
  const KP = window.KP;
  const { store } = KP;

  // โน้ต:จำนวนจังหวะ และ คอร์ด:จำนวนจังหวะ (จำนวนจังหวะรวมต้องเท่ากัน)
  const JINGLE_A = "E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5";
  const DECK_A = "G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2";
  const WISH = "G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2";
  const WISH_CHORDS = "-:1 C:3 F:3 D:3 G:3 E:3 Am:3 G:3 C:2";
  const SONGS = [
    { name: "Jingle Bells", bpm: 168,
      tune: `${JINGLE_A} E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ${JINGLE_A} G5:1 G5:1 F5:1 D5:1 C5:4`,
      chords: "C:4 C:4 C:4 C:4 F:4 C:4 D:4 G:4 C:4 C:4 C:4 C:4 F:4 C:4 G:4 C:4" },
    { name: "Deck the Halls", bpm: 160,
      tune: `${DECK_A} ${DECK_A} D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2`,
      chords: "C:4 C:4 G:2 C:2 G:2 C:2 C:4 C:4 G:2 C:2 G:2 C:2 G:4 C:2 G:2 C:2 Am:2 D:2 G:2 C:4 C:4 F:2 C:2 G:2 C:2" },
    { name: "We Wish You a Merry Christmas", bpm: 150, tune: `${WISH} ${WISH}`, chords: `${WISH_CHORDS} ${WISH_CHORDS}` }
  ];
  const CHORDS = { C: [48, 55, 64], F: [53, 60, 69], G: [43, 55, 62], D: [50, 57, 66], E: [52, 59, 68], Am: [45, 57, 64] };
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => STEP[n[0]] + (n[1] === "#" ? 1 : 0) + 12 * (Number(n.slice(-1)) + 1);
  const read = (text) => text.split(" ").map((t) => { const [n, b] = t.split(":"); return [n, Number(b)]; });

  // แปลงเพลงเป็นรายการเสียงเรียงตามเวลา
  function arrange(song) {
    const beat = 60 / song.bpm, notes = [];
    let at = 0;
    for (const [n, b] of read(song.tune)) {
      notes.push({ at: at * beat, kind: "bell", pitch: midi(n), long: b * beat });
      at += b;
    }
    const length = at * beat;
    at = 0;
    for (const [name, b] of read(song.chords)) {
      for (let i = 0; CHORDS[name] && i < b; i++) {
        notes.push({ at: (at + i) * beat, kind: "soft", pitch: CHORDS[name][i === 0 ? 0 : 1 + (i % 2)], long: beat });
        notes.push({ at: (at + i) * beat, kind: "sleigh", loud: i % 2 ? 0.5 : 1 });
      }
      at += b;
    }
    return { length: length + beat * 2, notes: notes.sort((a, b) => a.at - b.at), balanced: Math.abs(at * beat - length) < 0.001 };
  }

  function makeNoise(ctx) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate), d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buffer;
  }
  function play(ctx, out, noise, n, t) {
    const tone = (type, freq, loud, fade) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(loud, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + fade);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + fade + 0.02);
    };
    if (n.kind === "sleigh") {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise;
      f.type = "highpass";
      f.frequency.value = 7000;
      g.gain.setValueAtTime(0.07 * n.loud, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      s.connect(f).connect(g).connect(out);
      s.start(t);
      return;
    }
    const freq = 440 * 2 ** ((n.pitch - 69) / 12);
    if (n.kind === "soft") return tone("triangle", freq, 0.13, n.long + 0.25);
    tone("sine", freq, 0.34, Math.max(0.7, n.long + 0.5));
    tone("sine", freq * 2, 0.09, 0.5);
    tone("sine", freq * 4, 0.05, 0.22);
  }

  // ---------- ตัวเล่น ----------
  const FULL = 0.7, QUIET = 0.2;
  let ctx = null, master, noise, song, songAt = 0, index = 0, note = 0;
  let on = store.get("kp_music", true), quiet = false;
  const level = () => (quiet ? QUIET : FULL);

  function tick() {
    if (!ctx || ctx.state !== "running") return;
    while (true) {
      if (note >= song.notes.length) {
        if (songAt + song.length > ctx.currentTime + 0.6) return;
        songAt += song.length;
        index = (index + 1) % SONGS.length;
        song = arrange(SONGS[index]);
        note = 0;
      }
      const n = song.notes[note];
      if (songAt + n.at > ctx.currentTime + 0.6) return;
      play(ctx, master, noise, n, Math.max(ctx.currentTime, songAt + n.at));
      note++;
    }
  }
  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = level();
      master.connect(ctx.destination);
      noise = makeNoise(ctx);
      song = arrange(SONGS[0]);
      songAt = ctx.currentTime + 0.15;
      setInterval(tick, 200);
    }
    if (!document.hidden) ctx.resume().then(tick, () => {});
  }
  function refresh() {
    document.querySelectorAll('[data-do="music"]').forEach((b) => b.setAttribute("aria-pressed", String(on)));
  }

  if (KP.xmas) {
    // เบราว์เซอร์อนุญาตให้มีเสียงหลังผู้เล่นแตะจอครั้งแรกเท่านั้น
    document.addEventListener("click", () => { if (on && (!ctx || ctx.state !== "running")) start(); });
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (on) start();
    });
  }
  KP.music = {
    button: () => (!KP.xmas ? "" : `<button class="music" data-do="music" aria-label="เพลงคริสต์มาส" aria-pressed="${on}"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 21V7L22 4V18" fill="none" stroke="#4a3560" stroke-width="3" stroke-linejoin="round"/><ellipse cx="7" cy="21" rx="4" ry="3.2" fill="#4a3560"/><ellipse cx="19" cy="18" rx="4" ry="3.2" fill="#4a3560"/><path class="off" d="M4 3L24 25" stroke="#d63a45" stroke-width="3.5" stroke-linecap="round"/></svg></button>`),
    toggle() {
      // ปุ่มเปิดอยู่แต่เสียงยังไม่เริ่ม: แตะครั้งแรกคือเริ่มเล่น
      if (on && (!ctx || ctx.state !== "running")) return start();
      on = !on;
      store.set("kp_music", on);
      if (on) start();
      else if (ctx) ctx.suspend();
      refresh();
    },
    // เบาลงระหว่างทำข้อสอบ
    hush(yes) {
      if (yes === quiet) return;
      quiet = yes;
      if (ctx) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.3);
    },
    state: () => ({ on, quiet, running: Boolean(ctx) && ctx.state === "running", song: SONGS[index].name }),
    SONGS, arrange, play, makeNoise, FULL
  };
})();
