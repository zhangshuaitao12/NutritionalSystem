/**
 * 营养宣教 mock：宣教资料库 / 运动项目 / 食谱 / 交换份 / 膳食宝塔 + 患者记录
 */
;(function (global) {
  var TYPE_META = {
    edu: { label: '营养宣教', short: '宣教' },
    exercise: { label: '运动指导', short: '运动' },
    recipe: { label: '食谱推荐', short: '食谱' },
    exchange: { label: '食物交换份', short: '交换份' },
    pagoda: { label: '膳食宝塔', short: '宝塔' },
  }

  var EDU_CATEGORIES = [
    '呼吸系统疾病',
    '神经系统疾病',
    '消化系统疾病',
    '肾脏疾病',
    '肿瘤患者',
    '妊娠期疾病',
    '儿科疾病',
    '外科围术期与器官移植患者',
    '血液系统疾病',
    '食物过敏与食物不耐受',
    '营养素缺乏',
    '人群膳食指南',
    '食疗药膳',
    '骨科疾病',
    '妇科疾病',
    '其他疾病',
  ]

  var EDU_TEMPLATES = [
    {
      id: 'et1',
      scope: 'public',
      category: '肿瘤患者',
      name: '肿瘤缺铁性贫血的健康营养宣教',
      desc: '肿瘤相关贫血饮食与铁剂要点',
      content:
        '<p>肿瘤患者缺铁性贫血的原因较多，治疗时间较长，需持续关注饮食与铁剂使用。</p>' +
        '<p><b>■ 饮食营养方式</b></p>' +
        '<ol><li>适当增加动物性食物摄入，如动物血、瘦肉、鱼类等。</li>' +
        '<li>搭配富含维生素 C 的食物促进铁吸收；避免茶、咖啡与含铁餐同食。</li></ol>' +
        '<p><b>■ 食物选择</b></p>' +
        '<p>宜选：瘦肉、动物血、黑木耳、芝麻、绿叶菜、柑橘类水果等。</p>' +
        '<p>宜少：浓茶、咖啡、高磷加工食品等。</p>' +
        '<p><b>■ 铁剂治疗</b></p>' +
        '<p>口服铁剂宜空腹或餐间服用；如有胃肠不适可改为餐后，并遵医嘱调整疗程。</p>',
    },
    {
      id: 'et2',
      scope: 'public',
      category: '呼吸系统疾病',
      name: '慢性阻塞性肺疾病营养宣教',
      desc: 'COPD 能量蛋白与进餐节奏',
      content:
        '<p>慢阻肺患者常伴能量消耗增加与食欲下降，需保证优质蛋白与适量能量。</p>' +
        '<p>建议少食多餐，餐后避免立即平卧；限制产气食物，按医嘱调整液体与盐分。</p>',
    },
    {
      id: 'et3',
      scope: 'public',
      category: '肾脏疾病',
      name: '慢性肾脏病低蛋白饮食宣教',
      desc: 'CKD 蛋白质量与优质蛋白比例',
      content:
        '<p>在医师指导下控制蛋白质总量，优先选择优质蛋白；注意钾、磷与钠的摄入限制。</p>',
    },
    {
      id: 'et4',
      scope: 'public',
      category: '消化系统疾病',
      name: '肝硬化腹水饮食宣教',
      desc: '限钠、优质蛋白与分期进食',
      content: '<p>限钠饮食，保证优质蛋白；有肝性脑病风险时按医嘱调整蛋白来源与总量。</p>',
    },
    {
      id: 'et5',
      scope: 'public',
      category: '妊娠期疾病',
      name: '妊娠期糖尿病营养宣教',
      desc: '餐次分配与碳水总量管理',
      content: '<p>控制总能量与碳水质量，规律三餐+加餐；监测血糖并配合运动指导。</p>',
    },
    {
      id: 'et9',
      scope: 'public',
      category: '消化系统疾病',
      name: '2型糖尿病饮食营养宣教',
      desc: '控糖、餐次分配与食物交换',
      content:
        '<p>控制总能量与精制碳水，优先选择低 GI 主食；规律三餐并配合加餐，避免低血糖。</p>' +
        '<p>增加蔬菜与优质蛋白，限制含糖饮料与高油煎炸食品；按医嘱监测血糖。</p>',
    },
    {
      id: 'et6',
      scope: 'public',
      category: '营养素缺乏',
      name: '维生素D缺乏营养宣教',
      desc: '日照、饮食与补充剂提示',
      content: '<p>适当日照；增加富含维生素 D 食物；补充剂剂量遵医嘱。</p>',
    },
    {
      id: 'et7',
      scope: 'personal',
      category: '肿瘤患者',
      name: '本科室·放化疗期间饮食要点',
      desc: '个人常用模板',
      content: '<p>放化疗期间少食多餐，关注恶心呕吐期的耐受食物，保证液体摄入。</p>',
    },
    {
      id: 'et8',
      scope: 'public',
      category: '食物过敏与食物不耐受',
      name: '食物过敏原回避宣教',
      desc: '标签阅读与交叉污染防范',
      content: '<p>明确过敏原后严格回避；阅读预包装食品标签；注意外食交叉污染风险。</p>',
    },
  ]

  /** 运动类型 → 运动项目（含 MET + 默认频次/次数/min/次） */
  function exLibItem(id, name, met, freqPeriod, freqCount, durationMin) {
    return {
      id: id,
      name: name,
      met: met,
      freqPeriod: freqPeriod || 'week',
      freqCount: freqCount != null ? freqCount : 3,
      durationMin: durationMin != null ? durationMin : 30,
    }
  }

  var EXERCISE_TYPES = [
    {
      id: 'walk',
      name: '走路',
      items: [
        exLibItem('ex-walk-1', '散步', 2.5, 'week', 5, 40),
        exLibItem('ex-walk-2', '爬楼梯', 8.0, 'week', 3, 15),
        exLibItem('ex-walk-3', '跑步上楼', 15.0, 'week', 2, 10),
        exLibItem('ex-walk-4', '遛狗', 3.0, 'day', 1, 30),
        exLibItem('ex-walk-5', '爬山', 8.0, 'month', 2, 60),
        exLibItem('ex-walk-6', '竞走', 6.5, 'week', 3, 30),
        exLibItem('ex-walk-7', '慢走', 3.0, 'day', 1, 30),
        exLibItem('ex-walk-8', '快走', 4.5, 'week', 5, 30),
      ],
    },
    {
      id: 'run',
      name: '跑步',
      items: [
        exLibItem('ex-run-1', '慢跑', 7.0, 'week', 3, 30),
        exLibItem('ex-run-2', '快走跑结合', 6.0, 'week', 3, 30),
        exLibItem('ex-run-3', '中速跑', 9.0, 'week', 2, 25),
        exLibItem('ex-run-4', '间歇跑', 10.0, 'week', 2, 20),
      ],
    },
    {
      id: 'ball',
      name: '球类',
      items: [
        exLibItem('ex-ball-1', '羽毛球（休闲）', 5.5, 'week', 2, 40),
        exLibItem('ex-ball-2', '乒乓球', 4.0, 'week', 2, 40),
        exLibItem('ex-ball-3', '篮球（休闲）', 6.0, 'week', 2, 40),
        exLibItem('ex-ball-4', '网球（单打）', 7.0, 'week', 2, 45),
      ],
    },
    {
      id: 'sport',
      name: '体育运动',
      items: [
        exLibItem('ex-sport-1', '骑自行车（休闲）', 4.0, 'week', 3, 40),
        exLibItem('ex-sport-2', '太极拳', 3.0, 'week', 4, 30),
        exLibItem('ex-sport-3', '广播操', 3.5, 'day', 1, 15),
        exLibItem('ex-sport-4', '瑜伽（基础）', 2.5, 'week', 3, 40),
      ],
    },
    {
      id: 'swim',
      name: '游泳',
      items: [
        exLibItem('ex-swim-1', '游泳（慢速）', 5.0, 'week', 2, 30),
        exLibItem('ex-swim-2', '游泳（中等）', 6.0, 'week', 2, 30),
        exLibItem('ex-swim-3', '游泳（快速）', 8.0, 'week', 2, 25),
        exLibItem('ex-swim-4', '水中行走', 2.5, 'week', 3, 30),
      ],
    },
    {
      id: 'dance',
      name: '舞蹈',
      items: [
        exLibItem('ex-dance-1', '广场舞', 3.5, 'week', 4, 40),
        exLibItem('ex-dance-2', '舞蹈（慢速）', 3.0, 'week', 3, 40),
        exLibItem('ex-dance-3', '舞蹈（中速）', 5.0, 'week', 3, 40),
        exLibItem('ex-dance-4', '有氧操', 6.5, 'week', 3, 30),
      ],
    },
    {
      id: 'cond',
      name: '调节训练',
      items: [
        exLibItem('ex-cond-1', '拉伸放松', 2.0, 'day', 1, 15),
        exLibItem('ex-cond-2', '呼吸训练', 2.0, 'day', 2, 10),
        exLibItem('ex-cond-3', '平衡训练', 2.5, 'week', 4, 15),
        exLibItem('ex-cond-4', '柔韧训练', 2.5, 'week', 3, 20),
      ],
    },
    {
      id: 'core',
      name: '核心训练',
      items: [
        exLibItem('ex-core-1', '抗阻训练（轻）', 3.5, 'week', 3, 25),
        exLibItem('ex-core-2', '抗阻训练（中）', 5.0, 'week', 3, 30),
        exLibItem('ex-core-3', '平板支撑', 3.0, 'week', 4, 10),
        exLibItem('ex-core-4', '徒手力量', 4.0, 'week', 3, 25),
      ],
    },
    {
      id: 'daily',
      name: '日常生活',
      items: [
        exLibItem('ex-daily-1', '家务清洁', 3.0, 'day', 1, 30),
        exLibItem('ex-daily-2', '园艺', 3.5, 'week', 2, 40),
        exLibItem('ex-daily-3', '购物步行', 2.5, 'week', 3, 30),
        exLibItem('ex-daily-4', '上下班步行', 3.0, 'day', 2, 20),
      ],
    },
    {
      id: 'preg',
      name: '孕期锻炼',
      items: [
        exLibItem('ex-preg-1', '孕期慢走', 2.5, 'day', 1, 25),
        exLibItem('ex-preg-2', '孕期瑜伽', 2.5, 'week', 3, 30),
        exLibItem('ex-preg-3', '孕期拉伸', 2.0, 'day', 1, 15),
        exLibItem('ex-preg-4', '水中孕期操', 3.0, 'week', 2, 30),
      ],
    },
  ]

  function flattenExerciseLib() {
    var list = []
    EXERCISE_TYPES.forEach(function (t) {
      ;(t.items || []).forEach(function (it) {
        list.push({
          id: it.id,
          name: it.name,
          met: it.met,
          unit: '分钟',
          typeId: t.id,
          typeName: t.name,
          freqPeriod: it.freqPeriod || 'week',
          freqCount: it.freqCount != null ? it.freqCount : 3,
          durationMin: it.durationMin != null ? it.durationMin : 30,
        })
      })
    })
    return list
  }

  var EXERCISE_LIB = flattenExerciseLib()

  function freqPeriodLabel(period) {
    if (period === 'day') return '每天'
    if (period === 'month') return '每月'
    return '每周'
  }

  /** 按运动项目库默认填充频次/次数/min/次；可覆盖 */
  function exItem(id, overrides) {
    var row = EXERCISE_LIB.find(function (x) {
      return x.id === id
    })
    overrides = overrides || {}
    var freqPeriod = overrides.freqPeriod || (row && row.freqPeriod) || 'week'
    var freqCount =
      overrides.freqCount != null
        ? overrides.freqCount
        : row && row.freqCount != null
          ? row.freqCount
          : 3
    var durationMin =
      overrides.durationMin != null
        ? overrides.durationMin
        : row && row.durationMin != null
          ? row.durationMin
          : 30
    return {
      exerciseId: id,
      name: row ? row.name : id,
      met: row ? row.met : 3,
      typeId: row ? row.typeId : '',
      typeName: row ? row.typeName : '',
      durationMin: durationMin,
      duration: durationMin,
      freqPeriod: freqPeriod,
      freqCount: freqCount,
      freq: freqPeriodLabel(freqPeriod) + freqCount + '次',
    }
  }

  /** 经典运动处方 / 方案模板（频次等默认取自运动项目库，可按处方覆盖） */
  var EXERCISE_TEMPLATES = [
    {
      id: 'ext-chronic',
      scope: 'public',
      category: '经典运动处方',
      name: '慢病人群运动处方',
      desc: '散步、走跑结合、爬楼梯、慢速舞蹈',
      crowd: '糖尿病',
      items: [
        exItem('ex-walk-1', { freqPeriod: 'week', freqCount: 3, durationMin: 40 }),
        exItem('ex-run-2', { freqPeriod: 'week', freqCount: 2, durationMin: 30 }),
        exItem('ex-walk-2', { freqPeriod: 'week', freqCount: 2, durationMin: 15 }),
        exItem('ex-dance-2', { freqPeriod: 'week', freqCount: 2, durationMin: 40 }),
      ],
    },
    {
      id: 'ext-dm',
      scope: 'public',
      category: '经典运动处方',
      name: '糖尿病运动处方',
      desc: '快走 + 轻抗阻，餐后活动优先',
      crowd: '糖尿病',
      items: [exItem('ex-walk-8'), exItem('ex-core-1')],
    },
    {
      id: 'ext-elder',
      scope: 'public',
      category: '经典运动处方',
      name: '老年人运动处方',
      desc: '散步、太极拳、平衡训练',
      crowd: '营养不良',
      items: [exItem('ex-walk-1'), exItem('ex-sport-2'), exItem('ex-cond-3')],
    },
    {
      id: 'ext-preg',
      scope: 'public',
      category: '经典运动处方',
      name: '妊娠期/哺乳期运动处方',
      desc: '孕期慢走、拉伸与瑜伽',
      crowd: '妊娠',
      items: [exItem('ex-preg-1'), exItem('ex-preg-3'), exItem('ex-preg-2')],
    },
    {
      id: 'ext-tumor',
      scope: 'public',
      category: '经典运动处方',
      name: '肿瘤康复期运动处方',
      desc: '低强度慢走与太极拳',
      crowd: '肿瘤',
      items: [
        exItem('ex-walk-7', { freqPeriod: 'week', freqCount: 5, durationMin: 20 }),
        exItem('ex-sport-2', { freqPeriod: 'week', freqCount: 3, durationMin: 15 }),
      ],
    },
    {
      id: 'ext-kidney',
      scope: 'public',
      category: '经典运动处方',
      name: '肾脏疾病运动处方',
      desc: '散步与拉伸，量力而行',
      crowd: '肾病',
      items: [
        exItem('ex-walk-1', { freqPeriod: 'week', freqCount: 4, durationMin: 25 }),
        exItem('ex-cond-1'),
      ],
    },
    {
      id: 'ext-obese',
      scope: 'public',
      category: '经典运动处方',
      name: '超重和肥胖运动处方',
      desc: '快走、游泳与有氧操',
      crowd: '',
      items: [
        exItem('ex-walk-8', { durationMin: 40 }),
        exItem('ex-swim-2'),
        exItem('ex-dance-4'),
      ],
    },
    {
      id: 'ext-htn',
      scope: 'public',
      category: '经典运动处方',
      name: '高血压运动处方',
      desc: '中低强度有氧，避免憋气用力',
      crowd: '',
      items: [exItem('ex-walk-8'), exItem('ex-sport-1')],
    },
    {
      id: 'ext-child',
      scope: 'public',
      category: '经典运动处方',
      name: '儿童青少年运动处方',
      desc: '球类与跑步趣味活动',
      crowd: '',
      items: [
        exItem('ex-ball-1', { freqCount: 3 }),
        exItem('ex-run-1', { durationMin: 20 }),
        exItem('ex-ball-3'),
      ],
    },
    {
      id: 'ext-general',
      scope: 'public',
      category: '经典运动处方',
      name: '普通健康人群运动处方',
      desc: '快走、骑行与核心训练',
      crowd: '',
      items: [
        exItem('ex-walk-8'),
        exItem('ex-sport-1', { freqCount: 2 }),
        exItem('ex-core-1', { freqCount: 2 }),
      ],
    },
    {
      id: 'ext-osteo',
      scope: 'public',
      category: '经典运动处方',
      name: '骨质疏松运动处方',
      desc: '负重步行、太极与轻抗阻',
      crowd: '',
      items: [
        exItem('ex-walk-8', { freqCount: 4, durationMin: 30 }),
        exItem('ex-sport-2'),
        exItem('ex-core-1'),
      ],
    },
    {
      id: 'ext-arthritis',
      scope: 'public',
      category: '经典运动处方',
      name: '关节炎运动处方',
      desc: '水中行走、拉伸与慢速舞蹈',
      crowd: '',
      items: [exItem('ex-swim-4'), exItem('ex-cond-1'), exItem('ex-dance-2')],
    },
    {
      id: 'ext-personal',
      scope: 'personal',
      category: '个人常用',
      name: '本科室·术后早期活动',
      desc: '慢走起步，循序渐进',
      crowd: '术后',
      items: [
        exItem('ex-walk-7', { freqPeriod: 'day', freqCount: 1, durationMin: 15 }),
        exItem('ex-sport-2', { freqPeriod: 'day', freqCount: 1, durationMin: 15 }),
      ],
    },
  ]

  var EXCHANGE_TEMPLATES = [
    {
      id: 'exch1',
      scope: 'public',
      category: '疾病能量方案',
      name: '糖尿病 1500kcal 交换份',
      desc: '控糖能量档 · 蛋白 20% / 脂肪 25% / 碳水 55%',
      crowd: '糖尿病',
      kcal: 1500,
      proteinPct: 20,
      fatPct: 25,
      carbPct: 55,
    },
    {
      id: 'exch2',
      scope: 'public',
      category: '疾病能量方案',
      name: '妊娠糖尿病 1800kcal 交换份',
      desc: '妊糖能量档 · 蛋白 18% / 脂肪 25% / 碳水 57%',
      crowd: '妊娠',
      kcal: 1800,
      proteinPct: 18,
      fatPct: 25,
      carbPct: 57,
    },
    {
      id: 'exch3',
      scope: 'public',
      category: '疾病能量方案',
      name: '肿瘤高蛋白 2000kcal 交换份',
      desc: '高蛋白供能 · 蛋白 25% / 脂肪 30% / 碳水 45%',
      crowd: '肿瘤',
      kcal: 2000,
      proteinPct: 25,
      fatPct: 30,
      carbPct: 45,
    },
    {
      id: 'exch4',
      scope: 'public',
      category: '一般方案',
      name: '一般人群 1800kcal 交换份',
      desc: '均衡供能 · 蛋白 15% / 脂肪 25% / 碳水 60%',
      crowd: '',
      kcal: 1800,
      proteinPct: 15,
      fatPct: 25,
      carbPct: 60,
    },
  ]

  var exchangeTplSeq = 40
  var EXCHANGE_CATEGORIES = ['疾病能量方案', '一般方案', '个人常用']

  /** 食谱推荐模板（引入弹框 · 对齐一周食谱示例） */
  function recipeItem(meal, dish, food, amount, energy, protein, carb, fat) {
    return {
      meal: meal,
      dish: dish,
      food: food,
      amount: amount,
      qty: 1,
      kind: '膳食',
      unit: '份',
      energy: energy,
      protein: protein,
      fat: fat,
      carb: carb,
    }
  }

  function recipeDay(n, items) {
    return { day: n, label: '方案' + n, items: items }
  }

  /** 糖尿病周食谱 · 方案1（对齐友商截图明细） */
  var DM_WEEK_DAY1 = [
    recipeItem('早餐', '低脂牛奶', '纯牛奶（代表值，全脂）', 250, 162.5, 8.25, 12.25, 9),
    recipeItem('早餐', '烧饼', '小麦粉（标准粉）', 50, 181, 7.85, 35.45, 1.25),
    recipeItem('早餐', '番茄', '西红柿', 200, 38, 1.6, 6.6, 0.4),
    recipeItem('早加', '猕猴桃', '猕猴桃', 100, 61, 0.8, 14.5, 0.6),
    recipeItem('午餐', '芹菜炒肉', '猪肉（瘦）', 25, 55.25, 5.675, 0.525, 1.85),
    recipeItem('午餐', '芹菜炒肉', '芹菜', 150, 30, 1.8, 5.85, 0.3),
    recipeItem('午餐', '米饭', '稻米（代表值）', 75, 258.75, 5.55, 57.9, 0.6),
    recipeItem('午餐', '清炒油麦菜', '油麦菜', 150, 22.5, 1.95, 3.9, 0.3),
    recipeItem('午加', '苹果', '苹果', 150, 78, 0.3, 20.7, 0.3),
    recipeItem('晚餐', '清蒸鲈鱼', '鲈鱼', 80, 84, 14.88, 0, 2.72),
    recipeItem('晚餐', '蒜蓉西兰花', '西兰花', 150, 54, 4.5, 7.2, 0.6),
    recipeItem('晚餐', '杂粮饭', '糙米', 60, 207, 4.35, 43.5, 1.5),
    recipeItem('晚加', '无糖酸奶', '酸奶', 100, 61, 3.6, 6.9, 2.2),
  ]

  function cloneDayItems(src, patchMeal) {
    return src.map(function (it, i) {
      var row = Object.assign({}, it)
      if (patchMeal && patchMeal[i]) Object.assign(row, patchMeal[i])
      return row
    })
  }

  function makeWeekDays(day1Items) {
    var days = [recipeDay(1, day1Items)]
    var variants = [
      [
        { dish: '全麦馒头', food: '全麦粉', amount: 70, energy: 210, protein: 7.2, carb: 42, fat: 1.5 },
        { dish: '水煮蛋', food: '鸡蛋', amount: 50, energy: 72, protein: 6.5, carb: 0.7, fat: 5 },
      ],
      [
        { dish: '燕麦粥', food: '燕麦片', amount: 40, energy: 146, protein: 5.4, carb: 24, fat: 2.8 },
        { dish: '无糖酸奶', food: '酸奶', amount: 150, energy: 90, protein: 5.4, carb: 9, fat: 3 },
      ],
      [
        { dish: '杂粮粥', food: '小米', amount: 40, energy: 143, protein: 3.6, carb: 29, fat: 1.2 },
        { dish: '蒸蛋羹', food: '鸡蛋', amount: 60, energy: 86, protein: 7.8, carb: 0.8, fat: 6 },
      ],
    ]
    for (var d = 2; d <= 7; d++) {
      var base = cloneDayItems(day1Items)
      var v = variants[(d - 2) % variants.length]
      if (base[0] && v[0]) Object.assign(base[0], v[0], { meal: '早餐' })
      if (base[1] && v[1]) Object.assign(base[1], v[1], { meal: '早餐' })
      days.push(recipeDay(d, base))
    }
    return days
  }

  var RECIPE_TEMPLATES = [
    {
      id: 'rt-dm-1500',
      scope: 'public',
      category: '一周食谱',
      name: '糖尿病周食谱1500kcal',
      desc: '糖尿病患者一周软食示例，目标约 1500 kcal/日',
      crowd: '糖尿病',
      dayCount: 7,
      days: makeWeekDays(DM_WEEK_DAY1),
    },
    {
      id: 'rt-hep-2200',
      scope: 'public',
      category: '一周食谱',
      name: '高能量高蛋白周食谱2200kcal',
      desc: '肿瘤/术后高能量高蛋白一周示例',
      crowd: '肿瘤',
      dayCount: 7,
      days: makeWeekDays([
        recipeItem('早餐', '牛奶燕麦', '牛奶', 250, 135, 7.5, 10, 7.5),
        recipeItem('早餐', '全麦面包', '全麦粉', 70, 210, 7.2, 42, 1.5),
        recipeItem('早餐', '水煮蛋', '鸡蛋', 50, 72, 6.5, 0.7, 5),
        recipeItem('午餐', '香菇鸡胸', '鸡胸肉', 120, 160, 28, 0, 4.8),
        recipeItem('午餐', '杂粮饭', '糙米', 90, 310, 6.5, 65, 2.2),
        recipeItem('午餐', '清炒时蔬', '西兰花', 150, 54, 4.5, 7.2, 0.6),
        recipeItem('晚餐', '清蒸鲈鱼', '鲈鱼', 120, 126, 22.3, 0, 4.1),
        recipeItem('晚餐', '豆腐汤', '北豆腐', 100, 82, 8.1, 2.4, 3.7),
        recipeItem('晚加', '酸奶', '酸奶', 150, 90, 5.4, 9, 3),
      ]),
    },
    {
      id: 'rt-purine-1400',
      scope: 'public',
      category: '一周食谱',
      name: '低嘌呤饮食周食谱1400kcal',
      desc: '痛风/高尿酸低嘌呤一周示例',
      crowd: '痛风',
      dayCount: 7,
      days: makeWeekDays([
        recipeItem('早餐', '牛奶', '纯牛奶', 200, 108, 6, 8, 6),
        recipeItem('早餐', '馒头', '小麦粉', 50, 166, 5.5, 34, 0.8),
        recipeItem('午餐', '清炒油菜', '油菜', 200, 46, 3.6, 5.8, 0.6),
        recipeItem('午餐', '米饭', '稻米', 60, 207, 4.4, 46, 0.5),
        recipeItem('午餐', '番茄炒蛋', '鸡蛋', 50, 72, 6.5, 0.7, 5),
        recipeItem('晚餐', '冬瓜汤', '冬瓜', 200, 22, 0.8, 5, 0.1),
        recipeItem('晚餐', '杂粮粥', '小米', 40, 143, 3.6, 29, 1.2),
      ]),
    },
    {
      id: 'rt-preg-htn-2000',
      scope: 'public',
      category: '一周食谱',
      name: '妊娠期高血压周食谱2000kcal',
      desc: '妊高征低盐均衡一周示例',
      crowd: '孕产妇',
      dayCount: 7,
      days: makeWeekDays([
        recipeItem('早餐', '牛奶', '纯牛奶', 250, 135, 7.5, 10, 7.5),
        recipeItem('早餐', '全麦馒头', '全麦粉', 80, 240, 8.2, 48, 1.7),
        recipeItem('午餐', '清蒸鲈鱼', '鲈鱼', 100, 105, 18.6, 0, 3.4),
        recipeItem('午餐', '米饭', '稻米', 80, 276, 5.9, 61.5, 0.6),
        recipeItem('午餐', '清炒时蔬', '油菜', 200, 46, 3.6, 5.8, 0.6),
        recipeItem('晚餐', '瘦肉炒青菜', '瘦猪肉', 50, 72, 10.2, 0.8, 3.1),
        recipeItem('晚餐', '杂粮饭', '糙米', 70, 241, 5.1, 50.8, 1.8),
        recipeItem('晚加', '酸奶', '酸奶', 150, 90, 5.4, 9, 3),
      ]),
    },
    {
      id: 'rt-loss-1500',
      scope: 'public',
      category: '一周食谱',
      name: '减重周食谱1500kcal',
      desc: '减重期控能一周示例',
      crowd: '一般人群',
      dayCount: 7,
      days: makeWeekDays(DM_WEEK_DAY1),
    },
    {
      id: 'rt-med-2000',
      scope: 'public',
      category: '一周食谱',
      name: '地中海饮食周食谱2000kcal',
      desc: '地中海饮食模式一周示例',
      crowd: '一般人群',
      dayCount: 7,
      days: makeWeekDays([
        recipeItem('早餐', '全麦面包', '全麦粉', 70, 210, 7.2, 42, 1.5),
        recipeItem('早餐', '橄榄油蔬菜', '橄榄油', 10, 90, 0, 0, 10),
        recipeItem('午餐', '烤鱼', '鲈鱼', 120, 126, 22.3, 0, 4.1),
        recipeItem('午餐', '沙拉', '生菜', 150, 24, 1.8, 3.6, 0.3),
        recipeItem('午餐', '杂粮饭', '糙米', 70, 241, 5.1, 50.8, 1.8),
        recipeItem('晚餐', '番茄豆腐', '北豆腐', 100, 82, 8.1, 2.4, 3.7),
        recipeItem('晚餐', '时蔬', '西兰花', 150, 54, 4.5, 7.2, 0.6),
      ]),
    },
    {
      id: 'rt-gdm-1800',
      scope: 'public',
      category: '一周食谱',
      name: '妊娠期糖尿病周食谱1800kcal',
      desc: '妊糖控糖一周示例',
      crowd: '孕产妇',
      dayCount: 7,
      days: makeWeekDays(DM_WEEK_DAY1),
    },
    {
      id: 'rt-fatty-1600',
      scope: 'public',
      category: '一周食谱',
      name: '脂肪肝周食谱1600kcal',
      desc: '脂肪肝低脂一周示例',
      crowd: '脂肪肝',
      dayCount: 7,
      days: makeWeekDays(DM_WEEK_DAY1),
    },
    {
      id: 'rt-lipid-1600',
      scope: 'public',
      category: '一周食谱',
      name: '高脂血症周食谱1600kcal',
      desc: '高脂血症低脂低胆固醇一周示例',
      crowd: '高脂血症',
      dayCount: 7,
      days: makeWeekDays(DM_WEEK_DAY1),
    },
    {
      id: 'rt-gout-1400',
      scope: 'public',
      category: '一周食谱',
      name: '痛风周食谱1400kcal',
      desc: '痛风急性期后低嘌呤一周示例',
      crowd: '痛风',
      dayCount: 7,
      days: makeWeekDays([
        recipeItem('早餐', '牛奶', '纯牛奶', 200, 108, 6, 8, 6),
        recipeItem('早餐', '馒头', '小麦粉', 50, 166, 5.5, 34, 0.8),
        recipeItem('午餐', '清炒油菜', '油菜', 200, 46, 3.6, 5.8, 0.6),
        recipeItem('午餐', '米饭', '稻米', 55, 190, 4, 42, 0.4),
        recipeItem('晚餐', '冬瓜汤', '冬瓜', 200, 22, 0.8, 5, 0.1),
        recipeItem('晚餐', '杂粮粥', '小米', 35, 125, 3.1, 25, 1),
      ]),
    },
    {
      id: 'rt-kidney-1800',
      scope: 'public',
      category: '一周食谱',
      name: '肾病周食谱1800kcal',
      desc: '慢性肾病优质低蛋白一周示例',
      crowd: '肾病',
      dayCount: 7,
      days: makeWeekDays([
        recipeItem('早餐', '麦淀粉糕', '麦淀粉', 50, 175, 0.5, 42, 0.2),
        recipeItem('早餐', '鸡蛋', '鸡蛋', 50, 72, 6.5, 0.7, 5),
        recipeItem('午餐', '清蒸鱼', '鲈鱼', 60, 63, 11.2, 0, 2),
        recipeItem('午餐', '米饭', '稻米', 70, 241, 5.1, 53.8, 0.5),
        recipeItem('午餐', '炒青菜', '油菜', 150, 34.5, 2.7, 4.4, 0.5),
        recipeItem('晚餐', '粉丝汤', '粉丝', 30, 100, 0.2, 24, 0.1),
        recipeItem('晚餐', '时蔬', '黄瓜', 150, 24, 1.2, 4.2, 0.3),
      ]),
    },
    {
      id: 'rt-personal-1',
      scope: 'personal',
      category: '个人常用',
      name: '我的清淡三日食谱',
      desc: '个人常用清淡示例',
      crowd: '一般人群',
      dayCount: 3,
      days: [
        recipeDay(1, [
          recipeItem('早餐', '燕麦粥', '燕麦片', 40, 146, 5.4, 24, 2.8),
          recipeItem('午餐', '清蒸鲈鱼', '鲈鱼', 100, 105, 18.6, 0, 3.4),
          recipeItem('晚餐', '番茄豆腐汤', '北豆腐', 100, 82, 8.1, 2.4, 3.7),
        ]),
        recipeDay(2, [
          recipeItem('早餐', '全麦馒头', '全麦粉', 70, 210, 7.2, 42, 1.5),
          recipeItem('午餐', '香菇鸡胸', '鸡胸肉', 100, 133, 23.3, 0, 4),
          recipeItem('晚餐', '小米粥', '小米', 40, 143, 3.6, 29, 1.2),
        ]),
        recipeDay(3, [
          recipeItem('早餐', '牛奶', '纯牛奶', 200, 108, 6, 8, 6),
          recipeItem('午餐', '虾仁豆腐', '虾仁', 80, 74, 15, 0.5, 0.8),
          recipeItem('晚餐', '清炒时蔬', '油菜', 200, 46, 3.6, 5.8, 0.6),
        ]),
      ],
    },
  ]

  /** 兼容旧调用：经典食谱 = 公共一周食谱模板 */
  var CLASSIC_RECIPES = RECIPE_TEMPLATES.filter(function (t) {
    return t.scope === 'public'
  }).map(function (t) {
    return {
      id: t.id,
      name: t.name,
      crowd: t.crowd,
      days: t.dayCount,
      meals: t.days,
    }
  })

  /** 食物交换份类型（含 1 份等量食物示例，对齐交换份表） */
  var FOOD_EXCHANGE_TYPES = [
    {
      key: 'cereal',
      name: '谷薯类',
      gPerServing: 25,
      energy: 90,
      protein: 2.0,
      fat: 0.5,
      carb: 20,
      examples: [
        { name: '大米', amount: '25g', meal: '午餐' },
        { name: '小米', amount: '25g', meal: '早餐' },
        { name: '面粉', amount: '25g', meal: '早餐' },
        { name: '燕麦片', amount: '25g', meal: '早餐' },
        { name: '挂面', amount: '25g', meal: '午餐' },
        { name: '馒头', amount: '35g', meal: '早餐' },
        { name: '烧饼', amount: '35g', meal: '早餐' },
        { name: '土豆', amount: '100g', meal: '午餐' },
        { name: '鲜玉米（带芯）', amount: '200g', meal: '加餐' },
      ],
    },
    {
      key: 'veg',
      name: '蔬菜类',
      gPerServing: 500,
      energy: 90,
      protein: 5.0,
      fat: 0,
      carb: 17,
      examples: [
        { name: '大白菜', amount: '500g', meal: '午餐' },
        { name: '油菜', amount: '500g', meal: '晚餐' },
        { name: '芹菜', amount: '500g', meal: '午餐' },
        { name: '西红柿', amount: '500g', meal: '早餐' },
        { name: '黄瓜', amount: '500g', meal: '加餐' },
        { name: '菠菜', amount: '400g', meal: '晚餐' },
        { name: '胡萝卜', amount: '200g', meal: '午餐' },
        { name: '莲藕', amount: '150g', meal: '晚餐' },
        { name: '慈姑', amount: '100g', meal: '午餐' },
      ],
    },
    {
      key: 'fruit',
      name: '水果类',
      gPerServing: 200,
      energy: 90,
      protein: 1.0,
      fat: 0,
      carb: 21,
      examples: [
        { name: '苹果', amount: '200g', meal: '加餐' },
        { name: '猕猴桃', amount: '200g', meal: '早加' },
        { name: '桃', amount: '200g', meal: '加餐' },
        { name: '橙子', amount: '200g', meal: '加餐' },
        { name: '梨', amount: '250g', meal: '午加' },
        { name: '草莓', amount: '300g', meal: '加餐' },
        { name: '西瓜', amount: '500g', meal: '加餐' },
        { name: '香蕉', amount: '150g', meal: '加餐' },
        { name: '柿子', amount: '150g', meal: '加餐' },
      ],
    },
    {
      key: 'soy',
      name: '大豆类',
      gPerServing: 25,
      energy: 90,
      protein: 9.0,
      fat: 4.0,
      carb: 4,
      examples: [
        { name: '黄豆', amount: '25g', meal: '早餐' },
        { name: '大豆粉', amount: '20g', meal: '早餐' },
        { name: '腐竹', amount: '20g', meal: '午餐' },
        { name: '豆腐干', amount: '50g', meal: '午餐' },
        { name: '豆腐丝', amount: '50g', meal: '晚餐' },
        { name: '北豆腐', amount: '100g', meal: '午餐' },
        { name: '南豆腐', amount: '150g', meal: '晚餐' },
      ],
    },
    {
      key: 'dairy',
      name: '奶类',
      gPerServing: 160,
      energy: 90,
      protein: 5.0,
      fat: 5.0,
      carb: 6,
      examples: [
        { name: '牛奶', amount: '160g', meal: '早餐' },
        { name: '羊奶', amount: '160g', meal: '早餐' },
        { name: '液态奶', amount: '200ml', meal: '加餐' },
        { name: '无糖酸奶', amount: '130g', meal: '加餐' },
        { name: '奶粉', amount: '20g', meal: '早餐' },
        { name: '脱脂奶粉', amount: '25g', meal: '早餐' },
        { name: '奶酪', amount: '25g', meal: '加餐' },
      ],
    },
    {
      key: 'meat',
      name: '肉蛋类',
      gPerServing: 50,
      energy: 90,
      protein: 9.0,
      fat: 6.0,
      carb: 0,
      examples: [
        { name: '瘦猪肉', amount: '60g', meal: '午餐' },
        { name: '肥瘦猪肉', amount: '25g', meal: '午餐' },
        { name: '酱牛肉', amount: '35g', meal: '晚餐' },
        { name: '鸡肉', amount: '80g', meal: '午餐' },
        { name: '带鱼', amount: '100g', meal: '晚餐' },
        { name: '鲫鱼', amount: '150g', meal: '午餐' },
        { name: '鸡蛋（带壳）', amount: '60g（1个）', meal: '早餐' },
        { name: '鸡蛋清', amount: '150g', meal: '早餐' },
        { name: '鹌鹑蛋（带壳）', amount: '60g（6个）', meal: '加餐' },
      ],
    },
    {
      key: 'nut',
      name: '坚果类',
      gPerServing: 10,
      energy: 90,
      protein: 4.0,
      fat: 7.0,
      carb: 2,
      examples: [
        { name: '核桃仁', amount: '10g', meal: '加餐' },
        { name: '杏仁', amount: '10g', meal: '加餐' },
        { name: '花生仁', amount: '10g', meal: '加餐' },
        { name: '瓜子仁', amount: '10g', meal: '加餐' },
        { name: '芝麻', amount: '10g', meal: '早餐' },
      ],
    },
    {
      key: 'oil',
      name: '油脂类',
      gPerServing: 10,
      energy: 90,
      protein: 0,
      fat: 10.0,
      carb: 0,
      examples: [
        { name: '烹调油', amount: '10g', meal: '午餐' },
        { name: '花生油', amount: '10g', meal: '晚餐' },
        { name: '菜籽油', amount: '10g', meal: '午餐' },
      ],
    },
  ]

  function pgItem(name, suggest, rangeLabel, exchange, note, unit) {
    return {
      name: name,
      suggest: suggest,
      rangeLabel: rangeLabel || '-',
      exchange: exchange == null || exchange === '' ? null : exchange,
      note: note || '',
      unit: unit || '克',
    }
  }

  function pgLevel(key, label, color, items) {
    return { key: key, label: label, color: color, items: items }
  }

  /** 标准五层 + 饮水；数值按人群微调 */
  function buildPagodaLevels(v) {
    v = v || {}
    return [
      pgLevel('oil-salt', '油盐', '#b8892d', [
        pgItem('盐', v.salt != null ? v.salt : 5, v.saltRange || '<5 克', null, ''),
        pgItem('油', v.oil != null ? v.oil : 25, v.oilRange || '25-30 克', 10, ''),
      ]),
      pgLevel('dairy-soy', '奶豆坚果', '#2a9d8f', [
        pgItem('奶及奶制品', v.dairy != null ? v.dairy : 300, v.dairyRange || '300-500 克', 160, ''),
        pgItem('大豆及坚果类', v.soy != null ? v.soy : 25, v.soyRange || '25-35 克', 25, ''),
      ]),
      pgLevel('animal', '动物性食物', '#00a478', [
        pgItem(
          '动物性食物',
          v.animal != null ? v.animal : 120,
          v.animalRange || '120-200 克',
          25,
          v.animalNote != null ? v.animalNote : '每周至少2次水产品；每天一个鸡蛋',
        ),
      ]),
      pgLevel('produce', '蔬果', '#3db892', [
        pgItem('蔬菜类', v.veg != null ? v.veg : 300, v.vegRange || '300-500 克', 500, ''),
        pgItem('水果类', v.fruit != null ? v.fruit : 200, v.fruitRange || '200-350 克', 200, ''),
      ]),
      pgLevel('grain', '谷薯', '#6b8f71', [
        pgItem('谷薯类', v.grain != null ? v.grain : 250, v.grainRange || '200-300 克', 25, ''),
      ]),
      pgLevel('water', '水', '#5ba8a0', [
        pgItem('水', v.water != null ? v.water : 1500, v.waterRange || '1500-1700 毫升', null, '', '毫升'),
      ]),
    ]
  }

  var PAGODA_PRESETS = [
    {
      id: 'pg-lactate',
      name: '中国哺乳期妇女平衡膳食宝塔',
      ageMin: 18,
      ageMax: 45,
      crowd: '哺乳期妇女',
      levels: buildPagodaLevels({
        oil: 30,
        oilRange: '25-30 克',
        dairy: 400,
        dairyRange: '400-500 克',
        soy: 25,
        animal: 220,
        animalRange: '200-250 克',
        animalNote: '保证优质蛋白；每周水产品≥2次',
        veg: 500,
        fruit: 300,
        fruitRange: '200-400 克',
        grain: 300,
        grainRange: '250-300 克',
        water: 1700,
        waterRange: '1500-2000 毫升',
      }),
    },
    {
      id: 'pg-preg-late',
      name: '中国孕期（孕晚期）妇女平衡膳食宝塔',
      ageMin: 18,
      ageMax: 45,
      crowd: '孕晚期妇女',
      levels: buildPagodaLevels({
        oil: 30,
        dairy: 500,
        dairyRange: '400-600 克',
        soy: 30,
        animal: 200,
        animalRange: '150-250 克',
        animalNote: '每周至少2次水产品；每天一个鸡蛋',
        veg: 500,
        fruit: 300,
        grain: 300,
        grainRange: '250-350 克',
        water: 1700,
        waterRange: '1500-2000 毫升',
      }),
    },
    {
      id: 'pg-preg-mid',
      name: '中国孕期（孕中期）妇女平衡膳食宝塔',
      ageMin: 18,
      ageMax: 45,
      crowd: '孕中期妇女',
      levels: buildPagodaLevels({
        oil: 30,
        dairy: 400,
        dairyRange: '300-500 克',
        animal: 175,
        animalRange: '150-200 克',
        animalNote: '每周至少2次水产品；每天一个鸡蛋',
        veg: 450,
        fruit: 250,
        grain: 275,
        grainRange: '250-300 克',
        water: 1700,
      }),
    },
    {
      id: 'pg-prepreg',
      name: '中国备孕妇女平衡膳食宝塔',
      ageMin: 18,
      ageMax: 45,
      crowd: '备孕妇女',
      levels: buildPagodaLevels({
        dairy: 300,
        animal: 150,
        animalNote: '均衡摄入畜禽鱼蛋',
        veg: 400,
        fruit: 250,
        grain: 250,
      }),
    },
    {
      id: 'pg-elder',
      name: '中国老年人平衡膳食宝塔',
      ageMin: 65,
      ageMax: 120,
      crowd: '老年人',
      levels: buildPagodaLevels({
        oil: 25,
        oilRange: '20-25 克',
        dairy: 350,
        soy: 25,
        animal: 120,
        animalRange: '120-150 克',
        animalNote: '优选易消化优质蛋白',
        veg: 300,
        fruit: 200,
        fruitRange: '150-250 克',
        grain: 200,
        grainRange: '150-250 克',
      }),
    },
    {
      id: 'pg-resident',
      name: '中国居民平衡膳食宝塔',
      ageMin: 18,
      ageMax: 64,
      crowd: '一般人群',
      levels: buildPagodaLevels({}),
    },
    {
      id: 'pg-child-14-17',
      name: '14~17岁学龄儿童平衡膳食宝塔',
      ageMin: 14,
      ageMax: 17,
      crowd: '学龄儿童',
      levels: buildPagodaLevels({
        dairy: 300,
        animal: 150,
        animalRange: '120-200 克',
        veg: 400,
        fruit: 250,
        grain: 300,
        grainRange: '250-350 克',
        water: 1400,
        waterRange: '1200-1600 毫升',
      }),
    },
    {
      id: 'pg-child-11-13',
      name: '11~13岁学龄儿童平衡膳食宝塔',
      ageMin: 11,
      ageMax: 13,
      crowd: '学龄儿童',
      levels: buildPagodaLevels({
        dairy: 300,
        animal: 120,
        veg: 350,
        fruit: 200,
        grain: 275,
        grainRange: '250-300 克',
        water: 1300,
        waterRange: '1100-1500 毫升',
      }),
    },
    {
      id: 'pg-child-6-10',
      name: '6~10岁学龄儿童平衡膳食宝塔',
      ageMin: 6,
      ageMax: 10,
      crowd: '学龄儿童',
      levels: buildPagodaLevels({
        oil: 20,
        oilRange: '15-25 克',
        dairy: 300,
        soy: 20,
        soyRange: '15-25 克',
        animal: 100,
        animalRange: '80-120 克',
        animalNote: '每天一个鸡蛋；适量水产品',
        veg: 300,
        fruit: 150,
        fruitRange: '150-200 克',
        grain: 200,
        grainRange: '150-250 克',
        water: 1200,
        waterRange: '1000-1400 毫升',
      }),
    },
    {
      id: 'pg-pre-4-5',
      name: '4~5岁学龄前儿童平衡膳食宝塔',
      ageMin: 4,
      ageMax: 5,
      crowd: '学龄前儿童',
      levels: buildPagodaLevels({
        salt: 3,
        saltRange: '<3 克',
        oil: 20,
        oilRange: '15-20 克',
        dairy: 350,
        soy: 15,
        soyRange: '10-20 克',
        animal: 80,
        animalRange: '60-100 克',
        animalNote: '每天一个鸡蛋',
        veg: 250,
        vegRange: '200-300 克',
        fruit: 150,
        fruitRange: '100-200 克',
        grain: 150,
        grainRange: '125-175 克',
        water: 1000,
        waterRange: '800-1200 毫升',
      }),
    },
    {
      id: 'pg-pre-2-3',
      name: '2~3岁学龄前儿童平衡膳食宝塔',
      ageMin: 2,
      ageMax: 3,
      crowd: '学龄前儿童',
      levels: buildPagodaLevels({
        salt: 2,
        saltRange: '<3 克',
        oil: 15,
        oilRange: '10-20 克',
        dairy: 400,
        soy: 15,
        animal: 60,
        animalRange: '50-75 克',
        animalNote: '每天一个鸡蛋',
        veg: 200,
        vegRange: '150-250 克',
        fruit: 150,
        fruitRange: '100-150 克',
        grain: 125,
        grainRange: '100-150 克',
        water: 900,
        waterRange: '700-1100 毫升',
      }),
    },
    {
      id: 'pg-infant-13-24m',
      name: '13~24月龄婴幼儿平衡膳食宝塔',
      ageMin: 1,
      ageMax: 2,
      crowd: '婴幼儿',
      levels: buildPagodaLevels({
        salt: 1,
        saltRange: '尽量不额外加盐',
        oil: 10,
        oilRange: '5-15 克',
        dairy: 500,
        dairyRange: '400-600 克',
        soy: 10,
        soyRange: '5-15 克',
        animal: 50,
        animalRange: '25-75 克',
        animalNote: '逐步引入多样化辅食',
        veg: 100,
        vegRange: '50-150 克',
        fruit: 100,
        fruitRange: '50-150 克',
        grain: 75,
        grainRange: '50-100 克',
        water: 600,
        waterRange: '按需饮用',
      }),
    },
    {
      id: 'pg-infant-7-12m',
      name: '7~12月龄婴幼儿平衡膳食宝塔',
      ageMin: 0,
      ageMax: 1,
      crowd: '婴幼儿',
      levels: buildPagodaLevels({
        salt: 0,
        saltRange: '不额外加盐',
        oil: 5,
        oilRange: '3-10 克',
        dairy: 600,
        dairyRange: '以乳类为主',
        soy: 5,
        soyRange: '按辅食引入',
        animal: 30,
        animalRange: '15-50 克',
        animalNote: '辅食由少到多、由稀到稠',
        veg: 50,
        vegRange: '25-100 克',
        fruit: 50,
        fruitRange: '25-100 克',
        grain: 40,
        grainRange: '20-75 克',
        water: 400,
        waterRange: '按需',
      }),
    },
  ]

  function countPagodaItems(levels) {
    var n = 0
    ;(levels || []).forEach(function (lv) {
      n += (lv.items || []).length
    })
    return n
  }

  /** patientId -> records[] */
  var recordsByPatient = {
    p1: [
      {
        id: 'edu-r1',
        type: 'edu',
        title: '肿瘤缺铁性贫血的健康营养宣教',
        desc: '肿瘤缺铁性贫血的健康营养宣教',
        content:
          EDU_TEMPLATES[0].content,
        createdAt: '2026-11-09 10:22:00',
        operator: '李营养',
        dept: '内分泌科',
      },
      {
        id: 'edu-r2',
        type: 'exercise',
        title: '运动指导方案',
        items: [
          Object.assign(exItem('ex-walk-7'), { weightKg: 60, kcal: 95 }),
          Object.assign(exItem('ex-sport-2'), { weightKg: 60, kcal: 63 }),
        ],
        createdAt: '2026-11-08 15:40:00',
        operator: '李营养',
        dept: '内分泌科',
      },
      {
        id: 'edu-r3',
        type: 'recipe',
        title: '糖尿病周食谱1500kcal',
        method: 'classic',
        classicId: 'rt-dm-1500',
        days: 7,
        plan: RECIPE_TEMPLATES[0].days,
        createdAt: '2026-11-07 09:10:00',
        operator: '王营养',
        dept: '内分泌科',
      },
    ],
  }

  var personalTplSeq = 100

  function typeMeta(type) {
    return TYPE_META[type] || { label: type, short: type }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function ensureList(patientId) {
    if (!recordsByPatient[patientId]) recordsByPatient[patientId] = []
    return recordsByPatient[patientId]
  }

  function getRecords(patientId) {
    return ensureList(patientId).slice().sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt))
    })
  }

  function getRecordById(patientId, id) {
    var list = ensureList(patientId)
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]
    return null
  }

  function addRecord(patientId, record) {
    var list = ensureList(patientId)
    var id = record.id || 'edu-r' + Date.now()
    var row = Object.assign({ id: id }, record)
    list.unshift(row)
    return row
  }

  function updateRecord(patientId, id, patch) {
    var row = getRecordById(patientId, id)
    if (!row) return null
    Object.keys(patch || {}).forEach(function (k) {
      row[k] = patch[k]
    })
    return row
  }

  function removeRecord(patientId, id) {
    var list = ensureList(patientId)
    recordsByPatient[patientId] = list.filter(function (r) {
      return r.id !== id
    })
  }

  function voidRecord(patientId, id) {
    return updateRecord(patientId, id, { voided: true, signed: false })
  }

  function getTemplates(scope) {
    return EDU_TEMPLATES.filter(function (t) {
      return !scope || t.scope === scope
    })
  }

  function getTemplateById(id) {
    for (var i = 0; i < EDU_TEMPLATES.length; i++) {
      if (EDU_TEMPLATES[i].id === id) return EDU_TEMPLATES[i]
    }
    return null
  }

  function getRecipeTemplates(scope) {
    return RECIPE_TEMPLATES.filter(function (t) {
      return !scope || t.scope === scope
    }).map(function (t) {
      return clone(t)
    })
  }

  function getRecipeTemplateById(id) {
    for (var i = 0; i < RECIPE_TEMPLATES.length; i++) {
      if (RECIPE_TEMPLATES[i].id === id) return clone(RECIPE_TEMPLATES[i])
    }
    return null
  }

  /** 患者疾病关键词（标签 / 入院诊断 / 营养诊断） */
  function patientDiseaseKeys(patient) {
    var raw = []
      .concat((patient && patient.tags) || [])
      .concat([
        (patient && patient.admitDiagnosis) || '',
        (patient && patient.diagnosis) || '',
      ])
      .join('、')
    var text = String(raw)
    var keys = []
    var rules = [
      { key: '糖尿病', re: /糖尿病|高血糖|GDM/ },
      { key: '肿瘤', re: /肿瘤|癌症|恶病质|化疗|放疗/ },
      { key: '肾病', re: /肾|CKD|透析/ },
      { key: '呼吸', re: /慢阻肺|COPD|呼吸|肺/ },
      { key: '妊娠', re: /妊娠|孕|产妇/ },
      { key: '术后', re: /术后|围术|手术/ },
      { key: '营养不良', re: /营养不良|低体重|肌少/ },
      { key: '痛风', re: /痛风|高尿酸|嘌呤/ },
      { key: '脂肪肝', re: /脂肪肝/ },
      { key: '高脂血症', re: /高脂|血脂/ },
    ]
    rules.forEach(function (r) {
      if (r.re.test(text)) keys.push(r.key)
    })
    return keys
  }

  function textHit(hay, keys) {
    var s = String(hay || '')
    return keys.some(function (k) {
      return s.indexOf(k) >= 0
    })
  }

  function kwHit(text, kw) {
    if (!kw) return true
    return String(text || '')
      .toLowerCase()
      .indexOf(kw) >= 0
  }

  function diseaseHit(hay, keys) {
    if (!keys.length) return true
    return (
      textHit(hay, keys) ||
      (keys.indexOf('糖尿病') >= 0 && /糖尿/.test(hay)) ||
      (keys.indexOf('肿瘤') >= 0 && /肿瘤|高蛋白|高能量|贫血/.test(hay)) ||
      (keys.indexOf('肾病') >= 0 && /肾/.test(hay)) ||
      (keys.indexOf('呼吸') >= 0 && /呼吸|肺|慢阻/.test(hay)) ||
      (keys.indexOf('妊娠') >= 0 && /妊娠|孕/.test(hay)) ||
      (keys.indexOf('术后') >= 0 && /术后|围术|手术/.test(hay)) ||
      (keys.indexOf('营养不良') >= 0 && /营养|肌少|老年/.test(hay)) ||
      (keys.indexOf('痛风') >= 0 && /痛风|嘌呤/.test(hay)) ||
      (keys.indexOf('脂肪肝') >= 0 && /脂肪肝/.test(hay)) ||
      (keys.indexOf('高脂血症') >= 0 && /高脂/.test(hay))
    )
  }

  /**
   * 按当前开具类型 + 疾病匹配同类模板（不跨类型）
   * @returns {{id,kind,name,reason,refId,score}[]}
   */
  function getRecommendations(patient, opts) {
    opts = opts || {}
    var keys = patientDiseaseKeys(patient)
    var kw = String(opts.keyword || '')
      .trim()
      .toLowerCase()
    var formType = opts.formType || 'edu'
    var list = []
    var meta = TYPE_META[formType] || TYPE_META.edu

    if (formType === 'edu') {
      EDU_TEMPLATES.forEach(function (t) {
        var hay = t.category + t.name + t.desc
        var hit =
          keys.length === 0 ? t.scope === 'public' : diseaseHit(hay, keys)
        if (!hit || !kwHit(hay, kw)) return
        list.push({
          id: 'rec-edu-' + t.id,
          kind: 'edu',
          kindLabel: meta.short,
          name: t.name,
          reason: t.desc || t.category,
          refId: t.id,
          score: textHit(t.name, keys) ? 3 : textHit(t.category, keys) ? 2 : 1,
        })
      })
    } else if (formType === 'recipe') {
      RECIPE_TEMPLATES.forEach(function (t) {
        var hay = t.name + (t.crowd || '') + (t.desc || '')
        var hit = keys.length === 0 ? t.scope === 'public' : diseaseHit(hay, keys)
        if (!hit || !kwHit(hay, kw)) return
        list.push({
          id: 'rec-recipe-' + t.id,
          kind: 'recipe',
          kindLabel: meta.short,
          name: t.name,
          reason: t.desc || t.crowd || '一周食谱模板',
          refId: t.id,
          score: textHit(t.name, keys) ? 3 : textHit(t.crowd, keys) ? 2 : 1,
        })
      })
    } else if (formType === 'exercise') {
      EXERCISE_TEMPLATES.forEach(function (t) {
        var hay = t.name + (t.desc || '') + (t.crowd || '')
        var hit =
          keys.length === 0
            ? !t.crowd || t.id === 'ext6'
            : diseaseHit(hay, keys) || !t.crowd
        if (!hit || !kwHit(hay, kw)) return
        list.push({
          id: 'rec-ex-' + t.id,
          kind: 'exercise',
          kindLabel: meta.short,
          name: t.name,
          reason: t.desc || '运动指导方案',
          refId: t.id,
          score: textHit(t.crowd, keys) ? 3 : textHit(t.name, keys) ? 2 : 1,
        })
      })
    } else if (formType === 'exchange') {
      EXCHANGE_TEMPLATES.forEach(function (t) {
        var hay = t.name + (t.desc || '') + (t.crowd || '')
        var hit =
          keys.length === 0
            ? !t.crowd || t.id === 'exch4'
            : diseaseHit(hay, keys) || !t.crowd
        if (!hit || !kwHit(hay, kw)) return
        list.push({
          id: 'rec-exch-' + t.id,
          kind: 'exchange',
          kindLabel: meta.short,
          name: t.name,
          reason: t.desc || '食物交换份方案',
          refId: t.id,
          score: textHit(t.crowd, keys) ? 3 : 1,
        })
      })
    } else if (formType === 'pagoda') {
      PAGODA_PRESETS.forEach(function (t) {
        var hay = t.name + (t.crowd || '')
        var hit =
          keys.length === 0
            ? true
            : diseaseHit(hay, keys) ||
              (keys.indexOf('妊娠') >= 0 && /孕/.test(hay)) ||
              (keys.indexOf('营养不良') >= 0 && /老年/.test(hay)) ||
              t.id === 'pg-resident'
        if (!hit || !kwHit(hay, kw)) return
        list.push({
          id: 'rec-pg-' + t.id,
          kind: 'pagoda',
          kindLabel: meta.short,
          name: t.name,
          reason: t.crowd || '膳食宝塔方案',
          refId: t.id,
          score: textHit(t.crowd, keys) ? 3 : t.id === 'pg-resident' ? 1 : 2,
        })
      })
    }

    list.sort(function (a, b) {
      return b.score - a.score
    })
    return list.slice(0, 12)
  }

  function getExerciseTemplateById(id) {
    for (var i = 0; i < EXERCISE_TEMPLATES.length; i++) {
      if (EXERCISE_TEMPLATES[i].id === id) return clone(EXERCISE_TEMPLATES[i])
    }
    return null
  }

  var exerciseTplSeq = 200

  function addExerciseTemplate(tpl) {
    exerciseTplSeq += 1
    var row = Object.assign(
      {
        id: 'ext-p' + exerciseTplSeq,
        scope: 'personal',
        category: '个人常用',
      },
      tpl,
    )
    EXERCISE_TEMPLATES.unshift(row)
    return row
  }

  function hasExerciseTemplateName(name) {
    var n = String(name || '').trim()
    return EXERCISE_TEMPLATES.some(function (t) {
      return String(t.name || '').trim() === n
    })
  }

  function getExchangeTemplateById(id) {
    for (var i = 0; i < EXCHANGE_TEMPLATES.length; i++) {
      if (EXCHANGE_TEMPLATES[i].id === id) return clone(EXCHANGE_TEMPLATES[i])
    }
    return null
  }

  function getExchangeTemplates(scope) {
    return EXCHANGE_TEMPLATES.filter(function (t) {
      if (scope === 'personal') return t.scope === 'personal'
      if (scope === 'public') return t.scope !== 'personal'
      return true
    }).map(function (t) {
      return clone(t)
    })
  }

  function addExchangeTemplate(tpl) {
    exchangeTplSeq += 1
    var row = Object.assign(
      {
        id: 'exch-p' + exchangeTplSeq,
        scope: 'personal',
        category: '个人常用',
      },
      tpl,
    )
    EXCHANGE_TEMPLATES.unshift(row)
    return row
  }

  function hasExchangeTemplateName(name) {
    var n = String(name || '').trim()
    return EXCHANGE_TEMPLATES.some(function (t) {
      return String(t.name || '').trim() === n
    })
  }

  function addTemplate(tpl) {
    personalTplSeq += 1
    var row = Object.assign(
      {
        id: 'et-p' + personalTplSeq,
        scope: 'personal',
      },
      tpl,
    )
    EDU_TEMPLATES.unshift(row)
    return row
  }

  function hasTemplateName(name) {
    var n = String(name || '').trim()
    return EDU_TEMPLATES.some(function (t) {
      return String(t.name || '').trim() === n
    })
  }

  function calcExerciseKcal(met, durationMin, weightKg) {
    var m = Number(met) || 0
    var d = Number(durationMin) || 0
    var w = Number(weightKg) || 60
    return Math.round((m * w * 3.5) / 200 * d)
  }

  /** 供能比校验：合计须为 100%（±1%） */
  function validateExchangeRatios(proteinPct, fatPct, carbPct) {
    var p = Number(proteinPct)
    var f = Number(fatPct)
    var c = Number(carbPct)
    if (![p, f, c].every(function (n) {
      return isFinite(n)
    })) {
      return { ok: false, message: '请填写有效的供能比' }
    }
    if (p < 0 || f < 0 || c < 0) {
      return { ok: false, message: '供能比不能为负数' }
    }
    var sum = +(p + f + c).toFixed(2)
    if (Math.abs(sum - 100) > 1) {
      return {
        ok: false,
        message: '供能比合计须为 100%（当前 ' + sum + '%）',
      }
    }
    return { ok: true, sum: sum }
  }

  function exchangeActualRatios(totals) {
    var e = Number(totals && totals.energy) || 0
    if (e <= 0) {
      return { protein: 0, fat: 0, carb: 0 }
    }
    return {
      protein: +((((Number(totals.protein) || 0) * 4) / e) * 100).toFixed(1),
      fat: +((((Number(totals.fat) || 0) * 9) / e) * 100).toFixed(1),
      carb: +((((Number(totals.carb) || 0) * 4) / e) * 100).toFixed(1),
    }
  }

  /**
   * 按目标热量 + 供能比计算各类型每日建议份数与营养素。
   * 总份数 ≈ kcal/90；类型权重随 P/F/C 相对基准（15/25/60）微调后归一。
   */
  function calcExchangePortions(kcal, proteinPct, fatPct, carbPct) {
    var energy = Number(kcal) || 1800
    var pPct = Number(proteinPct)
    var fPct = Number(fatPct)
    var cPct = Number(carbPct)
    if (!isFinite(pPct)) pPct = 15
    if (!isFinite(fPct)) fPct = 25
    if (!isFinite(cPct)) cPct = 60
    var pRatio = pPct / 100
    var fRatio = fPct / 100
    var cRatio = cPct / 100
    var totalServings = Math.max(8, Math.round(energy / 90))

    var base = {
      cereal: 0.28,
      veg: 0.1,
      fruit: 0.1,
      soy: 0.08,
      dairy: 0.1,
      meat: 0.18,
      nut: 0.06,
      oil: 0.1,
    }
    var dp = pRatio - 0.15
    var df = fRatio - 0.25
    var dc = cRatio - 0.6
    var raw = {
      cereal: base.cereal - dp * 0.4 + dc * 0.5 - df * 0.15,
      veg: base.veg,
      fruit: base.fruit + dc * 0.25,
      soy: base.soy + dp * 0.35,
      dairy: base.dairy + dp * 0.3,
      meat: base.meat + dp * 0.7 + df * 0.2 - dc * 0.35,
      nut: base.nut + df * 0.25,
      oil: base.oil + df * 0.55 - dc * 0.2,
    }
    var keys = Object.keys(raw)
    keys.forEach(function (k) {
      raw[k] = Math.max(0.02, raw[k])
    })
    var rawSum = keys.reduce(function (s, k) {
      return s + raw[k]
    }, 0)
    var weights = {}
    keys.forEach(function (k) {
      weights[k] = raw[k] / rawSum
    })

    var rows = FOOD_EXCHANGE_TYPES.map(function (t) {
      var servings = Math.max(0, Math.round(totalServings * (weights[t.key] || 0.1)))
      return {
        key: t.key,
        name: t.name,
        servings: servings,
        gPerServing: t.gPerServing,
        energy: +(servings * t.energy).toFixed(0),
        protein: +(servings * t.protein).toFixed(1),
        fat: +(servings * t.fat).toFixed(1),
        carb: +(servings * t.carb).toFixed(1),
      }
    })
    var allocated = rows.reduce(function (s, r) {
      return s + r.servings
    }, 0)
    var diff = totalServings - allocated
    if (diff !== 0) {
      var cereal = rows.find(function (r) {
        return r.key === 'cereal'
      })
      if (cereal) {
        cereal.servings = Math.max(0, cereal.servings + diff)
        var ct = FOOD_EXCHANGE_TYPES.find(function (t) {
          return t.key === 'cereal'
        })
        if (ct) {
          cereal.energy = +(cereal.servings * ct.energy).toFixed(0)
          cereal.protein = +(cereal.servings * ct.protein).toFixed(1)
          cereal.fat = +(cereal.servings * ct.fat).toFixed(1)
          cereal.carb = +(cereal.servings * ct.carb).toFixed(1)
        }
      }
    }

    var sumE = rows.reduce(function (s, r) {
      return s + r.energy
    }, 0)
    var sumP = rows.reduce(function (s, r) {
      return s + r.protein
    }, 0)
    var sumF = rows.reduce(function (s, r) {
      return s + r.fat
    }, 0)
    var sumC = rows.reduce(function (s, r) {
      return s + r.carb
    }, 0)
    var totals = {
      energy: sumE,
      protein: +sumP.toFixed(1),
      fat: +sumF.toFixed(1),
      carb: +sumC.toFixed(1),
    }
    return {
      targetKcal: energy,
      totalServings: totalServings,
      ratios: { protein: pPct, fat: fPct, carb: cPct },
      targetGrams: {
        protein: +((energy * pRatio) / 4).toFixed(1),
        fat: +((energy * fRatio) / 9).toFixed(1),
        carb: +((energy * cRatio) / 4).toFixed(1),
      },
      rows: rows,
      totals: totals,
      actualRatios: exchangeActualRatios(totals),
    }
  }

  /** 餐次分配表列（对齐交换份配餐） */
  var EXCHANGE_MEAL_SLOTS = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点']

  var EXCHANGE_MEAL_ORDER = {
    早餐: 1,
    早点: 2,
    早加: 2,
    午餐: 3,
    午点: 4,
    午加: 4,
    晚餐: 5,
    晚点: 6,
    晚加: 6,
    加餐: 7,
    正餐: 8,
  }

  function mapExchangeMealSlot(meal) {
    var m = String(meal || '')
    if (m === '早加') return '早点'
    if (m === '午加') return '午点'
    if (m === '晚加') return '晚点'
    if (m === '加餐') return '早点'
    if (m === '正餐') return '午餐'
    if (EXCHANGE_MEAL_SLOTS.indexOf(m) >= 0) return m
    return '午餐'
  }

  function hasExchangePlan(plan) {
    return !!(plan && Array.isArray(plan.rows) && plan.rows.length)
  }

  /**
   * 生成食谱清单：餐次分配表 + 食物选择参考（等量表只写一次）
   */
  function buildExchangeMealList(portionRows) {
    var typeMap = {}
    FOOD_EXCHANGE_TYPES.forEach(function (t) {
      typeMap[t.key] = t
    })
    var rows = []
    var guides = []

    ;(portionRows || []).forEach(function (r) {
      var daily = Math.max(0, Number(r.servings) || 0)
      if (!daily) return
      var type = typeMap[r.key]
      var examples = (type && type.examples && type.examples.length
        ? type.examples
        : [{ name: r.name, amount: '1份', meal: '午餐' }]
      ).slice()

      guides.push({
        typeKey: r.key,
        typeName: r.name,
        gPerServing: type ? type.gPerServing : null,
        energy: type ? type.energy : 90,
        protein: type ? type.protein : 0,
        fat: type ? type.fat : 0,
        carb: type ? type.carb : 0,
        foods: examples.map(function (s) {
          return { name: s.name, amount: s.amount }
        }),
      })

      var slotSet = {}
      examples.forEach(function (s) {
        slotSet[mapExchangeMealSlot(s.meal)] = true
      })
      var slots = EXCHANGE_MEAL_SLOTS.filter(function (m) {
        return slotSet[m]
      })
      if (!slots.length) slots = ['午餐']

      var alloc = {}
      EXCHANGE_MEAL_SLOTS.forEach(function (m) {
        alloc[m] = 0
      })
      var base = Math.floor(daily / slots.length)
      var rem = daily - base * slots.length
      slots.forEach(function (meal, idx) {
        alloc[meal] = base + (idx < rem ? 1 : 0)
      })

      rows.push({
        typeKey: r.key,
        typeName: r.name,
        daily: daily,
        meals: alloc,
      })
    })

    return {
      mealSlots: EXCHANGE_MEAL_SLOTS.slice(),
      rows: rows,
      guides: guides,
    }
  }

  /** 统一为餐次分配计划；旧结构返回 null（由调用方按份数重算） */
  function normalizeExchangeMeals(plan) {
    if (!plan) return null
    if (hasExchangePlan(plan)) {
      return {
        mealSlots: (plan.mealSlots && plan.mealSlots.length
          ? plan.mealSlots
          : EXCHANGE_MEAL_SLOTS
        ).slice(),
        rows: plan.rows,
        guides: plan.guides || [],
      }
    }
    return null
  }

  function matchPagoda(patient) {
    var age = Number((patient && patient.age) || 50)
    var tags = ((patient && patient.tags) || []).join('')
    if (/哺乳|泌乳/.test(tags)) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-lactate'
      })
    }
    if (/孕晚|晚期/.test(tags)) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-preg-late'
      })
    }
    if (/孕中|孕|产妇/.test(tags)) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-preg-mid'
      })
    }
    if (/备孕/.test(tags)) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-prepreg'
      })
    }
    if (age >= 65) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-elder'
      })
    }
    if (age >= 14 && age <= 17) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-child-14-17'
      })
    }
    if (age >= 11 && age <= 13) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-child-11-13'
      })
    }
    if (age >= 6 && age <= 10) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-child-6-10'
      })
    }
    if (age >= 4 && age <= 5) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-pre-4-5'
      })
    }
    if (age >= 2 && age <= 3) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-pre-2-3'
      })
    }
    if (age > 0 && age < 2) {
      return PAGODA_PRESETS.find(function (p) {
        return p.id === 'pg-infant-13-24m'
      })
    }
    return PAGODA_PRESETS.find(function (p) {
      return p.id === 'pg-resident'
    })
  }

  function generateSmartRecipe(opts) {
    opts = opts || {}
    var days = Math.max(1, Math.min(14, Number(opts.days) || 3))
    var noRepeat = days > 1 && !!opts.noRepeat
    var meals = (opts.meals && opts.meals.length ? opts.meals : ['早餐', '午餐', '晚餐']).slice()
    var avoidText = []
      .concat(opts.avoidFoods || [])
      .concat(opts.avoidCats || [])
      .concat(opts.avoid ? [opts.avoid] : [])
      .join('|')
    var preferText = []
      .concat(opts.preferFoods || [])
      .concat(opts.preferCats || [])
      .concat(opts.prefer ? [opts.prefer] : [])
      .join('、')
    var nutrientLabel = (opts.nutrients && opts.nutrients.length
      ? opts.nutrients
      : opts.nutrient
        ? [opts.nutrient]
        : []
    ).join('、')

    var mealAlias = { 早加: '早点', 午加: '午点', 晚加: '晚点', 早点: '早点', 午点: '午点', 晚点: '晚点' }
    var pools = {
      早餐: [
        { meal: '早餐', dish: '杂粮粥', food: '燕麦片', amount: '40g', energy: 146, protein: 5.4, fat: 2.8, carb: 24 },
        { meal: '早餐', dish: '水煮蛋', food: '鸡蛋', amount: '50g', energy: 72, protein: 6.5, fat: 5.0, carb: 0.7 },
        { meal: '早餐', dish: '全麦馒头', food: '全麦粉', amount: '60g', energy: 148, protein: 5.2, fat: 1.1, carb: 28 },
        { meal: '早餐', dish: '无糖酸奶', food: '酸奶', amount: '150g', energy: 90, protein: 5.0, fat: 3.0, carb: 10 },
      ],
      早加: [
        { meal: '早加', dish: '苹果', food: '苹果', amount: '150g', energy: 78, protein: 0.3, fat: 0.3, carb: 20.7 },
        { meal: '早加', dish: '猕猴桃', food: '猕猴桃', amount: '100g', energy: 61, protein: 0.8, fat: 0.6, carb: 14.5 },
      ],
      午餐: [
        { meal: '午餐', dish: '清蒸鱼', food: '鲈鱼', amount: '100g', energy: 105, protein: 18.6, fat: 3.4, carb: 0 },
        { meal: '午餐', dish: '香菇鸡胸', food: '鸡胸肉', amount: '80g', energy: 106, protein: 18.6, fat: 3.2, carb: 0 },
        { meal: '午餐', dish: '时蔬', food: '西兰花', amount: '150g', energy: 54, protein: 4.5, fat: 0.6, carb: 7.2 },
        { meal: '午餐', dish: '米饭', food: '大米', amount: '80g（生）', energy: 276, protein: 5.8, fat: 0.8, carb: 62 },
        { meal: '午餐', dish: '番茄炒蛋', food: '鸡蛋', amount: '80g', energy: 115, protein: 8.0, fat: 7.0, carb: 4 },
      ],
      午加: [
        { meal: '午加', dish: '香蕉', food: '香蕉', amount: '100g', energy: 89, protein: 1.1, fat: 0.3, carb: 22.8 },
        { meal: '午加', dish: '原味坚果', food: '杏仁', amount: '15g', energy: 87, protein: 3.2, fat: 7.5, carb: 2.5 },
      ],
      晚餐: [
        { meal: '晚餐', dish: '豆腐汤', food: '北豆腐', amount: '100g', energy: 82, protein: 8.1, fat: 3.7, carb: 2.4 },
        { meal: '晚餐', dish: '瘦肉炒青菜', food: '瘦猪肉', amount: '50g', energy: 72, protein: 10.2, fat: 3.1, carb: 0.8 },
        { meal: '晚餐', dish: '清炒油麦菜', food: '油麦菜', amount: '150g', energy: 22, protein: 1.8, fat: 0.3, carb: 3.5 },
        { meal: '晚餐', dish: '杂粮饭', food: '糙米', amount: '60g（生）', energy: 207, protein: 4.5, fat: 1.5, carb: 44 },
      ],
      晚加: [
        { meal: '晚加', dish: '牛奶', food: '纯牛奶', amount: '200ml', energy: 108, protein: 6.0, fat: 6.0, carb: 6.8 },
        { meal: '晚加', dish: '苏打饼干', food: '苏打饼干', amount: '20g', energy: 86, protein: 1.6, fat: 2.4, carb: 14 },
      ],
    }

    function hitAvoid(item) {
      if (!avoidText) return false
      var re
      try {
        re = new RegExp(avoidText, 'i')
      } catch (err) {
        return false
      }
      return re.test(item.dish || '') || re.test(item.food || '') || re.test(item.meal || '')
    }

    function pickForMeal(meal, dayIndex) {
      var key = mealAlias[meal] || meal
      var list = (pools[meal] || pools[key] || []).filter(function (x) {
        return !hitAvoid(x)
      })
      if (!list.length) {
        list = [
          {
            meal: meal,
            dish: meal + '配餐',
            food: '基础食材',
            amount: '1份',
            energy: 120,
            protein: 6,
            fat: 3,
            carb: 15,
          },
        ]
      }
      if (!noRepeat) {
        return list.slice(0, Math.min(2, list.length)).map(function (x) {
          return Object.assign({}, x, { meal: meal })
        })
      }
      var start = dayIndex % list.length
      var picked = []
      for (var i = 0; i < Math.min(2, list.length); i++) {
        picked.push(Object.assign({}, list[(start + i) % list.length], { meal: meal }))
      }
      return picked
    }

    var plan = []
    for (var d = 1; d <= days; d++) {
      var items = []
      meals.forEach(function (m) {
        items = items.concat(pickForMeal(m, d - 1))
      })
      plan.push({ day: d, items: items })
    }

    var titleBits = []
    if (nutrientLabel) titleBits.push(nutrientLabel)
    if (preferText) titleBits.push('优先' + preferText.split('、')[0])
    titleBits.push(days + ' 日智能食谱')
    if (noRepeat) titleBits.push('不重样')

    return {
      title: titleBits.join(' · '),
      days: days,
      conditions: opts,
      plan: plan,
    }
  }

  var RECIPE_INGREDIENTS = [
    {
      id: 'ing-flour',
      name: '小麦粉',
      kind: '食材',
      unit: 'g',
      ingredients: [{ name: '小麦粉', amountG: 100 }],
      nutrients: { energy: 344, protein: 11.2, fat: 1.5, carb: 73.6 },
      mealTags: ['早餐', '午餐', '晚餐'],
    },
    {
      id: 'ing-rice',
      name: '大米',
      kind: '食材',
      unit: 'g',
      ingredients: [{ name: '大米', amountG: 100 }],
      nutrients: { energy: 346, protein: 7.4, fat: 0.8, carb: 77.9 },
      mealTags: ['午餐', '晚餐'],
    },
    {
      id: 'ing-egg',
      name: '鸡蛋',
      kind: '食材',
      unit: '个',
      ingredients: [{ name: '鸡蛋', amountG: 50 }],
      nutrients: { energy: 72, protein: 6.5, fat: 5.0, carb: 0.7 },
      mealTags: ['早餐', '午餐'],
    },
    {
      id: 'ing-apple',
      name: '苹果',
      kind: '食材',
      unit: '个',
      ingredients: [{ name: '苹果', amountG: 200 }],
      nutrients: { energy: 104, protein: 0.4, fat: 0.4, carb: 27.6 },
      mealTags: ['加餐', '午加'],
    },
  ]

  function searchRecipeCatalog(filters) {
    filters = filters || {}
    var tab = filters.tab || '膳食'
    var kw = String(filters.keyword || '').trim().toLowerCase()
    if (tab === '食材') {
      return RECIPE_INGREDIENTS.filter(function (d) {
        if (!kw) return true
        return String(d.name).toLowerCase().indexOf(kw) >= 0
      })
    }
    if (global.TherapyMock && global.TherapyMock.searchDietDishes) {
      var kind = tab === '食品' ? '食品' : '膳食'
      return global.TherapyMock.searchDietDishes({ keyword: kw, kind: kind })
    }
    return RECIPE_INGREDIENTS.filter(function (d) {
      if (!kw) return true
      return String(d.name).toLowerCase().indexOf(kw) >= 0
    })
  }

  function getRecipeCatalogItem(id) {
    for (var i = 0; i < RECIPE_INGREDIENTS.length; i++) {
      if (RECIPE_INGREDIENTS[i].id === id) return RECIPE_INGREDIENTS[i]
    }
    if (global.TherapyMock && global.TherapyMock.getDietDishById) {
      return global.TherapyMock.getDietDishById(id)
    }
    return null
  }

  function sumPlanNutrients(plan) {
    var tot = { energy: 0, protein: 0, fat: 0, carb: 0 }
    ;(plan || []).forEach(function (day) {
      ;(day.items || []).forEach(function (it) {
        tot.energy += Number(it.energy) || 0
        tot.protein += Number(it.protein) || 0
        tot.fat += Number(it.fat) || 0
        tot.carb += Number(it.carb) || 0
      })
    })
    return {
      energy: Math.round(tot.energy),
      protein: +tot.protein.toFixed(1),
      fat: +tot.fat.toFixed(1),
      carb: +tot.carb.toFixed(1),
    }
  }

  global.EduMock = {
    TYPE_META: TYPE_META,
    EDU_CATEGORIES: EDU_CATEGORIES,
    typeMeta: typeMeta,
    getRecords: getRecords,
    getRecordById: getRecordById,
    addRecord: addRecord,
    updateRecord: updateRecord,
    removeRecord: removeRecord,
    voidRecord: voidRecord,
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    addTemplate: addTemplate,
    hasTemplateName: hasTemplateName,
    getExerciseTypes: function () {
      return EXERCISE_TYPES.map(function (t) {
        return clone(t)
      })
    },
    getExerciseLib: function () {
      return EXERCISE_LIB.slice()
    },
    getExerciseById: function (id) {
      for (var i = 0; i < EXERCISE_LIB.length; i++) {
        if (EXERCISE_LIB[i].id === id) return Object.assign({}, EXERCISE_LIB[i])
      }
      return null
    },
    searchExerciseLib: function (opts) {
      opts = opts || {}
      var typeId = opts.typeId || ''
      var kw = String(opts.keyword || '')
        .trim()
        .toLowerCase()
      return EXERCISE_LIB.filter(function (x) {
        if (typeId && x.typeId !== typeId) return false
        if (!kw) return true
        return (
          String(x.name).toLowerCase().indexOf(kw) >= 0 ||
          String(x.typeName).toLowerCase().indexOf(kw) >= 0
        )
      })
    },
    getExerciseTemplates: function (scope) {
      return EXERCISE_TEMPLATES.filter(function (t) {
        return !scope || t.scope === scope
      }).map(function (t) {
        return clone(t)
      })
    },
    getClassicRecipes: function () {
      return CLASSIC_RECIPES.slice()
    },
    getClassicById: function (id) {
      var t = getRecipeTemplateById(id)
      if (!t) return null
      return {
        id: t.id,
        name: t.name,
        crowd: t.crowd,
        days: t.dayCount,
        meals: t.days,
      }
    },
    getRecipeTemplates: getRecipeTemplates,
    getRecipeTemplateById: getRecipeTemplateById,
    getRecommendations: getRecommendations,
    getExerciseTemplateById: getExerciseTemplateById,
    addExerciseTemplate: addExerciseTemplate,
    hasExerciseTemplateName: hasExerciseTemplateName,
    EXERCISE_CATEGORIES: ['经典运动处方', '个人常用'],
    freqPeriodLabel: freqPeriodLabel,
    getExchangeTemplateById: getExchangeTemplateById,
    getExchangeTemplates: getExchangeTemplates,
    addExchangeTemplate: addExchangeTemplate,
    hasExchangeTemplateName: hasExchangeTemplateName,
    EXCHANGE_CATEGORIES: EXCHANGE_CATEGORIES,
    patientDiseaseKeys: patientDiseaseKeys,
    RECIPE_CATEGORIES: ['一周食谱', '个人常用'],
    getFoodExchangeTypes: function () {
      return FOOD_EXCHANGE_TYPES.slice()
    },
    calcExerciseKcal: calcExerciseKcal,
    validateExchangeRatios: validateExchangeRatios,
    exchangeActualRatios: exchangeActualRatios,
    calcExchangePortions: calcExchangePortions,
    EXCHANGE_MEAL_SLOTS: EXCHANGE_MEAL_SLOTS,
    hasExchangePlan: hasExchangePlan,
    buildExchangeMealList: buildExchangeMealList,
    normalizeExchangeMeals: normalizeExchangeMeals,
    getPagodaPresets: function () {
      return PAGODA_PRESETS.slice()
    },
    getPagodaById: function (id) {
      for (var i = 0; i < PAGODA_PRESETS.length; i++) {
        if (PAGODA_PRESETS[i].id === id) return clone(PAGODA_PRESETS[i])
      }
      return null
    },
    countPagodaItems: countPagodaItems,
    matchPagoda: matchPagoda,
    generateSmartRecipe: generateSmartRecipe,
    sumPlanNutrients: sumPlanNutrients,
    searchRecipeCatalog: searchRecipeCatalog,
    getRecipeCatalogItem: getRecipeCatalogItem,
  }
})(window)
