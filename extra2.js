(function () {
  const ADS = true; // true = показывать полоску рекламы, false = убрать
  const EXTRA = window.EXTRA = window.EXTRA || [];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /* ---------- 📺 Место под рекламу ---------- */
  if (ADS) {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:50px;background:#fff;border-top:2px solid #facc15;display:flex;align-items:center;justify-content:center;color:#94a3b8;font:14px system-ui;z-index:5";
    d.textContent = "Реклама / Ad";
    document.body.appendChild(d);
    document.body.style.paddingBottom = "60px";
  }

  const pad = (m) => `<div style="display:grid;grid-template-columns:repeat(3,72px);gap:6px;justify-content:center;margin-top:10px">
    <span></span><button data-a="${m}" data-v="U">⬆️</button><span></span>
    <button data-a="${m}" data-v="L">⬅️</button><button data-a="${m}" data-v="D">⬇️</button><button data-a="${m}" data-v="R">➡️</button></div>`;
  const keys = { ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R" };

  /* ---------- 🐍 Змейка-математик ---------- */
  EXTRA.push({
    id: "snk", icon: "🐍",
    name: { ru: "Змейка-математик", en: "Math snake", tg: "Морчаи математик" },
    stop() { clearInterval(this.tm); document.removeEventListener("keydown", this.kd); },
    start() {
      this.stop();
      this.sn = [[4, 5], [3, 5], [2, 5]]; this.d = [1, 0]; this.nd = [1, 0]; this.sc = 0; this.lv = 3;
      show(`${bar()}<p><span class="pill" id="sq"></span> <span class="pill">⭐ <span id="ss">0</span></span> <span class="pill">❤️ <span id="sl">3</span></span></p>
        <canvas id="cv" width="300" height="300" style="background:#ecfeff;border-radius:12px;max-width:100%"></canvas>` + pad("g_d") + back("home"));
      this.kd = e => { const m = keys[e.key]; if (m) { e.preventDefault(); this.turn(m); } };
      document.addEventListener("keydown", this.kd);
      this.q();
      this.tm = setInterval(() => this.tick(), 380);
    },
    turn(m) {
      const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[m];
      if (D[0] + this.d[0] !== 0 || D[1] + this.d[1] !== 0) this.nd = D;
    },
    q() {
      const a = rnd(1, 9), b = rnd(1, 9), plus = Math.random() < 0.6;
      this.ans = plus ? a + b : Math.max(a, b) - Math.min(a, b);
      const txt = plus ? `${a} + ${b}` : `${Math.max(a, b)} − ${Math.min(a, b)}`;
      const vals = [this.ans];
      while (vals.length < 3) { const w = this.ans + rnd(-4, 4); if (w >= 0 && !vals.includes(w)) vals.push(w); }
      const busy = new Set(this.sn.map(s => s[0] + "," + s[1]));
      this.items = vals.map(v => {
        let x, y;
        do { x = rnd(0, 9); y = rnd(0, 9); } while (busy.has(x + "," + y));
        busy.add(x + "," + y); return { x, y, v };
      });
      const el = document.getElementById("sq"); if (el) el.textContent = txt + " = ?";
    },
    tick() {
      this.d = this.nd;
      const h = this.sn[0], N = 10;
      const nh = [(h[0] + this.d[0] + N) % N, (h[1] + this.d[1] + N) % N];
      if (this.sn.some(s => s[0] === nh[0] && s[1] === nh[1])) return this.end();
      this.sn.unshift(nh);
      const it = this.items.find(i => i.x === nh[0] && i.y === nh[1]);
      if (it && it.v === this.ans) { this.sc++; this.q(); }
      else {
        this.sn.pop();
        if (it) { this.lv--; if (this.lv <= 0) return this.end(); this.q(); }
      }
      document.getElementById("ss").textContent = this.sc;
      document.getElementById("sl").textContent = this.lv;
      this.draw();
    },
    draw() {
      const c = document.getElementById("cv"); if (!c) return;
      const x = c.getContext("2d"); x.clearRect(0, 0, 300, 300);
      this.sn.forEach((s, i) => { x.fillStyle = i ? "#22c55e" : "#15803d"; x.fillRect(s[0] * 30 + 2, s[1] * 30 + 2, 26, 26); });
      x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 18px sans-serif";
      this.items.forEach(i => {
        x.fillStyle = "#fde68a"; x.fillRect(i.x * 30 + 1, i.y * 30 + 1, 28, 28);
        x.fillStyle = "#78350f"; x.fillText(i.v, i.x * 30 + 15, i.y * 30 + 16);
      });
    },
    end() {
      this.stop();
      if (this.sc > (S.best.snk || 0)) S.best.snk = this.sc;
      save();
      show(`${bar()}<h2>🐍 ⭐ ${this.sc}</h2><p>🏆 ${t("best")}: ${S.best.snk}</p>
        <button class="big" data-a="x" data-v="snk">${t("again")}</button>` + back("home"));
    },
    click(a, v) { if (a === "g_d") this.turn(v); }
  });

  /* ---------- 🌀 Лабиринт ---------- */
  EXTRA.push({
    id: "mz", icon: "🌀",
    name: { ru: "Лабиринт", en: "Maze", tg: "Лабиринт" },
    stop() { document.removeEventListener("keydown", this.kd); },
    start() { this.lvl = 1; this.stars = 0; this.begin(); },
    begin() {
      this.stop();
      const n = Math.min(4 + this.lvl, 10); this.n = n;
      const wr = Array(n * n).fill(true), wd = Array(n * n).fill(true), seen = Array(n * n).fill(false);
      const st = [0]; seen[0] = true;
      while (st.length) {
        const a = st[st.length - 1], x = a % n, y = Math.floor(a / n), nb = [];
        if (x < n - 1 && !seen[a + 1]) nb.push([a + 1, "r"]);
        if (x > 0 && !seen[a - 1]) nb.push([a - 1, "l"]);
        if (y < n - 1 && !seen[a + n]) nb.push([a + n, "d"]);
        if (y > 0 && !seen[a - n]) nb.push([a - n, "u"]);
        if (!nb.length) { st.pop(); continue; }
        const pick = nb[rnd(0, nb.length - 1)], b = pick[0], k = pick[1];
        seen[b] = true;
        if (k === "r") wr[a] = false; else if (k === "l") wr[b] = false; else if (k === "d") wd[a] = false; else wd[b] = false;
        st.push(b);
      }
      this.wr = wr; this.wd = wd; this.p = 0; this.coins = new Set();
      while (this.coins.size < 3) this.coins.add(rnd(1, n * n - 2));
      show(`${bar()}<p><span class="pill">${t("lvl")} ${this.lvl}</span> <span class="pill">⭐ <span id="mst">${this.stars}</span></span></p>
        <canvas id="cv" width="300" height="300" style="background:#fff;border-radius:12px;max-width:100%"></canvas>` + pad("g_m") + back("home"));
      this.kd = e => { const m = keys[e.key]; if (m) { e.preventDefault(); this.move(m); } };
      document.addEventListener("keydown", this.kd);
      this.draw();
    },
    move(m) {
      const n = this.n, p = this.p, x = p % n, y = Math.floor(p / n);
      let q = p;
      if (m === "R" && x < n - 1 && !this.wr[p]) q = p + 1;
      if (m === "L" && x > 0 && !this.wr[p - 1]) q = p - 1;
      if (m === "D" && y < n - 1 && !this.wd[p]) q = p + n;
      if (m === "U" && y > 0 && !this.wd[p - n]) q = p - n;
      if (q === p) return;
      this.p = q;
      if (this.coins.delete(q)) { this.stars++; const el = document.getElementById("mst"); if (el) el.textContent = this.stars; }
      if (q === n * n - 1) {
        this.stop();
        return show(`${bar()}<h2>🎉 ${t("right")}</h2><p>⭐ ${this.stars}</p>
          <button class="big" data-a="g_n">${t("next")} ➡️</button>` + back("home"));
      }
      this.draw();
    },
    draw() {
      const c = document.getElementById("cv"); if (!c) return;
      const n = this.n, cs = 300 / n, x = c.getContext("2d");
      x.clearRect(0, 0, 300, 300);
      x.strokeStyle = "#1e3a8a"; x.lineWidth = 3; x.lineCap = "round";
      x.strokeRect(1.5, 1.5, 297, 297);
      x.beginPath();
      for (let i = 0; i < n * n; i++) {
        const cx = i % n, cy = Math.floor(i / n);
        if (this.wr[i] && cx < n - 1) { x.moveTo((cx + 1) * cs, cy * cs); x.lineTo((cx + 1) * cs, (cy + 1) * cs); }
        if (this.wd[i] && cy < n - 1) { x.moveTo(cx * cs, (cy + 1) * cs); x.lineTo((cx + 1) * cs, (cy + 1) * cs); }
      }
      x.stroke();
      x.textAlign = "center"; x.textBaseline = "middle"; x.font = Math.floor(cs * 0.6) + "px sans-serif";
      const put = (i, s) => x.fillText(s, (i % n + 0.5) * cs, (Math.floor(i / n) + 0.55) * cs);
      this.coins.forEach(i => put(i, "⭐"));
      put(n * n - 1, "🏁"); put(this.p, "🙂");
    },
    click(a, v) {
      if (a === "g_m") this.move(v);
      if (a === "g_n") { this.lvl++; this.begin(); }
    }
  });

  home();
})();