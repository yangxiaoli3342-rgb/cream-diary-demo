/* ==========================================================
   character.js — 升级版角色「奶油」
   职责：纯 SVG 画出奶油 + 5 种表情切换 + 戳一戳互动吐槽彩蛋
   ========================================================== */

window.Cream = (function () {
  'use strict';

  var EXPRESSIONS = ['idle', 'think', 'happy', 'note', 'shock'];

  var INK     = '#3D2B1F';
  var BODY    = '#FFE9A8';
  var BODY_HI = '#FFF7DE';
  var BLUSH   = '#FFB3A7';
  var PAPER   = '#FFFFFF';
  var CORAL   = '#FFB3A7';
  var LINE    = 3;

  var BODY_PATH =
    'M 60,24 ' +
    'C 84,23 106,42 105,68 ' +
    'C 104,94 85,114 59,113 ' +
    'C 34,112 15,93 16,67 ' +
    'C 17,41 37,25 60,24 Z';

  var AHOGE_PATH = 'M 62,26 C 63,15 71,10 76,15';

  var POKE_LINES = [
    '别戳，在认真记笔记呢！',
    '软的吧？但不要一直捏啦。',
    '喂，你是不是在转移注意力？',
    '再戳我，我就把你的档案画丑一点。',
    '嘘——别打扰一只敬业的观察员。',
    '戳我也不会剧透后面问什么的！'
  ];

  function markup() {
    return '' +
    '<div class="cream-wrap" role="button" tabindex="0" aria-label="戳一戳奶油">' +
      '<div class="cream-poke" aria-live="polite"></div>' +
      '<svg class="cream cream--idle" viewBox="0 0 124 132" role="img" aria-label="奶油">' +

        /* 呆毛 */
        '<path d="' + AHOGE_PATH + '" fill="none" stroke="' + INK + '" ' +
          'stroke-width="2.4" stroke-linecap="round"/>' +

        /* 身体 */
        '<path d="' + BODY_PATH + '" fill="' + BODY + '" stroke="' + INK + '" ' +
          'stroke-width="' + LINE + '" stroke-linejoin="round"/>' +

        /* 左上高光 */
        '<ellipse cx="41" cy="45" rx="13" ry="7.5" fill="' + BODY_HI + '" ' +
          'opacity="0.85" transform="rotate(-32 41 45)"/>' +

        /* 腮红 */
        '<g class="cream__blush" opacity="0.62">' +
          '<ellipse cx="33" cy="73" rx="8.5" ry="5.5" fill="' + BLUSH + '"/>' +
          '<ellipse cx="87" cy="73" rx="8.5" ry="5.5" fill="' + BLUSH + '"/>' +
        '</g>' +

        /* 表情 1：idle（圆眼眨眼 + 微笑） */
        '<g class="g-face g-idle">' +
          '<g class="cream__eyes">' +
            '<circle cx="46" cy="60" r="5.4" fill="' + INK + '"/>' +
            '<circle cx="74" cy="60" r="5.4" fill="' + INK + '"/>' +
            '<circle cx="47.9" cy="58.1" r="1.9" fill="#fff"/>' +
            '<circle cx="75.9" cy="58.1" r="1.9" fill="#fff"/>' +
          '</g>' +
          '<path d="M 55,73 Q 60,78.5 65,73" fill="none" stroke="' + INK + '" ' +
            'stroke-width="' + LINE + '" stroke-linecap="round"/>' +
        '</g>' +

        /* 表情 2：think（眯左眼 + 小圆嘴） */
        '<g class="g-face g-think">' +
          '<path d="M 41.5,60 L 50.5,60" fill="none" stroke="' + INK + '" ' +
            'stroke-width="' + LINE + '" stroke-linecap="round"/>' +
          '<circle cx="74" cy="60" r="5.4" fill="' + INK + '"/>' +
          '<circle cx="75.9" cy="58.1" r="1.9" fill="#fff"/>' +
          '<circle cx="60" cy="76" r="3" fill="' + INK + '"/>' +
        '</g>' +

        /* 表情 3：happy（^ ^ 眼 + 大笑嘴） */
        '<g class="g-face g-happy">' +
          '<path d="M 39,63 Q 46,53 53,63" fill="none" stroke="' + INK + '" ' +
            'stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M 67,63 Q 74,53 81,63" fill="none" stroke="' + INK + '" ' +
            'stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M 50,73 Q 60,85 70,73" fill="none" stroke="' + INK + '" ' +
            'stroke-width="3.4" stroke-linecap="round"/>' +
        '</g>' +

        /* 表情 4：note（偷记小本本：认真斜眼 + 手拿小本本与铅笔） */
        '<g class="g-face g-note">' +
          '<circle cx="48" cy="59" r="5" fill="' + INK + '"/>' +
          '<circle cx="76" cy="59" r="5" fill="' + INK + '"/>' +
          '<circle cx="49.7" cy="57.4" r="1.6" fill="#fff"/>' +
          '<circle cx="77.7" cy="57.4" r="1.6" fill="#fff"/>' +
          '<path d="M 55,73 Q 60,76 66,72" fill="none" stroke="' + INK + '" ' +
            'stroke-width="2.6" stroke-linecap="round"/>' +
          /* 小本本 */
          '<rect x="66" y="84" width="32" height="36" rx="4" fill="' + PAPER + '" ' +
            'stroke="' + INK + '" stroke-width="2.4" transform="rotate(-8 82 102)"/>' +
          '<line x1="72" y1="95" x2="90" y2="93" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="73" y1="103" x2="88" y2="101" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>' +
          /* 动起来的铅笔 */
          '<g class="cream__pen">' +
            '<path d="M 96,80 L 112,68 L 116,74 L 100,86 Z" fill="' + CORAL + '" ' +
              'stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
            '<path d="M 96,80 L 92,88 L 100,86 Z" fill="' + INK + '"/>' +
          '</g>' +
        '</g>' +

        /* 表情 5：shock（瞳孔地震 + 波浪嘴 + 头顶感叹号） */
        '<g class="g-face g-shock">' +
          '<circle cx="46" cy="60" r="7" fill="#fff" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<circle cx="46" cy="60" r="2.2" fill="' + INK + '"/>' +
          '<circle cx="74" cy="60" r="7" fill="#fff" stroke="' + INK + '" stroke-width="2.4"/>' +
          '<circle cx="74" cy="60" r="2.2" fill="' + INK + '"/>' +
          '<path d="M 52,77 Q 56,73 60,77 T 68,77" fill="none" stroke="' + INK + '" ' +
            'stroke-width="2.8" stroke-linecap="round"/>' +
          '<path d="M 95,18 L 93,30" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round"/>' +
          '<circle cx="92" cy="36" r="2" fill="' + INK + '"/>' +
        '</g>' +

      '</svg>' +
    '</div>';
  }

  function mount(el) {
    el.innerHTML = markup();

    var wrap = el.querySelector('.cream-wrap');
    var node = el.querySelector('.cream');
    var pokeTip = el.querySelector('.cream-poke');
    var current = 'idle';
    var pokeCount = 0;
    var pokeTimer = null;
    var squishTimer = null;

    function setExpression(name, force) {
      if (EXPRESSIONS.indexOf(name) === -1) name = 'idle';
      if (name === current && !force) return;

      node.classList.remove('cream--' + current);
      void node.offsetWidth;
      node.classList.add('cream--' + name);
      current = name;
    }

    function showPokeText(text) {
      pokeTip.textContent = text;
      pokeTip.classList.add('is-show');
      clearTimeout(pokeTimer);
      pokeTimer = setTimeout(function () {
        pokeTip.classList.remove('is-show');
      }, 1750);
    }

    function poke() {
      pokeCount++;
      wrap.classList.remove('is-poked');
      void wrap.offsetWidth;
      wrap.classList.add('is-poked');

      clearTimeout(squishTimer);
      squishTimer = setTimeout(function () {
        wrap.classList.remove('is-poked');
      }, 450);

      var line;
      if (pokeCount === 5) {
        line = '你已经戳了五下了！记你一笔好动！';
        setExpression('shock', true);
        setTimeout(function () { setExpression('idle'); }, 1100);
      } else {
        line = POKE_LINES[(pokeCount - 1) % POKE_LINES.length];
      }
      showPokeText(line);
    }

    wrap.addEventListener('click', poke);
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        poke();
      }
    });

    return {
      node: node,
      setExpression: setExpression,
      poke: poke,
      get expression() { return current; }
    };
  }

  return { mount: mount, markup: markup, EXPRESSIONS: EXPRESSIONS };
})();
