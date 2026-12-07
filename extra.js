(function () {
  const EXTRA = window.EXTRA = window.EXTRA || [];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  T.ru.title = "Смекалка"; T.en.title = "Smekalka"; T.tg.title = "Смекалка";
  document.title = "Смекалка";

  /* ---------- подключение игр к главному меню ---------- */
  if (!window._xh) {
    window._xh = true;
    let cur = null;
    const stop = () => { if (cur && cur.stop) cur.stop(); };
    const oldHome = home;
    home = function () {
      stop(); cur = null;
      oldHome();
      const h = EXTRA.map(g => `<button class="big" data-a="x" data-v="${g.id}">${g.icon} ${g.name[S.lang]}</button>`).join("");
      const hb = root.querySelector('button[data-a="help"]');
      if (hb) hb.insertAdjacentHTML("beforebegin", h);
    };
    const oldClick = root.onclick;
    root.onclick = e => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return oldClick(e);
      const a = b.dataset.a, v = b.dataset.v;
      if (a === "x") { stop(); cur = EXTRA.find(g => g.id === v); return cur.start(); }
      if (a && a.startsWith("g_") && cur) return cur.click(a, v);
      stop(); oldClick(e);
    };
  }

  /* ---------- 🔢 Числовая цепочка ---------- */
  EXTRA.push({
    id: "seq", icon: "🔢",
    name: { ru: "Числовая цепочка", en: "Number sequence", tg: "Занҷири рақамҳо" },
    start() { this.n = 0; this.sc = 0; this.next(); },
    next() {
      const n = this.n; let seq = [];
      if (Math.random() < 0.25) { const s = rnd(1, 3); for (let i = 0; i < 5; i++) seq.push(s * 2 ** i); }
      else { const s = rnd(1, 10), d = rnd(2, 3 + Math.floor(n / 2)); for (let i = 0; i < 5; i++) seq.push(s + d * i); }
      this.ans = seq[4];
      const o = [this.ans];
      while (o.length < 4) { const w = this.ans + rnd(-6, 6); if (w > 0 && !o.includes(w)) o.push(w); }
      show(`${bar()}<p><span class="pill">${this.n + 1} / 10</span> <span class="pill">⭐ ${this.sc}</span></p>
        <div class="card" style="text-align:center"><div class="eq" style="font-size:32px">${seq.slice(0, 4).join(", ")}, ?</div></div>
        <div class="grid" style="grid-template-columns:1fr 1fr">` +
        shuf(o).map(x => `<button data-a="g_o" data-v="${x}" style="padding:22px;font-size:26px;margin:0">${x}</button>`).join("") + "</div>" + back("home"));
    },
    click(a, v) {
      if (a !== "g_o") return;
      if (+v === this.ans) this.sc++;
      this.n++;
      if (this.n < 10) return this.next();
      if (this.sc > (S.best.seq || 0)) S.best.seq = this.sc;
      save();
      show(`${bar()}<h2>🎉 ${this.sc} / 10</h2><p>🏆 ${t("best")}: ${S.best.seq}</p>
        <button class="big" data-a="x" data-v="seq">${t("again")}</button>` + back("home"));
    }
  });

  /* ---------- 👀 Таблица Шульте ---------- */
  EXTRA.push({
    id: "sch", icon: "👀",
    name: { ru: "Таблица Шульте", en: "Schulte table", tg: "Ҷадвали Шулте" },
    stop() { clearInterval(this.tm); },
    start() {
      show(`<h2>👀 ${this.name[S.lang]}</h2>${bar()}
        <button class="big" data-a="g_s" data-v="9">🔢 1–9</button>
        <button class="big" data-a="g_s" data-v="16">🔢 1–16</button>
        <button class="big" data-a="g_s" data-v="25">🔢 1–25</button>
        <button class="big" data-a="g_s" data-v="abc">🔤 ABC</button>
        <button data-a="home">← ${t("menu")}</button>`);
    },
    begin(v) {
      const ab = S.lang === "en" ? "ABCDEFGHIJKLMNOP" : "АБВГДЕЖЗИКЛМНОПР";
      this.key = v;
      this.base = v === "abc" ? ab.split("") : Array.from({ length: +v }, (_, i) => String(i + 1));
      this.items = shuf(this.base); this.done = []; this.nx = 0; this.sec = 0;
      clearInterval(this.tm);
      this.tm = setInterval(() => { this.sec++; const el = document.getElementById("tm"); if (el) el.textContent = this.sec; }, 1000);
      this.draw();
    },
    draw() {
      const cols = Math.round(Math.sqrt(this.base.length));
      show(`${bar()}<p><span class="pill">⏱️ <span id="tm">${this.sec}</span></span> <span class="pill">🎯 ${this.base[this.nx]}</span></p>
        <div class="grid" style="grid-template-columns:repeat(${cols},1fr)">` +
        this.items.map((x, i) => `<button data-a="g_c" data-v="${i}" style="height:62px;font-size:24px;margin:0" ${this.done[i] ? "disabled" : ""}>${x}</button>`).join("") +
        "</div>" + back("home"));
    },
    click(a, v) {
      if (a === "g_s") return this.begin(v);
      if (a !== "g_c") return;
      const i = +v;
      if (this.items[i] !== this.base[this.nx]) return;
      this.done[i] = true; this.nx++;
      if (this.nx < this.base.length) return this.draw();
      clearInterval(this.tm);
      const k = "sch_" + this.key;
      if (!S.best[k] || this.sec < S.best[k]) S.best[k] = this.sec;
      save();
      show(`${bar()}<h2>🎉 ⏱️ ${this.sec}</h2><p>🏆 ${t("best")}: ${S.best[k]}</p>
        <button class="big" data-a="g_s" data-v="${this.key}">${t("again")}</button>` + back("home"));
    }
  });

  /* ---------- 🧩 Мини-судоку 4×4 ---------- */
  EXTRA.push({
    id: "sdk", icon: "🧩",
    name: { ru: "Мини-судоку", en: "Mini sudoku", tg: "Судокуи хурд" },
    start() {
      show(`<h2>🧩 ${this.name[S.lang]}</h2>${bar()}<p>${t("choose")}</p>
        <button class="big" data-a="g_d" data-v="6">🟢 ${t("easy")}</button>
        <button class="big" data-a="g_d" data-v="8">🟡 ${t("medium")}</button>
        <button class="big" data-a="g_d" data-v="10">🔴 ${t("hard")}</button>
        <button data-a="home">← ${t("menu")}</button>`);
    },
    gen(k) {
      const base = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
      const perm = shuf([1, 2, 3, 4]);
      const order = () => shuf([0, 1]).flatMap(b => shuf([2 * b, 2 * b + 1]));
      const ro = order(), co = order();
      this.sol = []; 
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) this.sol.push(perm[base[ro[r]][co[c]] - 1]);
      this.g = this.sol.slice(); this.fix = this.g.map(() => true);
      shuf([...Array(16).keys()]).slice(0, k).forEach(i => { this.g[i] = 0; this.fix[i] = false; });
      this.sel = -1; this.msg = "";
    },
    valid() {
      const g = this.g, L = (...ix) => [1, 2, 3, 4].every(x => ix.some(i => g[i] === x));
      for (let i = 0; i < 4; i++) {
        if (!L(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) || !L(i, i + 4, i + 8, i + 12)) return false;
      }
      for (const r of [0, 2]) for (const c of [0, 2]) if (!L(r * 4 + c, r * 4 + c + 1, r * 4 + c + 4, r * 4 + c + 5)) return false;
      return true;
    },
    draw() {
      let h = `${bar()}<div style="display:grid;grid-template-columns:repeat(4,1fr);width:260px;margin:12px auto;background:#fff;border:4px solid #1e3a8a">`;
      this.g.forEach((x, i) => {
        const r = Math.floor(i / 4), c = i % 4;
        const bd = `border-right:${c === 1 ? 4 : 1}px solid #1e3a8a;border-bottom:${r === 1 ? 4 : 1}px solid #1e3a8a;`;
        h += `<button data-a="g_p" data-v="${i}" ${this.fix[i] ? "disabled" : ""} style="margin:0;border-radius:0;box-shadow:none;height:64px;font-size:28px;${bd}` +
          `background:${i === this.sel ? "#93c5fd" : this.fix[i] ? "#e5e7eb" : "#fef9c3"};color:#1e3a8a;opacity:1">${x || ""}</button>`;
      });
      h += `</div><div class="grid" style="grid-template-columns:repeat(5,1fr)">` +
        [1, 2, 3, 4, 0].map(n => `<button data-a="g_n" data-v="${n}">${n || "⌫"}</button>`).join("") +
        `</div><p>${this.msg}</p><button data-a="g_h">💡 ${t("hint")}</button><button data-a="g_k">✅ ${t("check")}</button>` + back("home");
      show(h);
    },
    click(a, v) {
      if (a === "g_d") { this.gen(+v); return this.draw(); }
      if (a === "g_p") { this.sel = +v; return this.draw(); }
      if (a === "g_n") { if (this.sel >= 0 && !this.fix[this.sel]) { this.g[this.sel] = +v; this.msg = ""; } return this.draw(); }
      if (a === "g_h") {
        if (this.sel < 0 || this.fix[this.sel]) return;
        if (S.hints < 1) { this.msg = "👆 " + t("earn"); return this.draw(); }
        this.g[this.sel] = this.sol[this.sel]; S.hints--; save(); return this.draw();
      }
      if (a === "g_k") {
        if (this.g.includes(0) || !this.valid()) { this.msg = t("err"); return this.draw(); }
        show(`${bar()}<h2>🎉 ${t("right")}</h2><button class="big" data-a="x" data-v="sdk">${t("again")}</button>` + back("home"));
      }
    }
  });

  home();
})();