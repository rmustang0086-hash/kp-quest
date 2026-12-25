// ถ่ายรูปสวน: วาดสิ่งที่เห็นในจอลงรูปใหม่ แล้วแชร์หรือบันทึก
(function () {
  const KP = window.KP;
  const INK = "#4a3560";
  const SIZE = 1080, EDGE = 40, FOOT = 150;
  const MOVING = '.leg-a, .leg-b, [class^="pet"]';

  function loadImage(src) {
    return new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => no(new Error("image"));
      img.src = src;
    });
  }
  // ท่าทางในจอมาจาก CSS ซึ่งไม่ติดไปกับไฟล์ภาพ จึงต้องเขียนลงในภาพเอง
  function toPicture(svg, w, h, zoom) {
    const copy = svg.cloneNode(true);
    copy.setAttribute("width", Math.ceil(w * zoom));
    copy.setAttribute("height", Math.ceil(h * zoom));
    const parts = svg.querySelectorAll(MOVING);
    copy.querySelectorAll(MOVING).forEach((g, i) => {
      const css = getComputedStyle(parts[i]);
      if (css.display === "none") return g.remove();
      if (css.transform === "none") return;
      const m = new DOMMatrix(css.transform), [ox, oy] = css.transformOrigin.split(" ").map(parseFloat);
      g.setAttribute("transform", `translate(${ox} ${oy}) matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f}) translate(${-ox} ${-oy})`);
    });
    return loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy)));
  }
  function applyCss(ctx, css) {
    if (css.transform === "none") return;
    const m = new DOMMatrix(css.transform), [ox, oy] = css.transformOrigin.split(" ").map(parseFloat);
    ctx.translate(ox, oy);
    ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    ctx.translate(-ox, -oy);
  }
  function pill(ctx, text, x, y, h, size, fill, line) {
    ctx.font = `500 ${size}px Mitr, "Leelawadee UI", Thonburi, sans-serif`;
    const w = ctx.measureText(text).width + size * 1.4;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y, w, h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (line) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + h / 2 + 1);
  }

  function speech(ctx, text, x, bottom) {
    const rows = text.split("\n"), h = rows.length * 20 + 6;
    ctx.font = '500 13px Mitr, "Leelawadee UI", Thonburi, sans-serif';
    const w = Math.max(...rows.map((r) => ctx.measureText(r).width)) + 24;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, bottom - h, w, h, 14);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    rows.forEach((r, i) => ctx.fillText(r, x, bottom - h + 14 + i * 20));
  }

  // เก็บภาพ ณ วินาทีที่กด แล้วคืนฟังก์ชันวาด เพื่อเปิดปิดชื่อได้โดยไม่ต้องถ่ายใหม่
  async function shoot({ scroller, walkers }) {
    const W = scroller.clientWidth, H = scroller.clientHeight, left = scroller.scrollLeft;
    const zoom = (SIZE - EDGE * 2) / W;
    const layers = [];
    const ground = scroller.querySelector(".ground"), wide = ground.parentElement.offsetWidth;
    layers.push({ z: -1, img: toPicture(ground, wide, H, zoom), draw(ctx, img) { ctx.drawImage(img, 0, 0, wide, H); } });
    for (const el of scroller.querySelectorAll(".tree, .prop, .flyer:not([hidden])")) {
      const css = getComputedStyle(el), w = el.offsetWidth, h = el.offsetHeight, x = el.offsetLeft, y = el.offsetTop;
      const m = new DOMMatrix(css.transform === "none" ? "" : css.transform), origin = css.transformOrigin;
      layers.push({ z: Number(css.zIndex) || 0, img: toPicture(el.querySelector("svg"), w, h, zoom), draw(ctx, img) { ctx.translate(x, y); applyCss(ctx, { transform: m.toString(), transformOrigin: origin }); ctx.drawImage(img, 0, 0, w, h); } });
    }
    for (const w of walkers) {
      if (w.x < left - 90 || w.x > left + W + 90) continue;
      const copyCss = (el) => { const c = getComputedStyle(el); return { transform: c.transform, transformOrigin: c.transformOrigin }; };
      const at = new DOMMatrix(getComputedStyle(w.el).transform), body = copyCss(w.body), flip = w.flip, posing = w.state === "pose";
      const gearEl = w.body.querySelector(".gear");
      const gear = gearEl && { css: copyCss(gearEl), x: gearEl.offsetLeft, y: gearEl.offsetTop, w: gearEl.offsetWidth, h: gearEl.offsetHeight };
      const stuck = w.el.querySelector(".sticker:not([hidden]) svg"), giver = stuck && stuck.parentElement.querySelector("small");
      const mark = stuck && { x: stuck.parentElement.offsetLeft - 50, y: stuck.parentElement.offsetTop + stuck.parentElement.offsetHeight - 106, from: giver ? giver.textContent : "" };
      const name = w.nick, mine = w.el.classList.contains("mine");
      const img = Promise.all([toPicture(w.body.querySelector("svg"), 100, 111, zoom * 1.1), gear ? toPicture(gearEl.querySelector("svg"), gear.w, gear.h, zoom * 1.1) : null, stuck ? toPicture(stuck, 62, 64, zoom * 1.1) : null]);
      layers.push({
        z: Math.round(w.y), img,
        draw(ctx, [person, tool, sticky], names) {
          ctx.translate(at.e, at.f);
          ctx.scale(at.a, at.a);
          ctx.save();
          if (flip) ctx.scale(-1, 1);
          ctx.translate(-50, -106);
          applyCss(ctx, body);
          ctx.drawImage(person, 0, 0, 100, 111);
          if (gear) {
            ctx.translate(gear.x, gear.y);
            applyCss(ctx, gear.css);
            ctx.drawImage(tool, 0, 0, gear.w, gear.h);
          }
          ctx.restore();
          if (posing) {
            ctx.font = "27px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineJoin = "round";
            ctx.lineWidth = 4;
            ctx.strokeStyle = INK;
            ctx.fillStyle = "#fff7b8";
            ctx.strokeText("✦", 37, -88);
            ctx.fillText("✦", 37, -88);
          }
          if (names) pill(ctx, name, 0, 5, 21, 13, mine ? "#ffd95a" : "#fffbf0e6");
          if (mark) {
            ctx.drawImage(sticky, -31, mark.y - 64, 62, 64);
            if (names && mark.from) pill(ctx, mark.from, 0, mark.y - 84, 20, 12, "#fffbf0e6");
          }
        }
      });
    }
    const box = scroller.getBoundingClientRect();
    for (const b of scroller.querySelectorAll(".bubble:not([hidden])")) {
      const r = b.getBoundingClientRect(), text = b.textContent;
      const x = r.left + r.width / 2 - box.left + left, bottom = r.bottom - box.top;
      layers.push({ z: 1500, img: null, draw(ctx) { speech(ctx, text, x, bottom); } });
    }
    layers.sort((a, b) => a.z - b.z);
    const fonts = document.fonts ? Promise.all([document.fonts.load("600 40px Mitr", "สวน KP"), document.fonts.load("500 20px Mitr", "สวน KP")]).catch(() => {}) : null;
    const images = await Promise.all(layers.map((l) => l.img));
    await fonts;
    const flakes = KP.xmas ? Array.from({ length: 60 }, () => [Math.random() * W, Math.random() * H, 1.5 + Math.random() * 2]) : [];

    return (names) => {
      const canvas = document.createElement("canvas"), sceneH = Math.round(H * zoom);
      canvas.width = SIZE;
      canvas.height = sceneH + EDGE + FOOT;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fffbf0";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(EDGE, EDGE, SIZE - EDGE * 2, sceneH, 36);
      ctx.clip();
      ctx.translate(EDGE, EDGE);
      ctx.scale(zoom, zoom);
      ctx.save();
      ctx.translate(-left, 0);
      layers.forEach((l, i) => {
        ctx.save();
        l.draw(ctx, images[i], names);
        ctx.restore();
      });
      ctx.restore();
      ctx.fillStyle = "#fff";
      for (const [x, y, r] of flakes) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.roundRect(EDGE, EDGE, SIZE - EDGE * 2, sceneH, 36);
      ctx.lineWidth = 7;
      ctx.strokeStyle = INK;
      ctx.stroke();
      const mid = EDGE + sceneH + FOOT / 2 + 2;
      ctx.fillStyle = INK;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.font = '600 46px Mitr, "Leelawadee UI", Thonburi, sans-serif';
      ctx.fillText("สวน ก.พ. เควสต์", EDGE + 8, mid);
      ctx.textAlign = "right";
      ctx.font = '500 32px Mitr, "Leelawadee UI", Thonburi, sans-serif';
      ctx.fillText(new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" }), SIZE - EDGE - 8, mid);
      return canvas;
    };
  }

  // ---------- หน้าต่างรูป ----------
  let paint = null, file = null, url = "";
  async function show(box) {
    const canvas = paint(box.querySelector("[name=names]").checked);
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
    file = new File([blob], "kp-quest-garden.png", { type: "image/png" });
    // ใช้ data URL เพื่อให้กดค้างบันทึกได้ในเบราว์เซอร์ของแอปแชต
    url = canvas.toDataURL("image/png");
    box.querySelector("img").src = url;
    box.querySelector("[data-do=sharePhoto]").hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
  }
  KP.photo = {
    async open(box, scene) {
      paint = await shoot(scene);
      if (!box.isConnected) return;
      await show(box);
      if (box.isConnected && !box.open) box.showModal();
    },
    redraw: show,
    async share() {
      try {
        await navigator.share({ files: [file], title: "สวน ก.พ. เควสต์" });
        return true;
      } catch (e) {
        return e.name === "AbortError";
      }
    },
    save() {
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.append(a);
      a.click();
      a.remove();
    }
  };
})();
