/* ==========================================================
   engine.js — 升级版对话引擎
   职责：呼吸感打字机气泡、单选、色卡贴纸多选、手绘滑块、开放输入、撒星星动效
   ========================================================== */

window.Engine = (function () {
  'use strict';

  var TAIL_SVG =
    '<svg class="bubble__tail" viewBox="0 0 20 22" aria-hidden="true">' +
      '<path d="M19,2 C13,4 5,10 2,20 C9,17 14,15 19,14" fill="#fff" ' +
        'stroke="#3D2B1F" stroke-width="2.5" stroke-linejoin="round"/>' +
    '</svg>';

  var SPARK_SHAPES = [
    '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1 L9.8 6 L15 6.4 L11 9.8 L12.3 15 L8 12.2 L3.7 15 L5 9.8 L1 6.4 L6.2 6 Z" fill="#FFD966" stroke="#3D2B1F" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    '<svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 12.5 C7 12.5 1.5 8.8 1.5 4.8 C1.5 2.6 3.2 1.2 5 1.2 C6 1.2 6.7 1.8 7 2.5 C7.3 1.8 8 1.2 9 1.2 C10.8 1.2 12.5 2.6 12.5 4.8 C12.5 8.8 7 12.5 7 12.5 Z" fill="#FFB3A7" stroke="#3D2B1F" stroke-width="1.2"/></svg>',
    '<svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.5" fill="#A8D8B9" stroke="#3D2B1F" stroke-width="1.3"/></svg>',
    '<svg width="14" height="10" viewBox="0 0 14 10"><rect x="1.5" y="1.5" width="11" height="7" rx="2" fill="#FFF0BF" stroke="#3D2B1F" stroke-width="1.3"/></svg>'
  ];

  function prefersReduced() {
    return !!(window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function create(root) {
    var chat      = root.querySelector('#chat');
    var slot      = root.querySelector('#choices');
    var trackFill = root.querySelector('.track__fill');
    var track     = root.querySelector('.track');
    var confetti  = root.querySelector('#confettiLayer');
    var cream     = Cream.mount(root.querySelector('#creamSlot'));

    var locked = false;
    var timers = [];

    function later(fn, ms) {
      var id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    }

    function scrollToBottom() {
      chat.scrollTop = chat.scrollHeight;
    }

    function makeBubble(kind) {
      var el = document.createElement('div');
      el.className = 'bubble' + (kind === 'me' ? ' bubble--me' : '');
      if (kind !== 'me') el.insertAdjacentHTML('afterbegin', TAIL_SVG);

      var text = document.createElement('span');
      text.className = 'bubble__text';
      el.appendChild(text);

      return { el: el, text: text };
    }

    function echoAndClear(label, reactFace) {
      var mine = document.createElement('div');
      mine.className = 'bubble bubble--me';
      mine.textContent = label;
      chat.appendChild(mine);
      scrollToBottom();

      later(function () {
        slot.innerHTML = '';
      }, prefersReduced() ? 0 : 160);

      var f = reactFace || 'happy';
      cream.setExpression(f, true);
      later(function () {
        if (cream.expression === f) cream.setExpression('idle');
      }, prefersReduced() ? 0 : 880);
    }

    /* ---------------- 说话（带呼吸感停顿 + 打字机） ---------------- */

    function say(text, opts) {
      opts = opts || {};
      var speed = opts.speed == null ? 32 : opts.speed;
      var hold  = opts.hold  == null ? 140 : opts.hold;
      var thinkMs = opts.thinking === false ? 0 : (opts.thinkMs == null ? 280 : opts.thinkMs);

      if (opts.face) cream.setExpression(opts.face, true);

      var pair = makeBubble('cream');
      chat.appendChild(pair.el);
      scrollToBottom();

      if (prefersReduced() || speed <= 0) {
        pair.text.textContent = text;
        scrollToBottom();
        return new Promise(function (r) { later(r, hold); });
      }

      return new Promise(function (resolve) {
        var done = false;
        var intervalId = null;
        var thinkTimer = null;
        var caret = null;
        var dots = null;

        function finish() {
          if (done) return;
          done = true;
          clearTimeout(thinkTimer);
          clearInterval(intervalId);
          if (dots && dots.parentNode) dots.remove();
          if (caret && caret.parentNode) caret.remove();
          pair.text.textContent = text;
          scrollToBottom();
          later(resolve, hold);
        }

        function startTyping() {
          if (done) return;
          if (dots && dots.parentNode) dots.remove();

          caret = document.createElement('span');
          caret.className = 'bubble__caret';
          pair.el.appendChild(caret);

          var i = 0;
          intervalId = setInterval(function () {
            i++;
            pair.text.textContent = text.slice(0, i);
            if (i % 5 === 0) scrollToBottom();
            if (i >= text.length) finish();
          }, speed);
        }

        pair.el.addEventListener('click', finish);

        if (thinkMs > 0) {
          dots = document.createElement('span');
          dots.className = 'typing-dots';
          dots.innerHTML = '<i></i><i></i><i></i>';
          pair.text.appendChild(dots);
          thinkTimer = later(startTyping, thinkMs);
        } else {
          startTyping();
        }
      });
    }

    /* ---------------- 题型 A：单选 ---------------- */

    function ask(choices) {
      return new Promise(function (resolve) {
        cream.setExpression('think');
        locked = false;

        var stagger = prefersReduced() ? 0 : 60;

        var built = choices.map(function (c, idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice';
          btn.textContent = c.label;
          btn.addEventListener('click', function () { pick(c); });
          slot.appendChild(btn);

          later(function () { btn.classList.add('is-in'); }, 35 + idx * stagger);
          return btn;
        });

        function pick(choice) {
          if (locked) return;
          locked = true;

          built.forEach(function (b) { b.style.pointerEvents = 'none'; });
          echoAndClear(choice.label, choice.face || 'happy');

          later(function () {
            resolve(choice.id == null ? choice.label : choice.id);
          }, prefersReduced() ? 0 : 280);
        }
      });
    }

    /* ---------------- 题型 B：色卡 / 质感贴纸多选 ---------------- */

    function askStickers(opts) {
      opts = opts || {};
      var items = opts.items || [];
      var max = opts.max || 2;
      var min = opts.min || 1;
      var picked = [];

      return new Promise(function (resolve) {
        cream.setExpression('think');
        locked = false;

        var wrap = document.createElement('div');
        wrap.className = 'sticker-wrap';

        var tip = document.createElement('div');
        tip.className = 'sticker-tip';
        tip.textContent = opts.tip || ('选 ' + min + '～' + max + ' 张最戳你的贴纸');
        wrap.appendChild(tip);

        var grid = document.createElement('div');
        grid.className = 'sticker-grid';

        var nodes = items.map(function (item) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sticker';

          var sw = '';
          if (item.swatches && item.swatches.length) {
            sw = '<div class="sticker__swatches">' +
              item.swatches.map(function (hex) {
                return '<span class="sticker__dot" style="background:' + hex + '"></span>';
              }).join('') +
            '</div>';
          }

          btn.innerHTML =
            '<span class="sticker__check" aria-hidden="true">✓</span>' +
            sw +
            '<span class="sticker__label">' + item.label + '</span>' +
            (item.sub ? '<span class="sticker__sub">' + item.sub + '</span>' : '');

          btn.addEventListener('click', function () {
            if (locked) return;
            var idx = picked.indexOf(item.id);
            if (idx > -1) {
              picked.splice(idx, 1);
              btn.classList.remove('is-picked');
            } else {
              if (picked.length >= max) {
                var dropId = picked.shift();
                nodes.forEach(function (n) {
                  if (n.id === dropId) n.el.classList.remove('is-picked');
                });
              }
              picked.push(item.id);
              btn.classList.add('is-picked');
            }
            updateConfirm();
          });

          grid.appendChild(btn);
          return { id: item.id, el: btn, item: item };
        });

        var confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'choice choice--primary is-in';
        confirmBtn.disabled = true;

        function updateConfirm() {
          confirmBtn.disabled = picked.length < min;
          confirmBtn.textContent = picked.length
            ? ('贴好了（' + picked.length + '/' + max + '）')
            : ('至少选 ' + min + ' 张');
        }
        updateConfirm();

        confirmBtn.addEventListener('click', function () {
          if (locked || picked.length < min) return;
          locked = true;

          var labels = picked.map(function (id) {
            var found = items.filter(function (x) { return x.id === id; })[0];
            return found ? found.label : id;
          });
          echoAndClear(labels.join(' ＋ '), 'note');

          later(function () {
            resolve(picked.slice());
          }, prefersReduced() ? 0 : 280);
        });

        wrap.appendChild(grid);
        wrap.appendChild(confirmBtn);
        slot.appendChild(wrap);

        later(function () {
          wrap.classList.add('is-in');
          scrollToBottom();
        }, 40);
      });
    }

    /* ---------------- 题型 C：手绘惊喜刻度滑块 ---------------- */

    function askSlider(opts) {
      opts = opts || {};
      var stops = opts.stops || [];
      var currentIdx = opts.initial != null ? opts.initial : Math.floor(stops.length / 2);

      return new Promise(function (resolve) {
        locked = false;

        var card = document.createElement('div');
        card.className = 'slider-card';

        var readout = document.createElement('div');
        readout.className = 'slider-card__readout';
        var titleEl = document.createElement('span');
        titleEl.className = 'slider-card__title';
        var lvEl = document.createElement('span');
        lvEl.className = 'slider-card__lv';
        readout.appendChild(titleEl);
        readout.appendChild(lvEl);

        var descEl = document.createElement('p');
        descEl.className = 'slider-card__desc';

        var input = document.createElement('input');
        input.type = 'range';
        input.className = 'slider-input';
        input.min = '0';
        input.max = String(Math.max(0, stops.length - 1));
        input.step = '1';
        input.value = String(currentIdx);

        var ticks = document.createElement('div');
        ticks.className = 'slider-ticks';
        ticks.innerHTML =
          '<span>' + (opts.leftLabel || '稳妥派') + '</span>' +
          '<span>' + (opts.rightLabel || '惊喜派') + '</span>';

        var ok = document.createElement('button');
        ok.type = 'button';
        ok.className = 'choice choice--primary is-in';
        ok.textContent = opts.submitLabel || '就定这一档';

        function sync() {
          var s = stops[currentIdx] || stops[0];
          if (!s) return;
          titleEl.textContent = s.label;
          lvEl.textContent = 'Lv.' + (currentIdx + 1);
          descEl.textContent = s.desc || '';
          cream.setExpression(s.face || 'think', true);
        }

        input.addEventListener('input', function () {
          currentIdx = Number(input.value);
          sync();
        });

        ok.addEventListener('click', function () {
          if (locked) return;
          locked = true;
          var s = stops[currentIdx] || stops[0];
          echoAndClear(s.label, 'note');
          later(function () {
            resolve(s.id);
          }, prefersReduced() ? 0 : 280);
        });

        card.appendChild(readout);
        card.appendChild(descEl);
        card.appendChild(input);
        card.appendChild(ticks);
        card.appendChild(ok);
        slot.appendChild(card);

        sync();

        later(function () {
          card.classList.add('is-in');
          scrollToBottom();
        }, 40);
      });
    }

    /* ---------------- 题型 D：开放输入 ---------------- */

    function askText(opts) {
      opts = opts || {};
      return new Promise(function (resolve) {
        cream.setExpression('think');
        locked = false;

        var wrap = document.createElement('div');
        wrap.className = 'entry';

        var box = document.createElement('div');
        box.className = 'entry__box';

        var ta = document.createElement('textarea');
        ta.className = 'entry__input';
        ta.rows = 2;
        ta.maxLength = opts.maxLength || 160;
        ta.placeholder = opts.placeholder || '随便写几个字，不想说就跳过';

        box.appendChild(ta);
        wrap.appendChild(box);

        var row = document.createElement('div');
        row.className = 'entry__row';

        var ok = document.createElement('button');
        ok.type = 'button';
        ok.className = 'choice choice--primary entry__ok is-in';
        ok.textContent = opts.submitLabel || '写好了';

        var skip = null;
        if (opts.skippable !== false) {
          skip = document.createElement('button');
          skip.type = 'button';
          skip.className = 'choice entry__skip is-in';
          skip.textContent = opts.skipLabel || '跳过';
        }

        ok.addEventListener('click', function () { submit(ta.value); });
        if (skip) skip.addEventListener('click', function () { submit(''); });

        row.appendChild(ok);
        if (skip) row.appendChild(skip);
        wrap.appendChild(row);
        slot.appendChild(wrap);

        later(function () {
          wrap.classList.add('is-in');
          scrollToBottom();
        }, 40);

        function submit(value) {
          if (locked) return;
          locked = true;
          var text = String(value == null ? '' : value).trim();
          echoAndClear(text || '（跳过）', text ? 'note' : 'idle');

          later(function () {
            resolve(text);
          }, prefersReduced() ? 0 : 280);
        }
      });
    }

    /* ---------------- 撒手绘星星/彩带 ---------------- */

    function celebrate(count) {
      if (!confetti || prefersReduced()) return;
      var n = count || 18;

      for (var i = 0; i < n; i++) {
        var sp = document.createElement('span');
        sp.className = 'spark';
        sp.innerHTML = SPARK_SHAPES[i % SPARK_SHAPES.length];
        sp.style.left = (6 + Math.random() * 88) + '%';
        sp.style.setProperty('--dx', ((Math.random() - 0.5) * 90).toFixed(0) + 'px');
        sp.style.setProperty('--dy', (260 + Math.random() * 260).toFixed(0) + 'px');
        sp.style.setProperty('--rot', ((Math.random() > 0.5 ? 1 : -1) * (140 + Math.random() * 260)).toFixed(0) + 'deg');
        sp.style.setProperty('--dur', (1.4 + Math.random() * 0.9).toFixed(2) + 's');
        sp.style.setProperty('--delay', (Math.random() * 0.35).toFixed(2) + 's');
        confetti.appendChild(sp);

        (function (node) {
          later(function () { if (node.parentNode) node.remove(); }, 2800);
        })(sp);
      }
    }

    function face(name, force) { cream.setExpression(name, force); }

    function progress(done, total) {
      var pct = total > 0 ? (done / total) * 100 : 0;
      if (trackFill) trackFill.style.width = Math.max(5, Math.min(100, pct)) + '%';
      if (track) {
        track.setAttribute('aria-valuenow', String(done));
        track.setAttribute('aria-valuemax', String(total));
      }
    }

    function append(node) {
      chat.appendChild(node);
      scrollToBottom();
      return node;
    }

    function wait(ms) {
      return new Promise(function (r) { later(r, ms); });
    }

    function clear() {
      timers.forEach(clearTimeout);
      timers = [];
      chat.innerHTML = '';
      slot.innerHTML = '';
      if (confetti) confetti.innerHTML = '';
      locked = false;
      cream.setExpression('idle', true);
    }

    return {
      say: say,
      ask: ask,
      askStickers: askStickers,
      askSlider: askSlider,
      askText: askText,
      celebrate: celebrate,
      face: face,
      progress: progress,
      append: append,
      wait: wait,
      clear: clear,
      get chat() { return chat; },
      get slot() { return slot; }
    };
  }

  return { create: create };
})();
