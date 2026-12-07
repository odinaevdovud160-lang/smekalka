(function () {
  const EXTRA = window.EXTRA;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const TXT = {
    ru: "Сверху написан пример. Лови корзинкой число с правильным ответом: двигай корзинку пальцем или кнопками. Неверное число или пропущенный ответ отнимает жизнь ❤️.",
    en: "A problem is shown at the top. Catch the number with the right answer in the basket: move it with your finger or the buttons. A wrong number or a missed answer costs a life ❤️.",
    tg: "Дар боло мисол навишта шудааст. Рақами ҷавоби дурустро бо сабад бигир: сабадро бо ангушт ё тугмаҳо ҳаракат деҳ. Рақами нодуруст ё ҷавоби гузашта як ҷон ❤️ мегирад."
  };
  const LB = {
    ru: { go: "Играть", skip: "Больше не показывать" },
    en: { go: "Play", skip: "Don't show again" },
    tg: { go: "Бозӣ", skip: "Дигар нишон надеҳ" }
  };

  EXTRA.push({
    id: "cat", icon: "🧺",
    name: { ru: "Лови числа", en: "Catch the numbers", tg: "Рақамҳоро бигир" },
    stop() {
      clearInterval(this.tm);
      document.removeEventListener("keydown", this.kd);
      document.removeEventListener("keyup", this.ku);
    },
    start() {
      this.stop(); S.seen = S.seen || {};
      if (!S.seen.cat && !this.shown) { this.shown = true; return this.intro(); }
      this.run();
    },
    intro() {
      show(`<h2>🧺 ${this.name[S.lang]}</h2><div class="card"><p style="font-size:18px">${TXT[S.lang]}</p></div>
        <button class="big" data-a="g_go">▶️ ${LB[S.lang].go}</button>
        <button data-a="g_skip">⏭️ ${LB[S.lang].skip}</button>` + back("home"));
    },
    run() {
      this.sc = 0; this.lv = 3; this.bx = 150; this.dir = 0;
      show(`${bar()}<p><span class="pill" id="sq"></span></p>
        <p><span class="pill">⭐ <span id="ss">0</span></span> <span class="pill">❤️ <span id="sl">3</span></span></p>
        <canvas id="cv" width="300" height="360" style="background:#ecfccb;border-radius:12px;max-width:100%;touch-action:none"></canvas>
        <div style="display:flex;gap:12px;justify-content:center">
          <button id="bl" data-a="g_mv" style="padding:14px 34px;font-size:22px">⬅️</button>
          <button id="br" data-a="g_mv" style="padding:14px 34px;font-size:22px">➡️</button></div>` + back("home"));
      const c = document.getElementById("cv");
      const mv = e => { const r = c.getBoundingClientRect(); this.bx = Math.max(30, Math.min(270, (e.clientX - r.left) * 300 / r.width)); };
      c.onpointerdown = mv;
      c.onpointermove = e => { if (e.buttons || e.pointerType === "touch") mv(e); };
      const hold = (id, d) => {
        const b = document.getElementById(id);
        b.onpointerdown = () => { this.dir = d; };
        b.onpointerup = b.onpointerleave = b.onpointercancel = () => { this.dir = 0; };
      };
      hold("bl", -1); hold("br", 1);
      this.kd = e => { if (e.key === "ArrowLeft") this.dir = -1; if (e.key === "ArrowRight") this.dir = 1; };
      this.ku = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.dir = 0; };
      document.addEventListener("keydown", this.kd);
      document.addEventListener("keyup", this.ku);
      this.round();
      this.tm = setInterval(() => this.tick(), 30);
    },
    round() {
      const ops = this.sc < 5 ? ["+", "−"] : ["+", "−", "×"], op = ops[rnd(0, ops.length - 1)];
      let a = rnd(2, 9), b = rnd(2, 9);
      if (op === "−" && b > a) { const x = a; a = b; b = x; }
      this.ans = op === "+" ? a + b : op === "−" ? a - b : a * b;
      const vals = [this.ans];
      while (vals.length < 4) { const w = this.ans + rnd(-5, 5); if (w >= 0 && !vals.includes(w)) vals.push(w); }
      this.it = shuf(vals).map((v, i) => ({ x: rnd(30, 270), y: -i * 95, v }));
      document.getElementById("sq").textContent = `${a} ${op} ${b} = ?`;
    },
    tick() {
      this.bx = Math.max(30, Math.min(270, this.bx + this.dir * 6));
      const v = 1.6 + this.sc * 0.04; let done = false;
      this.it = this.it.filter(m => {
        m.y += v;
        if (m.y > 305 && m.y < 350 && Math.abs(m.x - this.bx) < 38) {
          if (m.v === this.ans) { this.sc++; done = true; } else this.lv--;
          return false;
        }
        if (m.y >= 350) { if (m.v === this.ans) { this.lv--; done = true; } return false; }
        return true;
      });
      if (this.lv <= 0) return this.end();
      if (done) this.round();
      document.getElementById("ss").textContent = this.sc;
      document.getElementById("sl").textContent = this.lv;
      this.draw();
    },
    draw() {
      const c = document.getElementById("cv"); if (!c) return;
      const x = c.getContext("2d"); x.clearRect(0, 0, 300, 360);
      x.textAlign = "center"; x.textBaseline = "middle";
      this.it.forEach(m => {
        x.fillStyle = "#fde047"; x.beginPath(); x.arc(m.x, m.y, 22, 0, 6.3); x.fill();
        x.fillStyle = "#78350f"; x.font = "bold 20px sans-serif"; x.fillText(m.v, m.x, m.y + 1);
      });
      x.font = "42px sans-serif"; x.fillText("🧺", this.bx, 335);
    },
    end() {
      this.stop();
      if (this.sc > (S.best.cat || 0)) S.best.cat = this.sc;
      save();
      show(`${bar()}<h2>🧺 ⭐ ${this.sc}</h2><p>🏆 ${t("best")}: ${S.best.cat}</p>
        <button class="big" data-a="x" data-v="cat">${t("again")}</button>` + back("home"));
    },
    click(a) {
      if (a === "g_go") this.run();
      if (a === "g_skip") { S.seen.cat = 1; save(); this.run(); }
    }
  });

  home();
})();