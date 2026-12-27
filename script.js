(function(){
  "use strict";
  var DEMO_PASSWORD = "aurora2026";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ céu em canvas ============ */
  var canvas = document.getElementById("sky");
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  var PALETTES = {
    verde:   ["rgba(62,230,168,", "rgba(56,189,248,", "rgba(167,139,250,"],
    violeta: ["rgba(167,139,250,", "rgba(244,114,182,", "rgba(56,189,248,"],
    azul:    ["rgba(56,189,248,", "rgba(129,140,248,", "rgba(62,230,168,"]
  };
  var STORM = ["rgba(255,60,90,", "rgba(255,110,80,", "rgba(190,30,70,"];
  var FESTA = ["rgba(62,230,168,", "rgba(244,114,182,", "rgba(56,189,248,", "rgba(251,191,36,"];

  var paletteName = "verde";
  var mode = "idle";            // idle | storm | success
  var energy = 0;               // sobe ao digitar, decai sozinha
  var flood = 0;                // 0..1 inundação de cor no sucesso
  var t = 0;

  var stars = [], snow = [], pulses = [], bursts = [], meteors = [];

  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
  }
  function seed(){
    stars = []; snow = [];
    var nStars = Math.min(240, Math.floor(W * H / 6500));
    for (var i = 0; i < nStars; i++){
      stars.push({ x: Math.random()*W, y: Math.random()*H*0.72,
        r: Math.random()*1.4 + .3, p: Math.random()*Math.PI*2, s: .4 + Math.random()*1.4 });
    }
    var nSnow = reduced ? 0 : Math.min(130, Math.floor(W / 9));
    for (var j = 0; j < nSnow; j++){
      snow.push({ x: Math.random()*W, y: Math.random()*H,
        r: Math.random()*2.1 + .7, vy: .35 + Math.random()*.9,
        sway: Math.random()*Math.PI*2, vs: .4 + Math.random()*.9 });
    }
  }
  window.addEventListener("resize", resize);
  resize();

  function currentPalette(){
    if (mode === "storm") return STORM;
    if (mode === "success") return FESTA;
    return PALETTES[paletteName];
  }

  function drawAurora(){
    var colors = currentPalette();
    var boost = 1 + energy * 1.5 + flood * 1.6;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var layer = 0; layer < 4; layer++){
      var baseY = H * (0.10 + layer * 0.075);
      var amp = (26 + layer * 15) * boost;
      var len = (110 + layer * 55) * (1 + flood * .7);
      var speed = t * (0.00035 + layer * 0.00012) * (mode === "storm" ? 2.6 : 1);
      var col = colors[layer % colors.length];
      var alpha = (0.30 - layer * 0.045) * (1 + energy * .9 + flood * .8);
      if (mode === "storm") alpha *= 1.25;

      var grad = ctx.createLinearGradient(0, baseY - amp, 0, baseY + len);
      grad.addColorStop(0, col + "0)");
      grad.addColorStop(0.25, col + Math.min(alpha, .85).toFixed(3) + ")");
      grad.addColorStop(1, col + "0)");
      ctx.fillStyle = grad;

      ctx.beginPath();
      var step = Math.max(14, W / 70);
      for (var x = -40; x <= W + 40; x += step){
        var y = baseY
          + Math.sin(x * 0.0038 + speed * 6 + layer * 1.7) * amp
          + Math.sin(x * 0.0016 - speed * 3.4 + layer) * amp * 0.7;
        if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (var x2 = W + 40; x2 >= -40; x2 -= step){
        var y2 = baseY + len
          + Math.sin(x2 * 0.0038 + speed * 6 + layer * 1.7) * amp
          + Math.sin(x2 * 0.0016 - speed * 3.4 + layer) * amp * 0.7;
        ctx.lineTo(x2, y2);
      }
      ctx.closePath();
      ctx.fill();

      /* raios verticais da cortina */
      ctx.globalAlpha = 0.10 + energy * 0.12 + flood * 0.14;
      ctx.strokeStyle = col + "1)";
      ctx.lineWidth = 1.4;
      for (var rx = 0; rx < W; rx += 26){
        var topY = baseY + Math.sin(rx * 0.0038 + speed * 6 + layer * 1.7) * amp
                 + Math.sin(rx * 0.0016 - speed * 3.4 + layer) * amp * 0.7;
        var wob = Math.sin(t * 0.0016 + rx * 0.02 + layer * 2) * 10;
        ctx.beginPath();
        ctx.moveTo(rx + wob, topY);
        ctx.lineTo(rx + wob * 1.6, topY + len * 0.92);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function frame(now){
    t = now;
    ctx.clearRect(0, 0, W, H);

    /* estrelas */
    for (var i = 0; i < stars.length; i++){
      var s = stars[i];
      var tw = .45 + .55 * Math.abs(Math.sin(t * 0.001 * s.s + s.p));
      ctx.globalAlpha = tw * (mode === "storm" ? .35 : .95);
      ctx.fillStyle = "#eaf6ff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* lua */
    var mx = W * 0.86, my = H * 0.14;
    var moonGrad = ctx.createRadialGradient(mx, my, 4, mx, my, 90);
    moonGrad.addColorStop(0, "rgba(240,248,255,.9)");
    moonGrad.addColorStop(0.28, "rgba(210,232,255,.28)");
    moonGrad.addColorStop(1, "rgba(210,232,255,0)");
    ctx.fillStyle = moonGrad;
    ctx.beginPath(); ctx.arc(mx, my, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2f8ff";
    ctx.beginPath(); ctx.arc(mx, my, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(190,215,240,.5)";
    ctx.beginPath(); ctx.arc(mx - 8, my - 5, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 7, my + 8, 3.6, 0, Math.PI * 2); ctx.fill();

    drawAurora();

    /* estrelas cadentes */
    if (!reduced && mode !== "storm" && Math.random() < 0.0035 && meteors.length < 2){
      meteors.push({ x: W * (0.25 + Math.random() * 0.65), y: H * Math.random() * 0.3,
        vx: -(5 + Math.random() * 4), vy: 3 + Math.random() * 2, life: 1 });
    }
    meteors = meteors.filter(function(m){ return m.life > 0; });
    meteors.forEach(function(m){
      m.x += m.vx; m.y += m.vy; m.life -= 0.016;
      var g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
      g.addColorStop(0, "rgba(255,255,255," + (0.9 * m.life) + ")");
      g.addColorStop(1, "rgba(160,220,255,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); ctx.stroke();
    });

    /* pulsos das teclas subindo ao céu */
    pulses = pulses.filter(function(p){ return p.life > 0 && p.y > -30; });
    pulses.forEach(function(p){
      p.y -= p.vy; p.x += Math.sin(t * 0.004 + p.seed) * 1.1; p.life -= 0.008;
      var r = p.r * (1 + (1 - p.life) * 1.6);
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
      g.addColorStop(0, p.color + (0.85 * p.life) + ")");
      g.addColorStop(1, p.color + "0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + (0.9 * p.life) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(r * .45, .8), 0, Math.PI * 2); ctx.fill();
    });

    /* explosão de cor do sucesso */
    bursts = bursts.filter(function(b){ return b.life > 0; });
    bursts.forEach(function(b){
      b.x += b.vx; b.y += b.vy; b.vy += 0.035; b.vx *= 0.99; b.life -= 0.009;
      ctx.globalAlpha = Math.max(b.life, 0);
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    /* neve (ou chuva vermelha na tempestade) */
    snow.forEach(function(f){
      f.sway += 0.01 * f.vs;
      f.y += f.vy * (mode === "storm" ? 5.5 : 1);
      f.x += Math.sin(f.sway) * .5 + (mode === "storm" ? 2.2 : 0);
      if (f.y > H + 6){ f.y = -6; f.x = Math.random() * W; }
      if (f.x > W + 6) f.x = -6;
      if (mode === "storm"){
        ctx.strokeStyle = "rgba(255,120,140,.55)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - 4, f.y - 14); ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(240,248,255,.85)";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
    });

    energy *= 0.985;
    if (mode === "success" && flood < 1) flood = Math.min(1, flood + 0.012);
    if (mode !== "success" && flood > 0) flood = Math.max(0, flood - 0.02);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function spawnPulse(fromEl){
    if (reduced) return;
    var rect = fromEl.getBoundingClientRect();
    var colors = currentPalette();
    for (var i = 0; i < 5; i++){
      pulses.push({
        x: rect.left + rect.width * (0.25 + Math.random() * 0.5),
        y: rect.top + rect.height / 2,
        vy: 2.4 + Math.random() * 2.6,
        r: 2.2 + Math.random() * 2.6,
        life: 1, seed: Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    energy = Math.min(1, energy + 0.34);
  }

  function celebrate(){
    if (reduced) return;
    var card = document.getElementById("card").getBoundingClientRect();
    var cx = card.left + card.width / 2, cy = card.top + 90;
    var cols = ["#3ee6a8", "#38bdf8", "#f472b6", "#fbbf24", "#a78bfa", "#ffffff"];
    for (var i = 0; i < 150; i++){
      var ang = Math.random() * Math.PI * 2, sp = 1.6 + Math.random() * 6.4;
      bursts.push({ x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2.4,
        r: 1.6 + Math.random() * 3.2, life: .75 + Math.random() * .5,
        color: cols[Math.floor(Math.random() * cols.length)] });
    }
    /* segunda onda subindo das montanhas */
    for (var j = 0; j < 70; j++){
      pulses.push({ x: Math.random() * W, y: H * (0.72 + Math.random() * 0.2),
        vy: 2 + Math.random() * 3.4, r: 2.4 + Math.random() * 3, life: 1,
        seed: Math.random() * 10, color: FESTA[Math.floor(Math.random() * FESTA.length)] });
    }
  }

  /* relâmpagos da tempestade */
  var flash = document.getElementById("flash");
  var stormTimer = null;
  function startStormFx(){
    stopStormFx();
    var strike = function(){
      if (mode !== "storm") return;
      flash.style.transition = "none"; flash.style.opacity = "0.34";
      setTimeout(function(){
        flash.style.transition = "opacity .45s"; flash.style.opacity = "0";
      }, 70);
      stormTimer = setTimeout(strike, 650 + Math.random() * 1500);
    };
    stormTimer = setTimeout(strike, 180);
  }
  function stopStormFx(){
    if (stormTimer) clearTimeout(stormTimer);
    stormTimer = null; flash.style.opacity = "0";
  }

  /* ============ formulário ============ */
  var form = document.getElementById("form");
  var email = document.getElementById("email");
  var password = document.getElementById("password");
  var remember = document.getElementById("remember");
  var msg = document.getElementById("msg");
  var card = document.getElementById("card");
  var submitBtn = document.getElementById("submitBtn");
  var submitLabel = document.getElementById("submitLabel");
  var attempts = 0;

  function showMsg(kind, text){
    msg.className = "msg show " + kind;
    msg.textContent = text;
  }
  function hideMsg(){ msg.className = "msg"; msg.textContent = ""; }

  function setFieldError(fieldId, hintId, text){
    var field = document.getElementById(fieldId);
    var hint = document.getElementById(hintId);
    if (text){ field.classList.add("invalid"); hint.textContent = text; hint.className = "hint err"; hint.hidden = false; }
    else { field.classList.remove("invalid"); hint.textContent = ""; hint.hidden = true; }
  }
  function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }

  [email, password].forEach(function(input){
    input.addEventListener("input", function(){
      spawnPulse(input);
      if (mode === "storm"){ mode = "idle"; document.body.classList.remove("storm"); stopStormFx(); }
      hideMsg();
      setFieldError(input === email ? "fieldEmail" : "fieldPw",
                    input === email ? "emailHint" : "pwHint", "");
    });
    input.addEventListener("focus", function(){ spawnPulse(input); });
  });

  /* força da senha */
  var bars = document.querySelectorAll(".meter .bars i");
  var meterLabel = document.getElementById("meterLabel");
  password.addEventListener("input", function(){
    var v = password.value, score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 10) score++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
    if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) score++;
    if (v && score === 0) score = 1;
    var labels = ["—", "Fraca", "Média", "Boa", "Forte"];
    bars.forEach(function(bar, i){
      bar.className = i < score ? "on" + score : "";
    });
    meterLabel.textContent = labels[score];
  });

  /* caps lock */
  var caps = document.getElementById("caps");
  password.addEventListener("keyup", function(e){
    if (e.getModifierState) caps.classList.toggle("on", e.getModifierState("CapsLock"));
  });
  password.addEventListener("blur", function(){ caps.classList.remove("on"); });

  /* mostrar / ocultar senha */
  var togglePw = document.getElementById("togglePw");
  togglePw.addEventListener("click", function(){
    var showing = password.type === "text";
    password.type = showing ? "password" : "text";
    document.getElementById("eyeOpen").style.display = showing ? "" : "none";
    document.getElementById("eyeClosed").style.display = showing ? "none" : "";
    togglePw.setAttribute("aria-pressed", String(!showing));
    togglePw.setAttribute("aria-label", showing ? "Mostrar senha" : "Ocultar senha");
    password.focus();
  });

  /* paletas da aurora */
  document.querySelectorAll(".chip[data-palette]").forEach(function(chip){
    chip.addEventListener("click", function(){
      paletteName = chip.getAttribute("data-palette");
      document.querySelectorAll(".chip[data-palette]").forEach(function(c){
        c.setAttribute("aria-pressed", String(c === chip));
      });
      energy = Math.min(1, energy + 0.8);
      spawnPulse(chip);
    });
  });

  /* preencher demonstração */
  document.getElementById("fillDemo").addEventListener("click", function(){
    email.value = "demo@exemplo.com";
    password.value = DEMO_PASSWORD;
    password.dispatchEvent(new Event("input"));
    email.dispatchEvent(new Event("input"));
    hideMsg();
    showMsg("info", "Dados de demonstração preenchidos. Agora toque em Entrar e veja o céu.");
    submitBtn.focus();
  });

  /* esqueci a senha */
  document.getElementById("forgot").addEventListener("click", function(){
    if (!validEmail(email.value)){
      setFieldError("fieldEmail", "emailHint", "Digite seu e-mail acima para receber o link de recuperação.");
      email.focus();
      return;
    }
    setFieldError("fieldEmail", "emailHint", "");
    showMsg("info", "Se houver uma conta com " + email.value.trim() +
      ", enviaremos um link para redefinir a senha. (Demonstração — nenhum e-mail é enviado de verdade.)");
    spawnPulse(email);
  });

  document.getElementById("signup").addEventListener("click", function(){
    showMsg("info", "Esta é a tela de login de demonstração. Na versão real, aqui abriria o cadastro de nova conta.");
    spawnPulse(this);
  });

  /* enviar */
  form.addEventListener("submit", function(e){
    e.preventDefault();
    hideMsg();
    var ok = true;
    if (!validEmail(email.value)){
      setFieldError("fieldEmail", "emailHint", "Digite um e-mail válido, por exemplo voce@exemplo.com.");
      ok = false;
    }
    if (!password.value){
      setFieldError("fieldPw", "pwHint", "Digite sua senha para continuar.");
      ok = false;
    }
    if (!ok){
      (validEmail(email.value) ? password : email).focus();
      card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add("loading");
    submitLabel.textContent = "Conferindo sob a aurora…";
    energy = 1;

    setTimeout(function(){
      submitBtn.disabled = false;
      submitBtn.classList.remove("loading");
      submitLabel.textContent = "Entrar";

      if (password.value === DEMO_PASSWORD){
        attempts = 0;
        mode = "success";
        document.body.classList.remove("storm");
        document.body.classList.add("success");
        stopStormFx();
        document.getElementById("whoEmail").textContent = email.value.trim();
        document.getElementById("whoRemember").textContent =
          remember.checked ? " · sessão lembrada neste aparelho" : "";
        document.getElementById("loginView").style.display = "none";
        document.getElementById("successView").classList.add("show");
        celebrate();
        setTimeout(celebrate, 650);
      } else {
        attempts++;
        mode = "storm";
        document.body.classList.add("storm");
        document.body.classList.remove("success");
        startStormFx();
        card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
        setFieldError("fieldPw", "pwHint", "Senha incorreta para este e-mail.");
        var extra = attempts >= 2
          ? " Dica da demonstração: a senha certa é aurora2026."
          : " Confira e tente de novo — a tempestade passa ao digitar.";
        showMsg("error", "Senha errada: uma tempestade vermelha tomou o céu." + extra);
        password.select();
      }
    }, 950);
  });

  function resetToLogin(){
    mode = "idle";
    document.body.classList.remove("success", "storm");
    stopStormFx();
    document.getElementById("successView").classList.remove("show");
    document.getElementById("loginView").style.display = "";
    password.value = "";
    password.dispatchEvent(new Event("input"));
    hideMsg();
    email.focus();
  }
  document.getElementById("backBtn").addEventListener("click", resetToLogin);
  document.getElementById("exploreBtn").addEventListener("click", function(){
    celebrate();
    showMsg("info", "");
    hideMsg();
    this.textContent = "Aproveite a aurora ✦";
    var btn = this;
    setTimeout(function(){ btn.textContent = "Continuar explorando"; }, 2200);
  });
})();
