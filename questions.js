/* ==========================================================
   questions.js — 公开演示升级版题库 & 观察档案生成逻辑
   特点：
     1. 全程自然口语化，支持 ?from=名字 动态替换委托人
     2. 混合 4 种题型：choice / stickers / slider / text
     3. 真·记忆回调：根据前面真实选过的答案动态接话
     4. 结尾自动生成零泄露的《人类观察档案卡》
   ========================================================== */

window.DIARY = (function () {
  'use strict';

  function getHostName() {
    try {
      var from = (new URLSearchParams(location.search).get('from') || '').trim();
      if (from) return from.slice(0, 12);
    } catch (e) {}
    return '';
  }

  var host = getHostName();
  var sponsorText = host
    ? (host + ' 偷偷拜托我来采访你一下，说你是她觉得很有意思的那种人。')
    : '有一位不愿透露姓名的朋友拜托我来采访你一下，说你是她身边很有意思的那种人。';

  var questions = [

    /* ---------------- 0 · 开场 ---------------- */
    {
      id: 'q0',
      lines: [
        '嗨，我是奶油。',
        sponsorText,
        '我在整理一本《人类观察日记》，你被随机抽中当第 001 号样本了。',
        '……听起来有点中二，但我带了小本本，是认真的。'
      ],
      prompt: '大概两分钟，配合我聊几句？',
      type: 'choice',
      choices: [
        { id: 'go',    label: '行，看你想问啥', face: 'happy' },
        { id: 'tease', label: '她是不是又闲得发慌（但行吧）', face: 'shock' }
      ],
      reply: function (picked) {
        if (picked === 'tease') {
          return { text: '嘘，这话我也记上了。行，那正式开录！', face: 'note' };
        }
        return { text: '爽快！那我翻开第一页了。', face: 'happy' };
      }
    },

    /* ---------------- 1 · 当下人类形态 ---------------- */
    {
      id: 'q1',
      prompt: '先打个时间戳。此时此刻，你处于什么人类形态？',
      type: 'choice',
      choices: [
        { id: 'wake',  label: '刚开机，脑子还在加载中', face: 'idle' },
        { id: 'class', label: '在忙正事，但灵魂已出窍', face: 'shock' },
        { id: 'slack', label: '认真摸鱼，勿扰', face: 'happy' },
        { id: 'night', label: '准备躺平，今日电量告急', face: 'idle' }
      ],
      reply: function (picked) {
        var map = {
          wake:  '刚醒的人防备心最低，刚好适合我采访。',
          class: '懂，那我长话短说，不耽误你神游。',
          slack: '我不问你在摸什么，我什么都没看见。',
          night: '那这个刚好，瘫着动动大拇指就行。'
        };
        return { text: map[picked] || '收到，时间戳已盖章。', face: 'idle' };
      }
    },

    /* ---------------- 2 · 自动贩卖机出 bug（感官情境） ---------------- */
    {
      id: 'q2',
      lines: [
        '进入脑洞环节。',
        '假如路边自动贩卖机突然出了 bug，咔哒一下白掉出来一样东西归你。'
      ],
      prompt: '你最想听见哪种声音？',
      type: 'choice',
      choices: [
        { id: 'drink',  label: '🧊 冰块晃荡的一杯刚好想喝的', face: 'happy' },
        { id: 'parcel', label: '📦 快递盒“嘶啦”拆开——正好是惦记很久那个', face: 'note' },
        { id: 'scent',  label: '🕯️ 盖子拧开，飘出一阵超好闻的味道', face: 'note' },
        { id: 'soft',   label: '🧸 扑通一声，砸进怀里的软乎乎', face: 'happy' },
        { id: 'bling',  label: '✨ 叮当响，亮晶晶又好看的小物件', face: 'note' }
      ],
      reply: function (picked) {
        var map = {
          drink:  { text: '一杯冰饮就能收买，你这个人其实挺好哄的。', face: 'happy' },
          parcel: { text: '「惦记很久」这四个字，我拿荧光笔画个重点。', face: 'note' },
          scent:  { text: '靠味道记住幸福感的人，品味一般都挺细的。', face: 'note' },
          soft:   { text: '看来你对“摸起来有安全感”这件事毫无抵抗力。', face: 'happy' },
          bling:  { text: '颜控实锤！好看就是第一生产力。', face: 'note' }
        };
        return map[picked] || { text: '行，这个声音我记下了。', face: 'note' };
      }
    },

    /* ---------------- 3 · 视觉贴纸多选（审美色系 + 质感） ---------------- */
    {
      id: 'q3',
      lines: [
        '接下来玩个贴贴纸。',
        '如果要给你的桌面或房间一键换肤——'
      ],
      prompt: '挑 2 张最戳你的风格贴纸吧：',
      type: 'stickers',
      stickers: {
        min: 1,
        max: 2,
        tip: '点选 1～2 张，再点一次可以撕掉',
        items: [
          { id: 'cream',  label: '奶油暖调', sub: '米白 / 焦糖 / 温柔', swatches: ['#FFFBF2', '#FFD966', '#D9A773'] },
          { id: 'mono',   label: '极简黑白', sub: '利落 / 克制 / 质感', swatches: ['#FFFFFF', '#BDBDBD', '#2C2C2C'] },
          { id: 'forest', label: '森林木质', sub: '植物 / 原木 / 松弛', swatches: ['#A8D8B9', '#6B8E6E', '#C89F74'] },
          { id: 'sweet',  label: '粉甜少女', sub: '草莓奶 / 亮晶晶',     swatches: ['#FFD6E0', '#FFB3A7', '#FFF0BF'] },
          { id: 'design', label: '小众设计', sub: '不想跟别人撞款',     swatches: ['#8FA8D8', '#FFD966', '#3D2B1F'] },
          { id: 'useful', label: '顺手实用', sub: '天天用得到才开心',   swatches: ['#E5F5EB', '#F3D299', '#7A6252'] }
        ]
      },
      reply: function (picked, answers) {
        var list = Array.isArray(picked) ? picked : [];
        if (list.indexOf('cream') > -1) {
          return { text: '居然选了奶油暖调……跟我一个色系，你眼光真好。', face: 'happy' };
        }
        if (list.indexOf('useful') > -1 && list.indexOf('design') > -1) {
          return { text: '既要小众好看又要天天用得上——要求很精准，我记牢了。', face: 'note' };
        }
        if (answers.q2 === 'bling' && list.indexOf('sweet') > -1) {
          return { text: '亮晶晶配粉甜风，你心里住着个挺浪漫的小孩吧。', face: 'happy' };
        }
        if (list.indexOf('mono') > -1) {
          return { text: '极简派！那太花里胡哨的东西估计入不了你的眼。', face: 'note' };
        }
        return { text: '贴好了！你的视觉氛围我大概有画面了。', face: 'note' };
      }
    },

    /* ---------------- 4 · 收藏夹考古（单选 + 轻量追问） ---------------- */
    {
      id: 'q4',
      lines: [
        '做个小小的消费田野调查。',
        '别装，每个人的收藏夹或购物车里都有个「好想要但还没下单」的角落。'
      ],
      prompt: '你最近往里塞得最多的是哪一类？',
      type: 'choice',
      choices: [
        { id: 'wear',  label: '穿搭 / 配饰 / 包包', face: 'note' },
        { id: 'scent', label: '香氛 / 护手霜 / 香香的东西', face: 'note' },
        { id: 'cute',  label: '没啥大用但可爱到发疯的小摆件', face: 'happy' },
        { id: 'tech',  label: '数码配件 / 提升幸福感的小电器', face: 'note' },
        { id: 'desk',  label: '文具 / 手账 / 桌面好物', face: 'note' },
        { id: 'food',  label: '好吃的零食或茶饮', face: 'happy' },
        { id: 'none',  label: '我最近无欲无求，像个圣人', face: 'shock' }
      ],
      reply: function (picked, answers) {
        if (picked === 'scent' && answers.q2 === 'scent') {
          return { text: '等等，你今天第二次 cue 到“香香的”了！我拿红笔圈出来了。', face: 'note' };
        }
        var map = {
          wear:  { text: '穿搭和配饰！看来你是注重日常氛围的人。', face: 'note' },
          scent: { text: '香香的东西，心情不好时闻一下确实很治愈。', face: 'note' },
          cute:  { text: '「没用但可爱」——成年人最合理的快乐理由。', face: 'happy' },
          tech:  { text: '数码小物件，看来你对好用这件事挺讲究的。', face: 'note' },
          desk:  { text: '桌面和文具控！属于一进杂货铺就走不动道那种吧。', face: 'note' },
          food:  { text: '吃的！全宇宙最实在、最不踩雷的快乐。', face: 'happy' },
          none:  { text: '真的吗？我不信，但出于职业素养我先假装信了。', face: 'shock' }
        };
        return map[picked] || { text: '记在小本本里了。', face: 'note' };
      },
      followUp: {
        id: 'q4b',
        prompt: '能偷偷剧透两三个字吗？具体是个啥，我保证不笑你。',
        type: 'text',
        text: {
          placeholder: '比如：某款杯子 / 蓝牙耳机壳 / 抹茶味点心…（不想写可跳过）',
          submitLabel: '悄悄记上',
          skipLabel: '保密'
        },
        reply: function (val) {
          if (val) return { text: '收到！这句我一个字不改地抄下来了。', face: 'note' };
          return { text: '行，保留神秘感也是人类魅力的一部分。', face: 'idle' };
        }
      }
    },

    /* ---------------- 5 · 消费人格 ---------------- */
    {
      id: 'q5',
      prompt: '顺便好奇一下，你平时买东西属于哪一派？',
      type: 'choice',
      choices: [
        { id: 'impulse', label: '看对眼就冲，快乐不过夜', face: 'happy' },
        { id: 'cart',    label: '加购放一个月，冷静到忘记', face: 'idle' },
        { id: 'compare', label: '全网比价三天，最后省下八块', face: 'shock' },
        { id: 'push',    label: '自己舍不得买，需要有人推一把', face: 'note' },
        { id: 'save',    label: '铁公鸡攒钱派，能不花就不花', face: 'idle' }
      ],
      reply: function (picked, answers) {
        if (picked === 'cart' && answers.q4 && answers.q4 !== 'none') {
          return { text: '哈哈果然！刚刚说收藏夹有货，我就猜你是养蛊派。', face: 'happy' };
        }
        var map = {
          impulse: { text: '行动力拉满！喜欢的东西绝不让它过夜。', face: 'happy' },
          cart:    { text: '购物车里一定躺着不少「曾经的心动」吧。', face: 'note' },
          compare: { text: '比价三天省八块，但那种赢了的爽感无价！', face: 'happy' },
          push:    { text: '原来你是那种自己犹豫半天、被帮着拍板反而超开心的人。', face: 'note' },
          save:    { text: '理性消费模范！看来华而不实的东西骗不到你。', face: 'note' }
        };
        return map[picked] || { text: '懂了，消费画像完成。', face: 'idle' };
      }
    },

    /* ---------------- 6 · 桌面拉黑名单（雷区 + 中场撒星星） ---------------- */
    {
      id: 'q6',
      celebrateAfter: true,
      lines: [
        '中场休息，来点吐槽解压！',
        '如果允许你一键拉黑一种出现在你桌子上的东西——'
      ],
      prompt: '你第一个叉掉谁？',
      type: 'choice',
      choices: [
        { id: 'loud',    label: '配色太花、长得太吵的', face: 'note' },
        { id: 'sweet',   label: '过于粉嫩甜腻、像十年前少女风的', face: 'note' },
        { id: 'pricey',  label: '贵到离谱、收着浑身有负担的', face: 'note' },
        { id: 'useless', label: '除了吃灰毫无用处的摆设', face: 'note' },
        { id: 'regift',  label: '我嘴上夸好看，回头可能默默挂闲鱼', face: 'shock' }
      ],
      reply: function (picked) {
        var map = {
          loud:    { text: '素净耐看派！花里胡哨直接拉黑，记死。', face: 'note' },
          sweet:   { text: '收到！芭比粉和过度甜腻直接叉掉。', face: 'note' },
          pricey:  { text: '太懂了，太贵重反而让人不自在，这条划三条横线。', face: 'note' },
          useless: { text: '实用主义万岁！吃灰摆件退散。', face: 'note' },
          regift:  { text: '哇你好诚实！我假装没听见，但小本本已经写满了。', face: 'shock' }
        };
        return map[picked] || { text: '雷区已标红！', face: 'note' };
      }
    },

    /* ---------------- 7 · 空闲下午（兴趣与陪伴） ---------------- */
    {
      id: 'q7',
      lines: ['进度过半啦，撒一把星星鼓励一下！'],
      prompt: '假如明天突然白嫖到一个完全空闲的下午，你会怎么花？',
      type: 'choice',
      choices: [
        { id: 'sleep',  label: '睡到自然醒，顺便和床焊死', face: 'happy' },
        { id: 'eat',    label: '出门觅食逛街，吃顿狠的', face: 'happy' },
        { id: 'make',   label: '捣鼓手工、画画、拍照或剪片', face: 'happy' },
        { id: 'screen', label: '打游戏 / 追剧 / 沉浸式刷手机', face: 'idle' },
        { id: 'people', label: '约想见的人线下见面聊天', face: 'happy' }
      ],
      reply: function (picked) {
        var map = {
          sleep:  '睡眠补电派！你最近是不是有点缺觉呀。',
          eat:    '把快乐交给美食和压马路，太会生活了。',
          make:   '动手创作型人类！怪不得气质跟别人不太一样。',
          screen: '电子榨菜配软沙发，最稳妥的快乐配方。',
          people: '要面对面见到的那种。你其实很重感情吧。'
        };
        return { text: map[picked] || '听起来是个很棒的下午。', face: 'happy' };
      }
    },

    /* ---------------- 8 · 手绘滑块（惊喜与相处偏好） ---------------- */
    {
      id: 'q8',
      lines: ['来滑一下刻度条。'],
      prompt: '在「被别人安排惊喜」这件事上，你的心跳承受力在哪一档？',
      type: 'slider',
      slider: {
        initial: 2,
        leftLabel: '提前剧透派',
        rightLabel: '越神秘越爽',
        submitLabel: '就定这一档',
        stops: [
          { id: 'ask',      label: '提前问我，别让我猜',     desc: '讨厌失控感，明明白白商量好最安心',       face: 'think' },
          { id: 'quiet',    label: '别声张，悄悄来就好',     desc: '不需要大阵仗，两个人知道的小默契最戳我', face: 'idle'  },
          { id: 'together', label: '拉我一起去挑最开心',     desc: '重点不是结果，是一起逛一起挑的那个下午', face: 'happy' },
          { id: 'hint',     label: '给点小线索，保留一点神秘', desc: '半猜半惊喜，心跳刚刚好',                 face: 'note'  },
          { id: 'surprise', label: '直接空降，千万别提前问！', desc: '拆开那一秒的“哇塞”才是最爽的',           face: 'shock' }
        ]
      },
      reply: function (picked) {
        var map = {
          ask:      { text: '明白！提前打招呼才不会踩到你的边界感。', face: 'note' },
          quiet:    { text: '悄悄的小浪漫，不搞社死大场面，懂你。', face: 'note' },
          together: { text: '一起去挑！看来陪伴本身比东西更让你开心。', face: 'happy' },
          hint:     { text: '留三分悬念，既有期待又不慌，好会拿捏。', face: 'note' },
          surprise: { text: '哇，硬核惊喜玩家！不过前提是得安排到你心坎上吧。', face: 'happy' }
        };
        return map[picked] || { text: '心跳刻度已校准！', face: 'note' };
      }
    },

    /* ---------------- 9 · 温柔小确幸（低成本高命中） ---------------- */
    {
      id: 'q9',
      lines: ['最后一个正经问题啦。'],
      prompt: '有没有什么很小很小的东西——小到你平时懒得跟人提，但真拥有了会暗爽一整天？',
      promptTail: ['不用贵，越冷门、越具体越好玩。'],
      type: 'text',
      text: {
        placeholder: '写两个字也行，想不出来就跳过',
        submitLabel: '就是这个',
        skipLabel: '一时想不出'
      },
      reply: function (val) {
        if (val) return { text: '哎呀，这条太珍贵了，我用两层胶带贴进日记本。', face: 'note' };
        return { text: '行！说明你平时就挺容易满足的，这也很好。', face: 'idle' };
      }
    },

    /* ---------------- 10 · 搞笑三选一授权 ---------------- */
    {
      id: 'q10',
      lines: [
        '采访正式收工！',
        '谢谢你陪一只奶油团子聊了这么多。'
      ],
      prompt: '我可以把今天的观察记录封存进这本日记里吗？',
      type: 'choice',
      choices: [
        { id: 'sure',  label: '记吧，随便写', face: 'happy' },
        { id: 'brief', label: '行，但别写太细', face: 'idle' },
        { id: 'font',  label: '可以，但字体给我调大一点', face: 'shock' }
      ],
      reply: function (picked) {
        var map = {
          sure:  { text: '好嘞，那我再多画两颗小星星装饰一下！', face: 'happy' },
          brief: { text: '成交，我只留最闪光的几条重点。', face: 'note' },
          font:  { text: '……好的，特大号加粗！（其实字号改不了，但气势到位了。）', face: 'happy' }
        };
        return map[picked] || { text: '盖章生效！', face: 'happy' };
      }
    }
  ];

  /* ==========================================================
     根据非敏感维度生成《人类观察档案卡》（零泄露情报）
     ========================================================== */
  function buildProfile(answers) {
    var stickers = Array.isArray(answers.q3) ? answers.q3 : [];
    var vibe = stickers[0] || 'cream';

    var prefixMap = {
      cream:  '奶油系',
      mono:   '极简系',
      forest: '森林系',
      sweet:  '糖霜系',
      design: '灵感系',
      useful: '顺手美学'
    };

    var roleMap = {
      sleep:  '慢充蓄电家',
      eat:    '快乐觅食家',
      make:   '野生造物主',
      screen: '松弛漫游者',
      people: '温热联结者'
    };

    var timeTagMap = {
      wake:  '刚开机人类',
      class: '灵魂出窍选手',
      slack: '专业摸鱼师',
      night: '深夜低电量'
    };

    var styleTagMap = {
      cream:  '暖调审美',
      mono:   '克制留白',
      forest: '松弛自然',
      sweet:  '浪漫细节控',
      design: '拒绝撞款',
      useful: '实用至上'
    };

    var socialTagMap = {
      ask:      '喜欢明明白白',
      quiet:    '偏爱悄悄默契',
      together: '享受一起参与',
      hint:     '三分悬念派',
      surprise: '惊喜心动体质'
    };

    var archetype = (prefixMap[vibe] || '松弛系') + (roleMap[answers.q7] || '生活观察家');
    var tags = [];
    if (timeTagMap[answers.q1]) tags.push('#' + timeTagMap[answers.q1]);
    if (styleTagMap[vibe]) tags.push('#' + styleTagMap[vibe]);
    if (socialTagMap[answers.q8]) tags.push('#' + socialTagMap[answers.q8]);
    if (!tags.length) tags = ['#第001号样本', '#真实可爱'];

    var foot = '经奶油现场鉴定：这是一个有自己小世界、值得被认真记住的人类样本。';

    return {
      sampleNo: '001',
      title: '人类观察档案卡',
      archetype: archetype,
      tags: tags,
      foot: foot,
      seal: '奶油核准'
    };
  }

  return {
    host: host,
    questions: questions,
    closingLines: [
      '哒哒——第 001 号样本，收录完毕！',
      '给你盖了个章，这张观察档案卡可以长按或截图留作纪念哦。'
    ],
    buildProfile: buildProfile
  };
})();
