/* ==========================================================
   app.js — 公开演示升级版主流程
   特点：
     - 纯前端零密钥运行，绝不写入任何线上数据库
     - 串联 4 种题型（choice / stickers / slider / text）
     - 结尾弹出零泄露《人类观察档案卡》，并提供一键切换「创作者视角」揭秘
   ========================================================== */

(function () {
  'use strict';

  var D = window.DIARY;
  var Report = window.SecretReport;
  var root = document.querySelector('.app');
  var app = Engine.create(root);

  var btnPeek = document.getElementById('btnPeek');
  var overlay = document.getElementById('secretOverlay');
  var backdrop = document.getElementById('secretBackdrop');
  var btnClose = document.getElementById('secretClose');
  var secretBody = document.getElementById('secretBody');

  var TOTAL = D.questions.length;
  var answers = {};
  var viewingSample = false;
  var runToken = 0;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function speakAll(lines, token) {
    if (!lines || !lines.length) return Promise.resolve();
    var i = 0;
    function step() {
      if (token !== runToken) return Promise.resolve();
      if (i >= lines.length) return Promise.resolve();
      return app.say(lines[i++]).then(step);
    }
    return step();
  }

  function record(id, value) {
    answers[id] = value;
  }

  function resolveReply(q, value) {
    if (typeof q.reply === 'function') {
      return q.reply(value, answers);
    }
    return null;
  }

  function askOne(q, token) {
    if (token !== runToken) return Promise.resolve();

    return speakAll(q.lines, token)
      .then(function () {
        if (token !== runToken || !q.prompt) return null;
        return app.say(q.prompt, { hold: 200 });
      })
      .then(function () { return speakAll(q.promptTail, token); })
      .then(function () {
        if (token !== runToken) return null;

        if (q.type === 'stickers') {
          return app.askStickers(q.stickers).then(function (picked) {
            if (token !== runToken) return null;
            record(q.id, picked);
            var rep = resolveReply(q, picked);
            return rep && rep.text ? app.say(rep.text, { face: rep.face }) : null;
          });
        }

        if (q.type === 'slider') {
          return app.askSlider(q.slider).then(function (picked) {
            if (token !== runToken) return null;
            record(q.id, picked);
            var rep = resolveReply(q, picked);
            return rep && rep.text ? app.say(rep.text, { face: rep.face }) : null;
          });
        }

        if (q.type === 'text') {
          return app.askText(q.text).then(function (text) {
            if (token !== runToken) return null;
            record(q.id, text);
            var rep = resolveReply(q, text);
            return rep && rep.text ? app.say(rep.text, { face: rep.face }) : null;
          });
        }

        return app.ask(q.choices).then(function (picked) {
          if (token !== runToken) return null;
          record(q.id, picked);
          var rep = resolveReply(q, picked);
          return rep && rep.text ? app.say(rep.text, { face: rep.face }) : null;
        });
      });
  }

  function playQuestion(q, index, token) {
    return askOne(q, token)
      .then(function () {
        if (token !== runToken || !q.followUp) return null;
        return askOne(q.followUp, token);
      })
      .then(function () {
        if (token !== runToken) return;
        app.progress(index + 1, TOTAL);
        if (q.celebrateAfter) app.celebrate(14);
      });
  }

  /* ---------------- 结尾档案卡 + 揭秘按钮 ---------------- */

  function buildArchiveCard() {
    var p = D.buildProfile(answers);
    var now = new Date();
    var dateStr = now.getFullYear() + '.' + pad2(now.getMonth() + 1) + '.' + pad2(now.getDate());

    var el = document.createElement('div');
    el.className = 'cert';
    el.innerHTML =
      '<div class="tape cert__tape"></div>' +
      '<div class="cert__label">第 ' + p.sampleNo + ' 号样本</div>' +
      '<div class="cert__title">' + p.title + '</div>' +
      '<div class="cert__archetype">✦ ' + p.archetype + ' ✦</div>' +
      '<div class="cert__tags">' +
        p.tags.map(function (t) { return '<span class="cert__tag">' + t + '</span>'; }).join('') +
      '</div>' +
      '<div class="cert__rule"></div>' +
      '<div class="cert__foot">' + p.foot + '</div>' +
      '<div class="cert__date">' + dateStr + '</div>' +
      '<div class="cert__seal">' + p.seal + '</div>';
    return el;
  }

  function buildDemoCta() {
    var wrap = document.createElement('div');
    wrap.className = 'demo-cta';

    var reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'demo-cta__reveal';
    reveal.textContent = '🔓 公开演示彩蛋：揭秘后台悄悄记下了什么';
    reveal.addEventListener('click', function () {
      openSecret(false);
    });

    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'demo-cta__again';
    again.textContent = '↻ 再重新玩一遍';
    again.addEventListener('click', restart);

    wrap.appendChild(reveal);
    wrap.appendChild(again);
    return wrap;
  }

  function finish(token) {
    if (token !== runToken) return Promise.resolve();
    app.face('happy', true);
    app.celebrate(26);

    return speakAll(D.closingLines, token)
      .then(function () { return app.wait(280); })
      .then(function () {
        if (token !== runToken) return;
        app.face('idle');
        app.append(buildArchiveCard());
        app.append(buildDemoCta());
        if (btnPeek) btnPeek.classList.add('is-ready');
      });
  }

  /* ---------------- 创作者视角抽屉 ---------------- */

  function renderSecret() {
    var data = viewingSample ? Report.SAMPLE_ANSWERS : answers;
    secretBody.innerHTML = Report.renderHtml(data, { isSample: viewingSample });
  }

  function openSecret(useSample) {
    if (typeof useSample === 'boolean') {
      viewingSample = useSample;
    } else {
      viewingSample = false;
    }
    renderSecret();
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeSecret() {
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  secretBody.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-action');
    if (act === 'load-sample') {
      viewingSample = true;
      renderSecret();
    } else if (act === 'load-real') {
      viewingSample = false;
      renderSecret();
    } else if (act === 'copy-summary') {
      var data = viewingSample ? Report.SAMPLE_ANSWERS : answers;
      var text = Report.buildPlainSummary(data);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = '✓ 已复制文字情报';
          setTimeout(function () { btn.textContent = '📋 复制文字版情报'; }, 1800);
        });
      } else {
        window.prompt('复制下面这段文字：', text);
      }
    }
  });

  if (btnPeek) btnPeek.addEventListener('click', function () { openSecret(false); });
  if (backdrop) backdrop.addEventListener('click', closeSecret);
  if (btnClose) btnClose.addEventListener('click', closeSecret);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !overlay.hidden) closeSecret();
  });

  /* ---------------- 启动 & 重玩 ---------------- */

  function start() {
    var token = ++runToken;
    answers = {};
    if (btnPeek) btnPeek.classList.remove('is-ready');
    app.clear();
    app.progress(0, TOTAL);

    var i = 0;
    function step() {
      if (token !== runToken) return Promise.resolve();
      if (i >= D.questions.length) return finish(token);
      return playQuestion(D.questions[i], i, token).then(function () {
        i++;
        return step();
      });
    }

    app.wait(360).then(step);
  }

  function restart() {
    closeSecret();
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
