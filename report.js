/* ==========================================================
   report.js — 创作者视角：秘密送礼情报单 + 对话溯源回放
   职责：
     1. 把前面看似轻松聊天的代号答案，翻译成可执行的人话情报 4 宫格
     2. 高亮展示对方亲手打出的原话
     3. 完整还原对话流并标出每条情报的来源字段（不做任何猜测）
     4. 提供一份“示例访客数据”，方便面试官/路人 3 秒预览完整闭环
   ========================================================== */

window.SecretReport = (function () {
  'use strict';

  var SAMPLE_ANSWERS = {
    q0:  'tease',
    q1:  'slack',
    q2:  'scent',
    q3:  ['cream', 'design'],
    q4:  'scent',
    q4b: '最近刷到一个雪松味的无火香薰，瓶子像奶油陶器',
    q5:  'push',
    q6:  'useless',
    q7:  'make',
    q8:  'quiet',
    q9:  '一只手感特别好的复古抹茶色陶瓷杯',
    q10: 'font'
  };

  var MAP_Q2 = {
    drink:  '当下感满足（好喝的饮品 / 精致茶咖）',
    parcel: '惦记很久的愿望清单款',
    scent:  '香氛 / 气味疗愈类',
    soft:   '软乎乎、有陪伴感的毛绒/织物',
    bling:  '高颜值、带点闪光的精致饰品/摆件'
  };

  var MAP_Q4 = {
    wear:  '穿搭 / 配饰 / 包包',
    scent: '香氛 / 护手霜 / 气味好物',
    cute:  '可爱氛围小摆件',
    tech:  '数码配件 / 实用小电器',
    desk:  '文具 / 手账 / 桌面好物',
    food:  '高颜值零食 / 茶饮',
    none:  '近期物欲偏低（优先看原话或实用日常款）'
  };

  var MAP_Q5 = {
    impulse: '喜欢就不隔夜 → 挑她还没刷到的小众新品更容易惊喜',
    cart:    '购物车养蛊派 → 帮她清空纠结很久的那件最戳心',
    compare: '精明比价派 → 选质感明显越级、她平时舍不得加预算的款',
    push:    '自己舍不得下手 → 直接帮她拿下“想要但一直没买”的最稳',
    save:    '理性攒钱派 → 一定要实用、耐看、不会让她觉得浪费钱'
  };

  var MAP_Q3 = {
    cream:  '奶油米白 / 暖调焦糖',
    mono:   '黑白灰 / 极简高级',
    forest: '原木绿植 / 自然松弛',
    sweet:  '粉甜少女 / 亮晶晶',
    design: '小众有设计感（拒绝撞款）',
    useful: '顺手高频实用（每天都能用上）'
  };

  var MAP_Q6 = {
    loud:    '配色太花、视觉太吵的款式',
    sweet:   '过于粉嫩甜腻的传统少女风',
    pricey:  '贵到让人有心理负担的重礼（控好预算！）',
    useless: '只能摆着吃灰的华而不实摆件',
    regift:  '踩不到点会被默默挂闲鱼（务必紧扣她的审美和原话）'
  };

  var MAP_Q8 = {
    ask:      '提前沟通确认，别搞突然袭击',
    quiet:    '低调悄悄送，不要在人多时起哄',
    together: '约她一起去逛、一起挑，重点是陪伴体验',
    hint:     '给一点小预告留三分悬念，不要完全保密也别全剧透',
    surprise: '直接空降惊喜！保密到底，拆开瞬间最加分'
  };

  var MAP_Q7 = {
    sleep:  '最近可能偏累，助眠/宅家舒适类加分',
    eat:    '吃货属性，配一顿好饭或小甜点一起送更稳',
    make:   '喜欢动手创作，有设计感或可 DIY 的元素会戳她',
    screen: '居家娱乐党，桌面/沙发周边使用频率超高',
    people: '重情感联结，手写小卡片比贵重包装更打动她'
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function has(obj, k) {
    return Object.prototype.hasOwnProperty.call(obj, k);
  }

  function formatStickers(arr) {
    if (!Array.isArray(arr) || !arr.length) return '暂未采集到（答完第 3 题解锁）';
    return arr.map(function (id) { return MAP_Q3[id] || id; }).join(' ＋ ');
  }

  /* 还原真实对话记录（严格照题目顺序，绝不编造） */
  function buildReplayItems(answers) {
    var D = window.DIARY;
    var items = [];

    function pushQuestion(q) {
      if (!has(answers, q.id)) return;
      var val = answers[q.id];

      items.push({
        who: 'cream',
        text: q.prompt || (q.lines && q.lines[q.lines.length - 1]) || '',
        meta: q.id + ' · 提问'
      });

      var display = '';
      if (q.type === 'text') {
        display = val ? val : '（对方点了跳过）';
      } else if (q.type === 'stickers') {
        var list = Array.isArray(val) ? val : [];
        display = list.map(function (id) {
          var found = (q.stickers.items || []).filter(function (x) { return x.id === id; })[0];
          return found ? found.label : id;
        }).join(' ＋ ');
      } else if (q.type === 'slider') {
        var stop = (q.slider.stops || []).filter(function (x) { return x.id === val; })[0];
        display = stop ? stop.label : String(val);
      } else {
        var choice = (q.choices || []).filter(function (x) { return x.id === val; })[0];
        display = choice ? choice.label : String(val);
      }

      items.push({
        who: 'me',
        text: display,
        meta: q.id + ' ← 原始值：' + JSON.stringify(val)
      });

      if (q.followUp) pushQuestion(q.followUp);
    }

    D.questions.forEach(pushQuestion);
    return items;
  }

  function renderHtml(answers, opts) {
    opts = opts || {};
    var keys = Object.keys(answers);
    var isSample = !!opts.isSample;
    var answeredCount = keys.length;

    var banner =
      '<div class="secret-banner">' +
        (isSample
          ? '<strong>当前正在预览「示例访客」的完整情报单</strong>（供快速体验闭环）。'
          : (answeredCount === 0
              ? '<strong>你还没开始答题呢！</strong> 可以先关掉体验 1 分钟对话，或者直接点下方按钮载入一份「示例访客数据」，3 秒看完后台反差效果。'
              : '<strong>这就是“无痕摸底”的真相：</strong>对方全程以为在玩可爱的人类观察测试，后台已经把聊天翻译成了下面这份送礼决策单（已采集 ' + answeredCount + ' 项）。')) +
        '<div class="secret-banner__actions">' +
          (!isSample
            ? '<button type="button" class="secret-btn secret-btn--accent" data-action="load-sample">⚡ 载入示例访客看满血效果</button>'
            : '<button type="button" class="secret-btn secret-btn--accent" data-action="load-real">← 切回我刚才的真实答题</button>') +
          '<button type="button" class="secret-btn" data-action="copy-summary">📋 复制文字版情报</button>' +
        '</div>' +
      '</div>';

    var dirMain = has(answers, 'q4') ? (MAP_Q4[answers.q4] || answers.q4) : '尚未答到第 4 题';
    var dirHint = [];
    if (has(answers, 'q2')) dirHint.push('直觉偏好：' + (MAP_Q2[answers.q2] || answers.q2));
    if (has(answers, 'q5')) dirHint.push(MAP_Q5[answers.q5] || '');

    var styleMain = formatStickers(answers.q3);
    var styleHint = has(answers, 'q7') ? ('补充线索：' + (MAP_Q7[answers.q7] || '')) : '答完第 7 题后补充陪伴/场景线索';

    var warnMain = has(answers, 'q6') ? (MAP_Q6[answers.q6] || answers.q6) : '尚未答到第 6 题';
    var warnHint = '选品前先对照这条排雷，避免踩坑';

    var wayMain = has(answers, 'q8') ? (MAP_Q8[answers.q8] || answers.q8) : '尚未答到第 8 题';
    var wayHint = '决定你是直接给惊喜、悄悄送还是约着一起挑';

    var grid =
      '<div class="intel-grid">' +
        '<div class="intel-card">' +
          '<div class="intel-card__k">🎯 锁定方向（q2 + q4 + q5）</div>' +
          '<div class="intel-card__v">' + esc(dirMain) + '</div>' +
          (dirHint.length ? '<div class="intel-card__hint">' + esc(dirHint.join('；')) + '</div>' : '') +
        '</div>' +
        '<div class="intel-card intel-card--mint">' +
          '<div class="intel-card__k">🎨 审美底色（q3 + q7）</div>' +
          '<div class="intel-card__v">' + esc(styleMain) + '</div>' +
          '<div class="intel-card__hint">' + esc(styleHint) + '</div>' +
        '</div>' +
        '<div class="intel-card intel-card--warn">' +
          '<div class="intel-card__k">🚫 绝对避雷（q6）</div>' +
          '<div class="intel-card__v">' + esc(warnMain) + '</div>' +
          '<div class="intel-card__hint">' + esc(warnHint) + '</div>' +
        '</div>' +
        '<div class="intel-card">' +
          '<div class="intel-card__k">💌 最佳交付方式（q8）</div>' +
          '<div class="intel-card__v">' + esc(wayMain) + '</div>' +
          '<div class="intel-card__hint">' + esc(wayHint) + '</div>' +
        '</div>' +
      '</div>';

    var q4b = (answers.q4b || '').trim();
    var q9  = (answers.q9  || '').trim();

    var quotes =
      '<div class="quote-box">' +
        '<div class="quote-box__title">✍️ 她亲手打出的原话（最值钱的情报）</div>' +
        '<div class="quote-item">' +
          '<span class="quote-item__src">来自 q4b · 收藏夹里没舍得买的东西：</span>' +
          (q4b ? '<span class="quote-mark">“' + esc(q4b) + '”</span>' : '<span>（未填写或暂未答到）</span>') +
        '</div>' +
        '<div class="quote-item">' +
          '<span class="quote-item__src">来自 q9 · 拥有了会暗爽一整天的小东西：</span>' +
          (q9 ? '<span class="quote-mark">“' + esc(q9) + '”</span>' : '<span>（未填写或暂未答到）</span>') +
        '</div>' +
      '</div>';

    var replayList = buildReplayItems(answers);
    var replayHtml =
      '<div class="replay-section">' +
        '<div class="replay-head">' +
          '<span class="replay-head__t">📜 对话溯源回放（逐题对照，不做猜测）</span>' +
        '</div>' +
        (replayList.length
          ? '<div class="replay-log">' + replayList.map(function (it) {
              return '' +
                '<div class="replay-row' + (it.who === 'me' ? ' replay-row--me' : '') + '">' +
                  '<div class="replay-bub">' + esc(it.text) + '</div>' +
                  '<div class="replay-meta">' + esc(it.meta) + '</div>' +
                '</div>';
            }).join('') + '</div>'
          : '<p style="font-size:12.5px;color:var(--ink-soft);margin:0;">暂无记录。答几题或者点上方「载入示例访客」就能看到完整回放。</p>') +
        '<details class="replay-raw">' +
          '<summary>展开原始 JSON 数据（工程对账视图）</summary>' +
          '<pre>' + esc(JSON.stringify(answers, null, 2)) + '</pre>' +
        '</details>' +
      '</div>';

    return banner + grid + quotes + replayHtml;
  }

  function buildPlainSummary(answers) {
    var lines = [
      '【人类观察日记 · 秘密送礼情报单】',
      '1. 锁定方向：' + (MAP_Q4[answers.q4] || '未答') + (answers.q2 ? (' / ' + MAP_Q2[answers.q2]) : ''),
      '2. 审美色系：' + formatStickers(answers.q3),
      '3. 绝对避雷：' + (MAP_Q6[answers.q6] || '未答'),
      '4. 交付方式：' + (MAP_Q8[answers.q8] || '未答'),
      '5. 原话（收藏夹）：' + (answers.q4b || '未填'),
      '6. 原话（暗爽小物）：' + (answers.q9 || '未填')
    ];
    return lines.join('\n');
  }

  return {
    SAMPLE_ANSWERS: SAMPLE_ANSWERS,
    renderHtml: renderHtml,
    buildPlainSummary: buildPlainSummary
  };
})();
