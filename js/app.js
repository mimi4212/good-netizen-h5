(function () {
  'use strict';

  var QUESTIONS = window.H5_QUESTIONS || [];
  var TIERS = window.H5_TIERS || [];
  var KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var RING_R = 58;
  var RING_C = 2 * Math.PI * RING_R;

  var deck = document.getElementById('deck');
  var progressBar = document.getElementById('progressBar');
  var resultSection = document.getElementById('screenResult');
  var scoreNum = document.getElementById('scoreNum');
  var ringFill = document.getElementById('ringFill');
  var resultTitle = document.getElementById('resultTitle');
  var resultDesc = document.getElementById('resultDesc');
  var startBtn = document.getElementById('startBtn');
  var retryBtn = document.getElementById('retryBtn');
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var state = {
    answers: [],
    screens: [],
    activeIndex: -1,
    resultShown: false
  };

  function resetState() {
    state.answers = new Array(QUESTIONS.length).fill(null);
    state.activeIndex = -1;
    state.resultShown = false;
  }

  /* ---------- 渲染答题屏 ---------- */
  function buildQuiz() {
    var old = deck.querySelectorAll('.screen-quiz');
    for (var i = 0; i < old.length; i++) old[i].remove();

    var frag = document.createDocumentFragment();
    QUESTIONS.forEach(function (q, qi) {
      var sec = document.createElement('section');
      sec.className = 'screen screen-quiz';
      sec.dataset.q = String(qi);

      var html = '';
      html += '<div class="quiz-head reveal" style="--i:0">';
      html += '<span class="quiz-count">第 ' + (qi + 1) + ' 题<em>/ 共 ' + QUESTIONS.length + ' 题</em></span>';
      html += '<span class="quiz-type">单选</span>';
      html += '</div>';
      html += '<h2 class="question reveal" style="--i:1">' + q.question + '</h2>';
      html += '<div class="options">';
      q.options.forEach(function (opt, oi) {
        html += '<button class="option reveal" style="--i:' + (oi + 2) + '" type="button" data-oi="' + oi + '">';
        html += '<span class="opt-key">' + KEYS[oi] + '</span>';
        html += '<span class="opt-text">' + opt + '</span>';
        html += '</button>';
      });
      html += '</div>';
      html += '<div class="feedback" aria-live="polite"></div>';
      html += '<button class="btn btn-primary btn-next" type="button" hidden>' + (qi === QUESTIONS.length - 1 ? '查看结果' : '下一题') + '</button>';
      sec.innerHTML = html;
      frag.appendChild(sec);
    });
    deck.insertBefore(frag, resultSection);
  }

  function collectScreens() {
    state.screens = Array.prototype.slice.call(deck.querySelectorAll('.screen'));
  }

  /* ---------- 翻页与进度 ---------- */
  function scrollToScreen(target) {
    if (!target) return;
    deck.scrollTo({ top: target.offsetTop, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function setActive(idx) {
    if (idx === state.activeIndex || idx < 0 || idx >= state.screens.length) return;
    state.activeIndex = idx;
    state.screens.forEach(function (s, i) {
      s.classList.toggle('is-active', i === idx);
    });
    var total = state.screens.length - 1;
    progressBar.style.width = (total > 0 ? (idx / total) * 100 : 0) + '%';
    if (state.screens[idx] === resultSection && !state.resultShown) showResult();
  }

  var scrollTicking = false;
  deck.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
      var mid = deck.scrollTop + deck.clientHeight * 0.5;
      var idx = 0;
      for (var i = 0; i < state.screens.length; i++) {
        if (state.screens[i].offsetTop <= mid) idx = i;
      }
      setActive(idx);
    });
  }, { passive: true });

  /* ---------- 答题 ---------- */
  function handleAnswer(opt) {
    var sec = opt.closest('.screen-quiz');
    if (!sec) return;
    var qi = Number(sec.dataset.q);
    if (state.answers[qi]) return;

    var q = QUESTIONS[qi];
    var picked = Number(opt.dataset.oi);
    var correct = picked === q.answer;
    state.answers[qi] = { picked: picked, correct: correct };

    var options = sec.querySelectorAll('.option');
    for (var i = 0; i < options.length; i++) {
      var o = options[i];
      o.disabled = true;
      if (i === q.answer) o.classList.add('is-correct');
      else if (i === picked) o.classList.add('is-wrong');
      else o.classList.add('is-dim');
    }

    var fb = sec.querySelector('.feedback');
    fb.innerHTML =
      '<div class="feedback-card ' + (correct ? 'ok' : 'bad') + '">' +
      '<span class="fb-icon">' + (correct ? '✓' : '!') + '</span>' +
      '<div><strong>' + (correct ? '回答正确' : '答错了，正确答案是 ' + KEYS[q.answer]) + '</strong>' +
      '<p>' + q.explain + '</p></div></div>';

    sec.querySelector('.btn-next').hidden = false;
  }

  function goNext(btn) {
    var sec = btn.closest('.screen-quiz');
    var idx = state.screens.indexOf(sec);
    if (idx < 0) return;
    scrollToScreen(state.screens[idx + 1]);
  }

  deck.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var opt = target.closest('.option');
    if (opt && !opt.disabled) {
      handleAnswer(opt);
      return;
    }
    var next = target.closest('.btn-next');
    if (next) goNext(next);
  });

  /* ---------- 结果 ---------- */
  function animateCount(target) {
    var start = null;
    var duration = 800;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      scoreNum.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    scoreNum.textContent = '0';
    requestAnimationFrame(step);
  }

  function showResult() {
    state.resultShown = true;
    var total = QUESTIONS.length;
    var answered = state.answers.filter(function (a) { return a !== null; });
    var correct = answered.filter(function (a) { return a.correct; }).length;

    var tier = TIERS[TIERS.length - 1] || { title: '', desc: '' };
    for (var i = 0; i < TIERS.length; i++) {
      if (correct >= TIERS[i].min) { tier = TIERS[i]; break; }
    }

    resultTitle.textContent = tier.title;
    var prefix = answered.length < total ? '已完成 ' + answered.length + ' / ' + total + ' 题。' : '';
    resultDesc.textContent = prefix + tier.desc;

    ringFill.style.strokeDasharray = RING_C + ' ' + RING_C;
    ringFill.style.strokeDashoffset = RING_C;
    var targetOffset = RING_C * (1 - correct / total);

    if (reduceMotion) {
      ringFill.style.strokeDashoffset = targetOffset;
      scoreNum.textContent = String(correct);
      return;
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        ringFill.style.strokeDashoffset = targetOffset;
      });
    });
    animateCount(correct);
  }

  /* ---------- 事件绑定与初始化 ---------- */
  startBtn.addEventListener('click', function () {
    scrollToScreen(state.screens[1]);
  });

  retryBtn.addEventListener('click', function () {
    resetState();
    buildQuiz();
    collectScreens();
    ringFill.style.strokeDashoffset = RING_C;
    scoreNum.textContent = '0';
    deck.scrollTo({ top: 0, behavior: 'auto' });
    setActive(0);
  });

  function init() {
    resetState();
    buildQuiz();
    collectScreens();
    ringFill.style.strokeDasharray = RING_C + ' ' + RING_C;
    ringFill.style.strokeDashoffset = RING_C;
    deck.scrollTop = 0;
    setActive(0);
  }

  init();
})();
