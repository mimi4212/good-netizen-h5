(function () {
  'use strict';

  var C = window.H5_CONTENT;
  var Sound = window.H5Audio;
  var Poster = window.H5Poster;

  var stage = document.getElementById('stage');
  var hud = document.getElementById('hud');
  var progressBar = document.getElementById('progressBar');
  var hudLevel = document.getElementById('hudLevel');
  var hudScoreVal = document.getElementById('hudScoreVal');
  var soundBtn = document.getElementById('soundBtn');
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var RING_R = 58;
  var RING_C = 2 * Math.PI * RING_R;

  var screens = {};
  Array.prototype.forEach.call(stage.querySelectorAll('.screen'), function (s) {
    screens[s.dataset.screen] = s;
  });

  var state = {
    screen: 'cover',
    level: -1,
    scores: [null, null, null, null, null],
    l3: {},
    l4: { album: false, location: false, contacts: false, sms: false, mic: false },
    l5: {},
    posterUrl: '',
    timerId: null,
    lineTimers: []
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  /* ================= 导航与 HUD ================= */
  function totalScore() {
    return state.scores.reduce(function (sum, v) { return sum + (v || 0); }, 0);
  }

  function updateHud(bump) {
    var inLevel = state.screen.length === 2 && state.screen.charAt(0) === 'l';
    hud.classList.toggle('is-hidden', !inLevel);
    hud.setAttribute('aria-hidden', inLevel ? 'false' : 'true');
    if (!inLevel) return;

    var lv = Number(state.screen.charAt(1)) - 1;
    state.level = lv;
    hudLevel.textContent = '第 ' + (lv + 1) + ' / ' + C.levels.length + ' 关';
    hudScoreVal.textContent = String(totalScore());

    var done = 0;
    for (var i = 0; i < state.scores.length; i++) {
      if (state.scores[i] !== null) done++;
    }
    progressBar.style.width = (done / C.levels.length * 100) + '%';

    if (bump) {
      hudScoreVal.classList.remove('is-bump');
      void hudScoreVal.offsetWidth;
      hudScoreVal.classList.add('is-bump');
    }
  }

  function go(name) {
    var target = screens[name];
    if (!target || name === state.screen) return;
    stopCall();
    if (screens[state.screen]) screens[state.screen].classList.remove('is-active');
    state.screen = name;
    target.classList.add('is-active');
    target.scrollTop = 0;
    updateHud();
    syncFx();
    if (name === 'l2') startCall();
    if (name === 'result') showResult();
  }

  function nextLevel() {
    if (state.level < 0) return;
    if (state.level < C.levels.length - 1) go('l' + (state.level + 2));
    else go('result');
  }

  function finishLevel(i, score) {
    state.scores[i] = score;
    updateHud(true);
    if (score >= C.levels[i].max) Sound.play('ok');
    else if (score > 0) Sound.play('pop');
    else Sound.play('bad');
  }

  function showFeedback(sec, ok, title, text, tip) {
    var fb = $('[data-role="feedback"]', sec);
    fb.innerHTML =
      '<div class="feedback-card ' + (ok ? 'ok' : 'bad') + '">' +
      '<span class="fb-icon">' + (ok ? '✓' : '!') + '</span>' +
      '<div><strong>' + title + '</strong><p>' + text + '</p>' +
      (tip ? '<p class="fb-tip">' + tip + '</p>' : '') +
      '</div></div>';
    fb.hidden = false;
  }

  /* ================= 第一关 · 谣言迷雾 ================= */
  var L1 = {
    forward: {
      ok: false, score: 0,
      title: '好心转发，却帮了倒忙 +0',
      text: '你把消息转进了班级群，几分钟后群里炸开了锅。辅导员紧急辟谣：这是两年前的旧谣，自来水公司从未发布停水通知。',
      tip: '转发前多问一句：谁说的？有官方来源吗？'
    },
    verify: {
      ok: true, score: 20,
      title: '先核实，再做决定 +20',
      text: '你点开市自来水公司公众号，最新公告写着：网传“全市停水三天”为旧谣新传，请勿轻信。你把辟谣链接转回家族群，二舅默默撤回了消息。',
      tip: '查证认准官方账号、官方网站，别把“群里说的”当依据。'
    }
  };

  function handleL1(btn) {
    var sec = screens.l1;
    var choices = $('[data-role="l1-choices"]', sec);
    if (btn.dataset.act === 'verify') {
      Sound.play('pop');
      choices.hidden = true;
      $('[data-role="l1-verify"]', sec).hidden = false;
      return;
    }
    $all('.choice', choices).forEach(function (c) {
      c.disabled = true;
      c.classList.add(c === btn ? 'is-bad' : 'is-dim');
    });
    var d = L1.forward;
    finishLevel(0, d.score);
    showFeedback(sec, false, d.title, d.text, d.tip);
    $('[data-role="next"]', sec).hidden = false;
  }

  function handleChannel(btn) {
    var sec = screens.l1;
    var panel = $('[data-role="l1-verify"]', sec);
    var hint = $('[data-role="l1-hint"]', sec);
    if (btn.dataset.ok === '1') {
      $all('.channel', panel).forEach(function (c) {
        c.disabled = true;
        c.classList.add(c === btn ? 'is-ok' : 'is-dim');
      });
      hint.textContent = '已核实：该消息为两年前的旧谣，官方已辟谣。';
      hint.classList.add('is-ok');
      var d = L1.verify;
      finishLevel(0, d.score);
      showFeedback(sec, true, d.title, d.text, d.tip);
      $('[data-role="next"]', sec).hidden = false;
    } else {
      btn.classList.add('is-bad');
      hint.classList.remove('is-ok');
      hint.textContent = '业主群里传的正是这条消息本身，不能当依据。换一个官方渠道试试。';
      Sound.play('bad');
      setTimeout(function () { btn.classList.remove('is-bad'); }, 360);
    }
  }

  /* ================= 第二关 · 诈骗来电 ================= */
  var L2 = {
    code: {
      ok: false, score: 0,
      title: '验证码一给，钱包就空 +0',
      text: '几分钟后，你的支付账户在异地登录，绑定的银行卡被转走 3000 元。真正的客服永远不会向你索要短信验证码。',
      tip: '验证码相当于临时密码，任何人索要都要拒绝。'
    },
    wechat: {
      ok: false, score: 0,
      title: '脱离官方平台，正中圈套 +0',
      text: '对方发来一个“退款链接”，要求你填写银行卡号和密码。你填完后，卡里的钱被分批转走，随后被对方拉黑。',
      tip: '办理业务只走 App 内官方入口，不点陌生链接、不私下加好友。'
    },
    hangup: {
      ok: true, score: 20,
      title: '挂断 + 官方核实，教科书式应对 +20',
      text: '你挂断电话，打开 App 内的官方客服核实：平台不会以“取消会员”为由索要验证码，更没有所谓的自动扣费。你顺手举报了这个号码。',
      tip: '遇到“客服”来电，先挂断，再通过官方 App 或官方热线回拨核实。'
    }
  };

  function startCall() {
    stopCall();
    var sec = screens.l2;
    var lines = $all('.call-line', sec);
    var timerEl = document.getElementById('callTimer');
    var secs = 0;
    timerEl.textContent = '00:00';
    state.timerId = setInterval(function () {
      secs++;
      timerEl.textContent = pad2(Math.floor(secs / 60)) + ':' + pad2(secs % 60);
    }, 1000);
    lines.forEach(function (line, i) {
      state.lineTimers.push(setTimeout(function () {
        line.classList.add('is-on');
        if (i === lines.length - 1) Sound.play('pop');
      }, 350 + i * 1300));
    });
  }

  function stopCall() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
    state.lineTimers.forEach(clearTimeout);
    state.lineTimers = [];
  }

  function handleL2(btn) {
    var sec = screens.l2;
    var d = L2[btn.dataset.act];
    if (!d) return;
    stopCall();
    $all('.call-line', sec).forEach(function (l) { l.classList.add('is-on'); });
    $all('[data-role="l2-choices"] .choice', sec).forEach(function (c) {
      c.disabled = true;
      c.classList.add(c === btn ? (d.ok ? 'is-ok' : 'is-bad') : 'is-dim');
    });
    finishLevel(1, d.score);
    showFeedback(sec, d.ok, d.title, d.text, d.tip);
    $('[data-role="next"]', sec).hidden = false;
  }

  /* ================= 第三关 · 键盘风暴 ================= */
  function toggleCheck(btn) {
    var sec = screens.l3;
    var on = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', on ? 'false' : 'true');
    Sound.play('click');
    $('[data-role="l3-submit"]', sec).disabled = !$('.check[aria-pressed="true"]', sec);
  }

  function submitL3(btn) {
    var sec = screens.l3;
    var picked = {};
    $all('.check', sec).forEach(function (c) {
      if (c.getAttribute('aria-pressed') === 'true') picked[c.dataset.k] = true;
    });
    var keys = Object.keys(picked);
    if (!keys.length) return;

    var correct = C.l3.correct;
    var good = keys.filter(function (k) { return correct.indexOf(k) >= 0; }).length;
    var score = Math.max(0, Math.min(20, good * C.l3.each - (keys.length - good) * C.l3.each));

    $all('.check', sec).forEach(function (c) {
      c.disabled = true;
      var k = c.dataset.k;
      if (correct.indexOf(k) >= 0) c.classList.add('is-correct');
      else if (picked[k]) c.classList.add('is-wrong');
      else c.classList.add('is-dim');
    });
    btn.hidden = true;
    finishLevel(2, score);

    var ok = score > 0;
    var title = score === 20 ? '不围观、不转发，你站对了边 +20'
      : (score > 0 ? '方向对了，但还不够完整 +' + score : '跟着起哄，你也成了伤害的一部分 +0');
    var text = '未经同意传播他人照片、配上调侃文字做成表情包，可能侵犯肖像权、名誉权；在群里起哄、转发会加重伤害，情节严重的还可能构成网络欺凌。';
    var tip = '遇到身边人被网暴：不围观、不转发，私下关心，必要时陪同告诉老师或辅导员。';
    showFeedback(sec, ok, title, text, tip);
    $('[data-role="next"]', sec).hidden = false;
  }

  /* ================= 第四关 · 隐私迷宫 ================= */
  function toggleSwitch(btn) {
    var row = btn.closest('.perm');
    var on = btn.getAttribute('aria-checked') === 'true';
    state.l4[row.dataset.k] = !on;
    btn.setAttribute('aria-checked', on ? 'false' : 'true');
    Sound.play('click');
  }

  function submitL4(btn) {
    var sec = screens.l4;
    var score = 0;
    C.l4.items.forEach(function (item) {
      var row = $('.perm[data-k="' + item.key + '"]', sec);
      var sw = $('.switch', row);
      var mark = $('.perm-mark', row);
      var on = sw.getAttribute('aria-checked') === 'true';
      var good = on === item.need;
      sw.disabled = true;
      row.classList.add(good ? 'is-ok' : 'is-bad');
      if (good) score += C.l4.each;
      mark.textContent = (item.need ? '必要' : '多余') + (good ? ' · 正确' : ' · 不当');
    });
    btn.hidden = true;
    finishLevel(3, score);

    var ok = score >= 12;
    var title = score === 20 ? '最小必要，权限关得漂亮 +20' : '权限判断得分 +' + score;
    var text = 'App 索取的权限应当与功能直接相关，遵循“最小必要”原则：相册用于上传照片、定位用于验证到校，是合理的；通讯录、短信、麦克风与打卡无关，应当关闭。';
    var tip = '遇到非必要权限，选择“仅在使用时允许”或直接拒绝，定期检查已授权的权限。';
    showFeedback(sec, ok, title, text, tip);
    $('[data-role="next"]', sec).hidden = false;
  }

  /* ================= 第五关 · AI 与法治 ================= */
  function answerL5(btn) {
    var card = btn.closest('.ai-card');
    if (!card || card.classList.contains('is-done')) return;
    var sec = screens.l5;
    var key = card.dataset.k;
    var ans = Number(card.dataset.ans);
    var right = Number(btn.dataset.v) === ans;

    card.classList.add('is-done', right ? 'is-ok' : 'is-bad');
    $all('.ai-btns button', card).forEach(function (b) {
      b.disabled = true;
      if (b === btn) b.classList.add('is-picked');
    });
    $('.ai-mark', card).textContent = right
      ? '判断正确 +' + C.l5.each
      : '判断有误：这一做法应属「' + (ans === 1 ? '合规' : '违规') + '」';
    state.l5[key] = right;

    if (Object.keys(state.l5).length < C.l5.items.length) {
      Sound.play(right ? 'ok' : 'bad');
      return;
    }

    var score = 0;
    C.l5.items.forEach(function (item) { if (state.l5[item.key]) score += C.l5.each; });
    finishLevel(4, score);

    var ok = score >= 15;
    var title = score === 20 ? '边界清晰，AI 用得明白 +20'
      : (score > 0 ? '得分 +' + score + '，边界还要再清晰一点' : 'AI 不是挡箭牌 +0');
    var text = 'AI 是辅助工具，不是“枪手”：辅助学习要如实说明，代写论文属于学术不端；AI 生成内容要按规定标注；用 AI 合成他人声音取乐，可能侵犯声音权、肖像权等人格权益。';
    var tip = '《人工智能生成合成内容标识办法》要求 AI 生成合成内容依法添加标识；使用 AI 不得侵害他人合法权益。';
    showFeedback(sec, ok, title, text, tip);
    $('[data-role="next"]', sec).hidden = false;
  }

  /* ================= 结果 ================= */
  function pickTier(score) {
    for (var i = 0; i < C.tiers.length; i++) {
      if (score >= C.tiers[i].min) return C.tiers[i];
    }
    return C.tiers[C.tiers.length - 1];
  }

  function animateCount(el, target, dur) {
    if (reduceMotion) { el.textContent = String(target); return; }
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  function renderRadar(scores) {
    var svg = document.getElementById('radarSvg');
    var cx = 120, cy = 108, R = 62;
    var angles = [-90, -18, 54, 126, 198].map(function (d) { return d * Math.PI / 180; });
    function pt(i, k) {
      return [cx + Math.cos(angles[i]) * R * k, cy + Math.sin(angles[i]) * R * k];
    }

    var html = '<defs><linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#3ee6b0"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>';

    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      var pts = angles.map(function (a, i) {
        var p = pt(i, k);
        return p[0].toFixed(1) + ',' + p[1].toFixed(1);
      }).join(' ');
      html += '<polygon class="radar-ring' + (k === 1 ? ' is-outer' : '') + '" points="' + pts + '"/>';
    });

    angles.forEach(function (a, i) {
      var p = pt(i, 1);
      html += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>';
    });

    var vals = scores.map(function (v) { return Math.max(0, Math.min(20, v || 0)); });
    var dataPts = vals.map(function (v, i) {
      var p = pt(i, v / 20);
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ');
    html += '<polygon class="radar-shape" points="' + dataPts + '"/>';

    vals.forEach(function (v, i) {
      var p = pt(i, v / 20);
      html += '<circle class="radar-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3"/>';
    });

    vals.forEach(function (v, i) {
      var p = pt(i, 1.42);
      html += '<text class="radar-label" x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="middle">' +
        C.dims[i] + ' <tspan>' + v + '</tspan></text>';
    });

    svg.innerHTML = html;
  }

  function showResult() {
    var total = totalScore();
    var tier = pickTier(total);
    var scores = state.scores.map(function (v) { return v || 0; });

    document.getElementById('resultTitle').textContent = tier.title;
    document.getElementById('resultDesc').textContent = tier.desc;

    var ringFill = document.getElementById('ringFill');
    ringFill.style.strokeDasharray = RING_C + ' ' + RING_C;
    ringFill.style.strokeDashoffset = RING_C;
    var targetOffset = RING_C * (1 - total / 100);
    if (reduceMotion) {
      ringFill.style.strokeDashoffset = targetOffset;
      document.getElementById('scoreNum').textContent = String(total);
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { ringFill.style.strokeDashoffset = targetOffset; });
      });
      animateCount(document.getElementById('scoreNum'), total, 900);
    }

    renderRadar(scores);
    var wrap = $('.radar-wrap', screens.result);
    wrap.classList.remove('is-on');
    setTimeout(function () { wrap.classList.add('is-on'); }, 80);

    var img = document.getElementById('posterImg');
    var tip = document.getElementById('posterTip');
    var saveBtn = document.getElementById('savePosterBtn');
    try {
      state.posterUrl = Poster.render({ score: total, tier: tier, scores: scores, dims: C.dims });
      img.src = state.posterUrl;
      img.hidden = false;
      tip.hidden = false;
      saveBtn.hidden = false;
    } catch (err) {
      state.posterUrl = '';
      img.hidden = true;
      tip.hidden = true;
      saveBtn.hidden = true;
    }

    Sound.play('win');
  }

  function savePoster() {
    if (!state.posterUrl) return;
    var a = document.createElement('a');
    a.href = state.posterUrl;
    a.download = '校园好网民-清朗守护海报.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    Sound.play('pop');
  }

  /* ================= 重置 ================= */
  function resetAll() {
    stopCall();
    state.scores = [null, null, null, null, null];
    state.l3 = {};
    state.l4 = { album: false, location: false, contacts: false, sms: false, mic: false };
    state.l5 = {};
    state.posterUrl = '';
    state.level = -1;

    var s1 = screens.l1;
    $('[data-role="l1-choices"]', s1).hidden = false;
    $all('[data-role="l1-choices"] .choice', s1).forEach(function (c) {
      c.disabled = false;
      c.classList.remove('is-bad', 'is-dim', 'is-ok');
    });
    var vp = $('[data-role="l1-verify"]', s1);
    vp.hidden = true;
    $all('.channel', vp).forEach(function (c) {
      c.disabled = false;
      c.classList.remove('is-ok', 'is-bad', 'is-dim');
    });
    var hint = $('[data-role="l1-hint"]', s1);
    hint.textContent = '';
    hint.classList.remove('is-ok');

    var s2 = screens.l2;
    $all('[data-role="l2-choices"] .choice', s2).forEach(function (c) {
      c.disabled = false;
      c.classList.remove('is-bad', 'is-dim', 'is-ok');
    });
    $all('.call-line', s2).forEach(function (l) { l.classList.remove('is-on'); });
    document.getElementById('callTimer').textContent = '00:00';

    var s3 = screens.l3;
    $all('.check', s3).forEach(function (c) {
      c.disabled = false;
      c.setAttribute('aria-pressed', 'false');
      c.classList.remove('is-correct', 'is-wrong', 'is-dim');
    });
    var s3btn = $('[data-role="l3-submit"]', s3);
    s3btn.hidden = false;
    s3btn.disabled = true;

    var s4 = screens.l4;
    $all('.perm', s4).forEach(function (row) {
      row.classList.remove('is-ok', 'is-bad');
      var sw = $('.switch', row);
      sw.disabled = false;
      sw.setAttribute('aria-checked', 'false');
      $('.perm-mark', row).textContent = '';
    });
    $('[data-role="l4-submit"]', s4).hidden = false;

    var s5 = screens.l5;
    $all('.ai-card', s5).forEach(function (card) {
      card.classList.remove('is-done', 'is-ok', 'is-bad');
      $all('.ai-btns button', card).forEach(function (b) {
        b.disabled = false;
        b.classList.remove('is-picked');
      });
      $('.ai-mark', card).textContent = '';
    });

    C.levels.forEach(function (lv) {
      var sec = screens[lv.id];
      var fb = $('[data-role="feedback"]', sec);
      fb.hidden = true;
      fb.innerHTML = '';
      $('[data-role="next"]', sec).hidden = true;
    });

    var img = document.getElementById('posterImg');
    img.hidden = true;
    img.removeAttribute('src');
    $('.radar-wrap', screens.result).classList.remove('is-on');
    document.getElementById('scoreNum').textContent = '0';
    document.getElementById('ringFill').style.strokeDashoffset = RING_C;
    updateHud();
  }

  /* ================= 粒子背景 ================= */
  var particles = [];

  function initParticles(canvas) {
    var p = {
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      dots: [],
      w: 0,
      h: 0,
      active: false,
      resize: null
    };
    p.resize = function () {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      p.w = rect.width;
      p.h = rect.height;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      p.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    p.resize();
    for (var i = 0; i < 26; i++) {
      p.dots.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.00005,
        vy: (Math.random() - 0.5) * 0.00005,
        r: 1 + Math.random() * 1.5
      });
    }
    particles.push(p);
    return p;
  }

  function drawParticles(p) {
    var g = p.ctx;
    var w = p.w;
    var h = p.h;
    if (!w || !h) return;
    g.clearRect(0, 0, w, h);
    var maxD = 120;
    var i, j, dx, dy, d;
    for (i = 0; i < p.dots.length; i++) {
      var d1 = p.dots[i];
      for (j = i + 1; j < p.dots.length; j++) {
        var d2 = p.dots[j];
        dx = (d1.x - d2.x) * w;
        dy = (d1.y - d2.y) * h;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < maxD) {
          g.strokeStyle = 'rgba(62,230,176,' + (0.16 * (1 - d / maxD)).toFixed(3) + ')';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(d1.x * w, d1.y * h);
          g.lineTo(d2.x * w, d2.y * h);
          g.stroke();
        }
      }
    }
    for (i = 0; i < p.dots.length; i++) {
      var dot = p.dots[i];
      g.fillStyle = 'rgba(126,240,208,0.5)';
      g.beginPath();
      g.arc(dot.x * w, dot.y * h, dot.r, 0, Math.PI * 2);
      g.fill();
    }
  }

  function stepParticles() {
    particles.forEach(function (p) {
      if (!p.active) return;
      p.dots.forEach(function (d) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x += 1;
        if (d.x > 1) d.x -= 1;
        if (d.y < 0) d.y += 1;
        if (d.y > 1) d.y -= 1;
      });
      drawParticles(p);
    });
    requestAnimationFrame(stepParticles);
  }

  var coverFx = initParticles(document.getElementById('fxCover'));
  var resultFx = initParticles(document.getElementById('fxResult'));

  function syncFx() {
    coverFx.active = state.screen === 'cover';
    resultFx.active = state.screen === 'result';
    if (reduceMotion) {
      if (coverFx.active) drawParticles(coverFx);
      if (resultFx.active) drawParticles(resultFx);
    }
  }

  window.addEventListener('resize', function () {
    particles.forEach(function (p) {
      p.resize();
      if (reduceMotion && p.active) drawParticles(p);
    });
  });

  /* ================= 事件 ================= */
  document.addEventListener('pointerdown', function () { Sound.unlock(); }, { passive: true });

  soundBtn.addEventListener('click', function () {
    var muted = Sound.toggle();
    soundBtn.setAttribute('aria-pressed', muted ? 'false' : 'true');
    soundBtn.setAttribute('aria-label', muted ? '开启音效' : '关闭音效');
  });

  stage.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (!btn || btn.disabled) return;

    if (btn.id === 'startBtn') { Sound.play('click'); go('intro'); return; }
    if (btn.id === 'savePosterBtn') { savePoster(); return; }
    if (btn.id === 'retryBtn') { Sound.play('click'); resetAll(); go('cover'); return; }
    if (btn.dataset.role === 'to-l1') { Sound.play('click'); go('l1'); return; }
    if (btn.dataset.role === 'next') { Sound.play('click'); nextLevel(); return; }
    if (btn.dataset.role === 'channel') { handleChannel(btn); return; }
    if (btn.dataset.role === 'l3-submit') { submitL3(btn); return; }
    if (btn.dataset.role === 'l4-submit') { submitL4(btn); return; }

    if (btn.dataset.act) {
      var sec = btn.closest('.screen');
      if (sec === screens.l1) handleL1(btn);
      else if (sec === screens.l2) handleL2(btn);
      return;
    }
    if (btn.classList.contains('check')) { toggleCheck(btn); return; }
    if (btn.classList.contains('switch')) { toggleSwitch(btn); return; }
    if (btn.parentNode && btn.parentNode.classList.contains('ai-btns')) { answerL5(btn); return; }
  });

  /* ================= 初始化 ================= */
  var ringFill = document.getElementById('ringFill');
  ringFill.style.strokeDasharray = RING_C + ' ' + RING_C;
  ringFill.style.strokeDashoffset = RING_C;
  updateHud();
  syncFx();
  if (!reduceMotion) requestAnimationFrame(stepParticles);
})();
