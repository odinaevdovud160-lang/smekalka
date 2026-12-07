(function () {
  const EXTRA = window.EXTRA;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  ["snk", "mz"].forEach(id => { const i = EXTRA.findIndex(g => g.id === id); if (i >= 0) EXTRA.splice(i, 1); });

  /* ---------- 🎯 Монстрики ---------- */
  EXTRA.push({
    id: "sht", icon: "🎯",
    name: { ru: "Монстрики", en: "Monsters", tg: "Ҳаюлоҳо" },
    stop() { clearInterval(this.tm); },
    start() {
      this.stop(); this.sc = 0; this.lv = 3; this.mu = 1; this.fl = null;
      show(`${bar()}<p><span class="pill" id="sq"></span></p>
        <p><span class="pill">⭐ <span id="ss">0</span></span> <span class="pill">×<span id="sm">1</span></span> <span class="pill">❤️ <span id="sl">3</span></span></p>
        <canvas id="cv" width="300" height="360" style="background:#ede9fe;border-radius:12px;max-width:100%;touch-action:manipulation"></canvas>` + back("home"));
      const c = document.getElementById("cv");
      c.onpointerdown = e => {
        const r = c.getBoundingClientRect();
        this.shoot((e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 360 / r.height);
      };
      this.round(); this.tm = setInterval(() => this.tick(), 30);
    },
    round() {
      const ops = this.sc < 5 ? ["+", "−"] : ["+", "−", "×"], op = ops[rnd(0, ops.length - 1)];
      let a = rnd(2, 9), b = rnd(2, 9);
      if (op === "−" && b > a) { const x = a; a = b; b = x; }
      this.ans = op === "+" ? a + b : op === "−" ? a - b : a * b;
      const vals = [this.ans];
      while (vals.length < 4) { const w = this.ans + rnd(-5, 5); if (w >= 0 && !vals.includes(w)) vals.push(w); }
      this.mon = shuf(vals).map((v, i) => ({ x: 37.5 + 75 * i, y: 20, v }));
      document.getElementById("sq").textContent = `${a} ${op} ${b} = ?`;
    },
    hud() {
      document.getElementById("ss").textContent = this.sc;
      document.getElementById("sm").textContent = this.mu;
      document.getElementById("sl").textContent = this.lv;
    },
    shoot(px, py) {
      const m = this.mon.find(m => Math.abs(px - m.x) < 36 && Math.abs(py - m.y) < 36);
      if (!m) return;
      this.fl = { x: m.x, y: m.y, t: 6 };
      if (m.v === this.ans) { this.sc += this.mu; this.mu = Math.min(5, this.mu + 1); }
      else { this.lv--; this.mu = 1; }
      if (this.lv <= 0) return this.end();
      this.round(); this.hud();
    },
    tick() {
      const v = 0.7 + this.sc * 0.015;
      this.mon.forEach(m => m.y += v);
      if (this.mon.some(m => m.y > 300)) {
        this.lv--; this.mu = 1;
        if (this.lv <= 0) return this.end();
        this.round(); this.hud();
      }
      this.draw();
    },
    draw() {
      const c = document.getElementById("cv"); if (!c) return;
      const x = c.getContext("2d"); x.clearRect(0, 0, 300, 360);
      x.textAlign = "center"; x.textBaseline = "middle";
      this.mon.forEach(m => {
        x.font = "30px sans-serif"; x.fillText("👾", m.x, m.y);
        x.fillStyle = "#fff"; x.fillRect(m.x - 20, m.y + 18, 40, 22);
        x.fillStyle = "#4c1d95"; x.font = "bold 18px sans-serif"; x.fillText(m.v, m.x, m.y + 30);
      });
      x.font = "34px sans-serif"; x.fillText("🤖", 150, 335);
      if (this.fl && this.fl.t-- > 0) {
        x.strokeStyle = "#f97316"; x.lineWidth = 4; x.beginPath(); x.moveTo(150, 318); x.lineTo(this.fl.x, this.fl.y); x.stroke();
      }
    },
    end() {
      this.stop();
      if (this.sc > (S.best.sht || 0)) S.best.sht = this.sc;
      save();
      show(`${bar()}<h2>🎯 ⭐ ${this.sc}</h2><p>🏆 ${t("best")}: ${S.best.sht}</p>
        <button class="big" data-a="x" data-v="sht">${t("again")}</button>` + back("home"));
    },
    click() {}
  });

  /* ---------- 😈 Осторожно, ловушки! ---------- */
  const JL = { ru: "ПРЫЖОК", en: "JUMP", tg: "ҶАҲИШ" };
  EXTRA.push({
    id: "trp", icon: "😈",
    name: { ru: "Осторожно, ловушки!", en: "Beware, traps!", tg: "Эҳтиёт, дом!" },
    TR: [{ t: "g", x: 250, w: 55 }, { t: "s", x: 400 }, { t: "s", x: 520, h: 1 }, { t: "d", x: 650 }, { t: "g", x: 780, w: 60 },
      { t: "s", x: 900, h: 1 }, { t: "s", x: 930, h: 1 }, { t: "d", x: 1050 }, { t: "g", x: 1150, w: 70 }, { t: "s", x: 1300 }, { t: "g", x: 1380, w: 50 }],
    stop() { clearInterval(this.tm); document.removeEventListener("keydown", this.kd); },
    start() {
      this.stop(); this.tries = 0;
      show(`${bar()}<p><span class="pill">💥 <span id="tr">0</span></span></p>
        <canvas id="cv" width="300" height="200" style="background:#bae6fd;border-radius:12px;max-width:100%;touch-action:manipulation"></canvas>
        <button class="big" id="jb" data-a="g_j">⬆️ ${JL[S.lang]}</button>` + back("home"));
      const jp = () => this.jump();
      document.getElementById("jb").onpointerdown = jp;
      document.getElementById("cv").onpointerdown = jp;
      this.kd = e => { if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); this.jump(); } };
      document.addEventListener("keydown", this.kd);
      this.reset(); this.tm = setInterval(() => this.tick(), 20);
    },
    reset() {
      this.px = 20; this.py = 160; this.vy = 0; this.dead = 0; this.og = true;
      this.tr = this.TR.map(o => Object.assign({}, o, { on: !o.h, by: -30, drop: false }));
      this.tries++;
      const el = document.getElementById("tr"); if (el) el.textContent = this.tries - 1;
    },
    jump() { if (this.og && !this.dead) this.vy = -7.5; },
    tick() {
      if (this.dead) { if (--this.dead === 0) this.reset(); return this.draw(); }
      const o = this.tr;
      this.px += 2.4;
      const onG = !o.some(g => g.t === "g" && this.px + 9 > g.x && this.px + 9 < g.x + g.w);
      this.vy += 0.45; this.py += this.vy;
      if (onG && this.py >= 160 && this.vy > 0) { this.py = 160; this.vy = 0; }
      this.og = onG && this.py >= 160;
      let hit = this.py > 240;
      o.forEach(k => {
        if (k.t === "s" && !k.on && this.px > k.x - 45) k.on = true;
        if (k.t === "d" && this.px > k.x - 55) k.drop = true;
        if (k.drop) k.by = Math.min(136, k.by + 7);
        if (k.t === "s" && k.on && this.px + 18 > k.x + 3 && this.px < k.x + 13 && this.py > 146) hit = true;
        if (k.t === "d" && this.px + 18 > k.x && this.px < k.x + 24 && this.py > k.by && this.py - 18 < k.by + 24) hit = true;
      });
      if (hit) { this.dead = 25; return this.draw(); }
      if (this.px >= 1500) return this.win();
      this.draw();
    },
    draw() {
      const c = document.getElementById("cv"); if (!c) return;
      const x = c.getContext("2d"), cam = this.px - 60;
      x.clearRect(0, 0, 300, 200);
      x.fillStyle = "#84cc16"; x.fillRect(0, 160, 300, 40);
      this.tr.forEach(k => {
        if (k.t === "g") { x.fillStyle = "#bae6fd"; x.fillRect(k.x - cam, 160, k.w, 40); }
        if (k.t === "s" && k.on) {
          x.fillStyle = "#475569"; x.beginPath(); x.moveTo(k.x - cam, 160); x.lineTo(k.x - cam + 8, 144); x.lineTo(k.x - cam + 16, 160); x.fill();
        }
        if (k.t === "d") { x.fillStyle = "#7c3aed"; x.fillRect(k.x - cam, k.by, 24, 24); }
      });
      x.textAlign = "center"; x.textBaseline = "middle"; x.font = "26px sans-serif";
      x.fillText("🏁", 1500 - cam, 146);
      x.font = "22px sans-serif";
      x.fillText(this.dead ? "💥" : "🙂", this.px - cam + 9, this.py - 10);
    },
    win() {
      this.stop();
      const k = this.tries - 1;
      if (!S.best.trp || k < S.best.trp) S.best.trp = k;
      save();
      show(`${bar()}<h2>🎉 ${t("right")}</h2><p>💥 ${k}</p><p>🏆 ${t("best")}: ${S.best.trp}</p>
        <button class="big" data-a="x" data-v="trp">${t("again")}</button>` + back("home"));
    },
    click() {}
  });

  /* ---------- 📖 Обучение у каждой игры ---------- */
  const I = {
    math: { ru: "Нажми на «?» в примере и набери нужное число кнопками внизу. Потом нажми «Проверить». Трудно? Используй подсказку 💡.",
      en: "Tap the \"?\" in the equation and type the right number with the buttons below. Then press Check. Stuck? Use a hint 💡.",
      tg: "Ба «?» пахш кун ва рақами дурустро бо тугмаҳо бинавис. Баъд «Санҷидан»-ро пахш кун. Душвор аст? Маслиҳат 💡 истифода бар." },
    mem: { ru: "Открывай по две карточки. Если картинки одинаковые, пара остаётся открытой. Найди все пары за как можно меньше ходов.",
      en: "Open two cards at a time. If the pictures match, the pair stays open. Find all pairs in as few moves as you can.",
      tg: "Ҳар дафъа ду корт кушо. Агар расмҳо яксон бошанд, ҷуфт кушода мемонад. Ҳамаи ҷуфтҳоро бо ҳаракатҳои камтар ёб." },
    spd: { ru: "У тебя 30 секунд. Выбирай правильный ответ на пример. Чем больше верных ответов, тем лучше рекорд.",
      en: "You have 30 seconds. Pick the right answer to each problem. The more correct answers, the better your record.",
      tg: "Ту 30 сония вақт дорӣ. Ҷавоби дурустро интихоб кун. Ҷавобҳои дурусти бештар — рекорди беҳтар." },
    clk: { ru: "Жми на большую кнопку! Каждые 50 нажатий дают бесплатную подсказку 💡.",
      en: "Tap the big button! Every 50 taps gives you a free hint 💡.",
      tg: "Ба тугмаи калон пахш кун! Ҳар 50 пахш як маслиҳати ройгон 💡 медиҳад." },
    seq: { ru: "Посмотри на числа и найди, какое число должно стоять следующим. Всего 10 заданий.",
      en: "Look at the numbers and find which number comes next. There are 10 questions.",
      tg: "Ба рақамҳо нигар ва рақами оянда чӣ мешавад, ёб. Ҳамагӣ 10 вазифа." },
    sch: { ru: "Находи числа (или буквы) по порядку, начиная с самого маленького. Нажимай как можно быстрее!",
      en: "Find the numbers (or letters) in order, starting from the smallest. Tap as fast as you can!",
      tg: "Рақамҳо (ё ҳарфҳо)-ро пай дар пай ёб, аз хурдтарин оғоз кун. Тезтар пахш кун!" },
    sdk: { ru: "Заполни пустые клетки цифрами 1–4. В каждой строке, столбце и жирном квадрате цифры не должны повторяться.",
      en: "Fill the empty cells with digits 1–4. No digit may repeat in any row, column or bold square.",
      tg: "Katакҳои холиро бо рақамҳои 1–4 пур кун. Дар ҳар сатр, сутун ва квадрати ғафс рақамҳо такрор намешаванд." },
    sht: { ru: "К роботу летят монстрики с числами. Нажми на монстра с правильным ответом, пока они не долетели! Верные ответы подряд дают множитель очков ×2, ×3…",
      en: "Monsters with numbers fly toward the robot. Tap the one with the right answer before they land! Correct answers in a row raise your score multiplier ×2, ×3…",
      tg: "Ҳаюлоҳо бо рақамҳо ба сӯи робот меоянд. Пеш аз расидан ба ҳаюлои ҷавоби дуруст пахш кун! Ҷавобҳои дурусти пай дар пай хол ×2, ×3… мекунанд." },
    trp: { ru: "Герой бежит сам. Нажимай «Прыжок», чтобы перепрыгивать ямы и колючки. Осторожно: ловушки появляются неожиданно!",
      en: "The hero runs by himself. Press Jump to hop over pits and spikes. Careful: traps appear suddenly!",
      tg: "Қаҳрамон худаш медавад. «Ҷаҳиш»-ро пахш кун, то аз чоҳҳо ва хорҳо гузарӣ. Эҳтиёт: домҳо ногаҳон пайдо мешаванд!" }
  };
  const L = {
    ru: { go: "Играть", skip: "Больше не показывать", reset: "Показать обучение снова" },
    en: { go: "Play", skip: "Don't show again", reset: "Show tutorials again" },
    tg: { go: "Бозӣ", skip: "Дигар нишон надеҳ", reset: "Омӯзишро боз нишон деҳ" }
  };
  const ID = { math: "math", gmem: "mem", gspd: "spd", clk: "clk" };
  S.seen = S.seen || {};
  const ses = new Set();
  let pend = null;
  const prev = root.onclick;
  root.onclick = e => {
    const b = e.target.closest("button");
    if (b && !b.disabled) {
      const a = b.dataset.a, v = b.dataset.v;
      if (a === "i_go" || a === "i_skip") {
        if (a === "i_skip") { S.seen[pend.id] = 1; save(); }
        const p = pend; pend = null;
        return prev({ target: { closest: () => ({ dataset: { a: p.a, v: p.v }, disabled: false }) } });
      }
      if (a === "i_reset") { S.seen = {}; ses.clear(); save(); return home(); }
      const id = a === "x" ? v : ID[a];
      if (id && I[id] && !S.seen[id] && !ses.has(id)) {
        ses.add(id); pend = { id, a, v };
        const g = EXTRA.find(g => g.id === id);
        const title = g ? g.icon + " " + g.name[S.lang] : { math: "➕ " + t("math"), mem: "🃏 " + t("pair"), spd: "⚡ " + t("spd"), clk: "👆 " + t("clk") }[id];
        return show(`<h2>${title}</h2><div class="card"><p style="font-size:18px">${I[id][S.lang]}</p></div>
          <button class="big" data-a="i_go">▶️ ${L[S.lang].go}</button>
          <button data-a="i_skip">⏭️ ${L[S.lang].skip}</button>` + back("home"));
      }
    }
    prev(e);
  };
  const h0 = home;
  home = function () {
    h0();
    root.insertAdjacentHTML("beforeend", `<p><button data-a="i_reset" style="font-size:13px;padding:6px 12px">🔄 ${L[S.lang].reset}</button></p>`);
  };

  home();
})();