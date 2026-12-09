/**
 * 营养治疗原型数据：医嘱、营养设定、商品、模板、智能推荐
 */
;(function (global) {
  function clone(o) {
    return JSON.parse(JSON.stringify(o))
  }

  var products = [
    {
      id: 'prod-1',
      name: '优博启瑞',
      category: '预包装',
      unit: '盒',
      price: 138,
      usage: '口服',
      dose: '22',
      doseUnit: 'g',
      freq: '一日两次',
      liquid: '80',
      density: '1.22',
      nutrients: {
        energy: 195.58,
        protein: 7.92,
        fat: 6.16,
        carb: 26.76,
        na: 180.4,
        k: 255.2,
        ca: 124.08,
        mg: 43.12,
        p: 95.48,
        cl: 233.2,
        fe: 2.38,
        zn: 1.84,
        cu: 0.12,
        mn: 0.64,
        i: 18.92,
      },
    },
    {
      id: 'prod-2',
      name: '蛋白粉（香草味）',
      category: '预包装',
      unit: '罐',
      price: 168,
      usage: '口服',
      dose: '10',
      doseUnit: 'g',
      freq: '一日两次',
      liquid: '50',
      density: '0.8',
      nutrients: {
        energy: 80,
        protein: 16,
        fat: 0.5,
        carb: 2,
        na: 40,
        k: 60,
        ca: 20,
        mg: 8,
        p: 30,
        cl: 50,
        fe: 0.5,
        zn: 0.3,
        cu: 0.05,
        mn: 0.1,
        i: 5,
      },
    },
    {
      id: 'prod-3',
      name: '佳膳悠选',
      category: '预包装',
      unit: '听',
      price: 198,
      usage: '口服',
      dose: '50',
      doseUnit: 'g',
      freq: '一日一次',
      liquid: '200',
      density: '1.0',
      nutrients: {
        energy: 250,
        protein: 12,
        fat: 8,
        carb: 32,
        na: 120,
        k: 200,
        ca: 150,
        mg: 40,
        p: 100,
        cl: 180,
        fe: 2,
        zn: 1.5,
        cu: 0.1,
        mn: 0.5,
        i: 15,
      },
    },
    {
      id: 'prod-4',
      name: '冬泽能骨胶原蛋白复合粉',
      category: '预包装',
      unit: '盒',
      price: 128,
      usage: '口服',
      dose: '15',
      doseUnit: 'g',
      freq: '一日一次',
      liquid: '60',
      density: '0.9',
      nutrients: {
        energy: 90,
        protein: 14,
        fat: 1,
        carb: 5,
        na: 30,
        k: 40,
        ca: 80,
        mg: 10,
        p: 40,
        cl: 40,
        fe: 0.8,
        zn: 0.4,
        cu: 0.04,
        mn: 0.08,
        i: 4,
      },
    },
    {
      id: 'prod-5',
      name: '欣素力低GI型（低GI型全营养）',
      category: '预包装',
      unit: '包',
      price: 45,
      usage: '口服',
      dose: '50',
      doseUnit: 'g',
      freq: '一日一次',
      liquid: '200',
      density: '1.05',
      nutrients: {
        energy: 210,
        protein: 10,
        fat: 7,
        carb: 28,
        na: 100,
        k: 180,
        ca: 100,
        mg: 30,
        p: 80,
        cl: 150,
        fe: 1.5,
        zn: 1.2,
        cu: 0.08,
        mn: 0.4,
        i: 12,
      },
    },
    {
      id: 'pn-aa-15',
      name: '15AA 复方氨基酸注射液',
      category: '肠外',
      unit: '瓶',
      price: 52,
      usage: '静脉滴注',
      dose: '250',
      doseUnit: 'ml',
      freq: '一日一次',
      liquid: '250',
      density: '0.84',
      rate: '60',
      nutrients: {
        energy: 210,
        protein: 15.2,
        fat: 0,
        carb: 0,
        n: 2.4,
        na: 80,
        k: 40,
        ca: 0,
        mg: 0,
        p: 0,
        cl: 90,
        fe: 0,
        zn: 0,
        cu: 0,
        mn: 0,
        i: 0,
      },
    },
    {
      id: 'pn-fat-20',
      name: '20% 中长链脂肪乳注射液',
      category: '肠外',
      unit: '瓶',
      price: 86,
      usage: '静脉滴注',
      dose: '250',
      doseUnit: 'ml',
      freq: '一日一次',
      liquid: '250',
      density: '2.0',
      rate: '50',
      nutrients: {
        energy: 500,
        protein: 0,
        fat: 50,
        carb: 0,
        n: 0,
        na: 5,
        k: 0,
        ca: 0,
        mg: 0,
        p: 15,
        cl: 10,
        fe: 0,
        zn: 0,
        cu: 0,
        mn: 0,
        i: 0,
      },
    },
    {
      id: 'pn-glu-50',
      name: '50% 葡萄糖注射液',
      category: '肠外',
      unit: '袋',
      price: 12,
      usage: '静脉滴注',
      dose: '250',
      doseUnit: 'ml',
      freq: '一日一次',
      liquid: '250',
      density: '1.7',
      rate: '40',
      nutrients: {
        energy: 425,
        protein: 0,
        fat: 0,
        carb: 125,
        n: 0,
        na: 0,
        k: 0,
        ca: 0,
        mg: 0,
        p: 0,
        cl: 0,
        fe: 0,
        zn: 0,
        cu: 0,
        mn: 0,
        i: 0,
      },
    },
    {
      id: 'pn-multi',
      name: '水溶性维生素注射剂（复方）',
      category: '肠外',
      unit: '支',
      price: 28,
      usage: '静脉滴注',
      dose: '10',
      doseUnit: 'ml',
      freq: '一日一次',
      liquid: '10',
      density: '0',
      rate: '随袋',
      nutrients: {
        energy: 0,
        protein: 0,
        fat: 0,
        carb: 0,
        n: 0,
        na: 0,
        k: 0,
        ca: 0,
        mg: 0,
        p: 0,
        cl: 0,
        fe: 0,
        zn: 0.5,
        cu: 0.1,
        mn: 0.1,
        i: 0,
        vb1: 3,
        vb2: 3.6,
        vb6: 4,
        vc: 100,
      },
    },
    {
      id: 'cp-full-400',
      name: '匀浆膳全营养粉（配制）',
      category: '配制',
      unit: '袋',
      price: 68,
      usage: '鼻饲',
      dose: '50',
      doseUnit: 'g',
      freq: '一日三次',
      liquid: '200',
      density: '1.0',
      packContent: 400,
      defaultPrep: '粉',
      nutrients: {
        energy: 1600,
        protein: 60,
        fat: 48,
        carb: 220,
        na: 800,
        k: 1200,
        ca: 600,
        mg: 180,
        p: 500,
        cl: 900,
        fe: 12,
        zn: 10,
        cu: 0.8,
        mn: 2.5,
        i: 100,
      },
    },
    {
      id: 'cp-dm-liq',
      name: '糖尿病型配制营养液',
      category: '配制',
      unit: '袋',
      price: 86,
      usage: '口服',
      dose: '200',
      doseUnit: 'ml',
      freq: '一日两次',
      liquid: '200',
      density: '1.05',
      packContent: 500,
      defaultPrep: '液',
      nutrients: {
        energy: 525,
        protein: 26,
        fat: 18,
        carb: 62,
        na: 420,
        k: 680,
        ca: 280,
        mg: 90,
        p: 240,
        cl: 480,
        fe: 4,
        zn: 3.5,
        cu: 0.3,
        mn: 1.2,
        i: 40,
      },
    },
    {
      id: 'cp-tumor-mix',
      name: '肿瘤高蛋白配制粉',
      category: '配制',
      unit: '听',
      price: 128,
      usage: '口服',
      dose: '40',
      doseUnit: 'g',
      freq: '一日两次',
      liquid: '150',
      density: '1.2',
      packContent: 320,
      defaultPrep: '粉',
      nutrients: {
        energy: 1440,
        protein: 80,
        fat: 48,
        carb: 160,
        na: 640,
        k: 960,
        ca: 520,
        mg: 160,
        p: 480,
        cl: 720,
        fe: 10,
        zn: 12,
        cu: 0.6,
        mn: 2,
        i: 80,
      },
    },
    {
      id: 'cp-short-peptide',
      name: '短肽型配制营养粉',
      category: '配制',
      unit: '袋',
      price: 98,
      usage: '鼻饲',
      dose: '45',
      doseUnit: 'g',
      freq: '一日三次',
      liquid: '180',
      density: '1.1',
      packContent: 360,
      defaultPrep: '粉',
      nutrients: {
        energy: 1584,
        protein: 72,
        fat: 44,
        carb: 210,
        na: 720,
        k: 1080,
        ca: 480,
        mg: 140,
        p: 420,
        cl: 800,
        fe: 9,
        zn: 9,
        cu: 0.5,
        mn: 1.8,
        i: 70,
      },
    },
  ]

  /* 库存字段：既有商品补编码/库存；再灌一批 SKU 演示大数据量远程检索 */
  products.forEach(function (p, i) {
    if (p.stockQty == null) p.stockQty = 20 + ((i * 17) % 180)
    if (!p.code) {
      p.code = String(p.category || 'SP').slice(0, 2).toUpperCase() + '-' + (10001 + i)
    }
  })
  ;(function seedLargeInventory() {
    var bases = ['整蛋白型', '短肽型', '氨基酸型', '高蛋白', '低GI', '肿瘤型', '糖尿病型', '匀浆膳']
    var i
    for (i = 1; i <= 120; i++) {
      products.push({
        id: 'inv-pp-' + i,
        code: 'PP-' + (20000 + i),
        name: bases[i % bases.length] + '肠内营养粉-' + i,
        category: '预包装',
        unit: '罐',
        price: 48 + (i % 40),
        usage: '口服',
        dose: '50',
        doseUnit: 'g',
        freq: '一日两次',
        liquid: '200',
        density: '1.0',
        stockQty: 1 + (i % 200),
        nutrients: {
          energy: 200 + (i % 50),
          protein: 8 + (i % 6),
          fat: 6,
          carb: 25,
          na: 100,
          k: 160,
          ca: 80,
          mg: 20,
          p: 60,
          cl: 120,
          fe: 1,
          zn: 1,
          cu: 0.1,
          mn: 0.3,
          i: 10,
        },
      })
    }
    for (i = 1; i <= 40; i++) {
      products.push({
        id: 'inv-cp-' + i,
        code: 'CP-' + (30000 + i),
        name: bases[i % bases.length] + '配制原料-' + i,
        category: '配制',
        unit: '袋',
        price: 60 + (i % 30),
        usage: '鼻饲',
        dose: '45',
        doseUnit: 'g',
        freq: '一日三次',
        liquid: '180',
        density: '1.05',
        packContent: 360,
        defaultPrep: i % 2 ? '粉' : '液',
        stockQty: 5 + (i % 90),
        nutrients: {
          energy: 1400,
          protein: 55,
          fat: 40,
          carb: 180,
          na: 600,
          k: 900,
          ca: 400,
          mg: 120,
          p: 360,
          cl: 700,
          fe: 8,
          zn: 8,
          cu: 0.4,
          mn: 1.5,
          i: 60,
        },
      })
    }
    for (i = 1; i <= 30; i++) {
      products.push({
        id: 'inv-pn-' + i,
        code: 'PN-' + (40000 + i),
        name: (i % 3 === 0 ? '氨基酸' : i % 3 === 1 ? '脂肪乳' : '葡萄糖') + '注射液-' + i,
        category: '肠外',
        unit: '瓶',
        price: 30 + (i % 50),
        usage: '静脉滴注',
        dose: '250',
        doseUnit: 'ml',
        freq: '一日一次',
        liquid: '250',
        density: '1.2',
        rate: '50',
        stockQty: 10 + (i % 120),
        nutrients: {
          energy: 300,
          protein: i % 3 === 0 ? 15 : 0,
          fat: i % 3 === 1 ? 40 : 0,
          carb: i % 3 === 2 ? 80 : 0,
          n: i % 3 === 0 ? 2.4 : 0,
          na: 40,
          k: 20,
          ca: 0,
          mg: 0,
          p: 10,
          cl: 50,
          fe: 0,
          zn: 0,
          cu: 0,
          mn: 0,
          i: 0,
        },
      })
    }
  })()

  /**
   * 膳食医嘱商品（菜品/食品）mock
   * nutrients = 每份；ingredients 供食材说明与风险提示
   */
  var dietDishes = [
    {
      id: 'dish-mantou',
      name: '馒头',
      kind: '膳食',
      category: '主食',
      dishType: '主食',
      nutritionTraits: ['普食', '高碳水'],
      dietCrowd: ['普通人群', '糖尿病'],
      taste: '清淡',
      cuisine: '家常',
      dietType: '普食',
      cookMethod: '蒸',
      mealTags: ['早餐', '午餐', '晚餐'],
      price: 1.5,
      unit: '份',
      ingredients: [
        { name: '小麦粉', foodCode: '011201x', amountG: 80 },
        { name: '水', amountG: 40 },
      ],
      nutrients: {
        energy: 186,
        protein: 6.2,
        fat: 0.9,
        carb: 38.5,
        na: 8,
        k: 96,
        ca: 15,
        mg: 28,
        p: 70,
        cl: 12,
        fe: 0.8,
        zn: 0.4,
        cu: 0.1,
        mn: 0.3,
        i: 0,
      },
      riskTags: [],
    },
    {
      id: 'dish-cabbage',
      name: '水煮白菜',
      kind: '膳食',
      category: '素菜',
      dishType: '素菜',
      nutritionTraits: ['低脂', '低盐', '高纤维'],
      dietCrowd: ['普通人群', '糖尿病', '肾病', '高血压'],
      taste: '清淡',
      cuisine: '家常',
      dietType: '软食',
      cookMethod: '煮',
      mealTags: ['早餐', '午餐', '晚餐'],
      price: 3,
      unit: '份',
      ingredients: [
        { name: '小白菜', foodCode: '041101', amountG: 150 },
        { name: '盐', amountG: 1 },
      ],
      nutrients: {
        energy: 28,
        protein: 2.8,
        fat: 0.6,
        carb: 4.8,
        na: 120,
        k: 210,
        ca: 90,
        mg: 18,
        p: 35,
        cl: 180,
        fe: 1.2,
        zn: 0.3,
        cu: 0.05,
        mn: 0.2,
        i: 2,
      },
      riskTags: [],
    },
    {
      id: 'dish-mushroom-pork',
      name: '冬菇炒肉片',
      kind: '膳食',
      category: '荤菜',
      dishType: '荤菜',
      nutritionTraits: ['高蛋白', '高脂'],
      dietCrowd: ['普通人群', '术后'],
      taste: '鲜香',
      cuisine: '家常',
      dietType: '普食',
      cookMethod: '炒',
      mealTags: ['午餐', '晚餐'],
      price: 6,
      unit: '份',
      ingredients: [
        { name: '猪肉（瘦）', foodCode: '081101x', amountG: 60 },
        { name: '香菇', foodCode: '061101', amountG: 40 },
        { name: '植物油', foodCode: '191001', amountG: 12 },
      ],
      nutrients: {
        energy: 250.85,
        protein: 11.54,
        fat: 22.6,
        carb: 0.53,
        na: 187.15,
        k: 187.5,
        ca: 148.7,
        mg: 55.11,
        p: 113.05,
        cl: 0,
        fe: 1.4,
        zn: 1.8,
        cu: 0.12,
        mn: 0.15,
        i: 3,
      },
      riskTags: ['高脂', '糖尿病慎用'],
    },
    {
      id: 'dish-beef-potato',
      name: '牛腩炖土豆',
      kind: '膳食',
      category: '荤菜',
      dishType: '荤菜',
      nutritionTraits: ['高蛋白'],
      dietCrowd: ['普通人群', '术后', '老年'],
      taste: '咸鲜',
      cuisine: '家常',
      dietType: '普食',
      cookMethod: '炖',
      mealTags: ['午餐', '晚餐'],
      price: 12,
      unit: '份',
      ingredients: [
        { name: '牛肉', foodCode: '082101x', amountG: 80 },
        { name: '马铃薯', foodCode: '021101', amountG: 100 },
        { name: '胡萝卜', foodCode: '042101', amountG: 30 },
      ],
      nutrients: {
        energy: 268,
        protein: 18.2,
        fat: 12.4,
        carb: 22.1,
        na: 420,
        k: 680,
        ca: 28,
        mg: 42,
        p: 180,
        cl: 640,
        fe: 2.6,
        zn: 3.8,
        cu: 0.15,
        mn: 0.2,
        i: 4,
      },
      riskTags: ['高盐'],
    },
    {
      id: 'dish-steamed-fish',
      name: '清蒸鲈鱼',
      kind: '膳食',
      category: '荤菜',
      dishType: '水产',
      nutritionTraits: ['高蛋白', '低脂'],
      dietCrowd: ['普通人群', '糖尿病', '术后'],
      taste: '清淡',
      cuisine: '粤菜',
      dietType: '软食',
      cookMethod: '蒸',
      mealTags: ['午餐', '晚餐'],
      price: 18,
      unit: '份',
      ingredients: [
        { name: '鲈鱼', foodCode: '121201', amountG: 120 },
        { name: '葱', amountG: 10 },
        { name: '姜', amountG: 5 },
      ],
      nutrients: {
        energy: 126,
        protein: 22.4,
        fat: 3.6,
        carb: 0.8,
        na: 96,
        k: 310,
        ca: 42,
        mg: 28,
        p: 210,
        cl: 145,
        fe: 0.9,
        zn: 0.7,
        cu: 0.08,
        mn: 0.05,
        i: 18,
      },
      riskTags: [],
    },
    {
      id: 'dish-salt-duck',
      name: '盐水鸭',
      kind: '膳食',
      category: '荤菜',
      dishType: '荤菜',
      nutritionTraits: ['高蛋白', '高盐'],
      dietCrowd: ['普通人群'],
      taste: '咸鲜',
      cuisine: '苏菜',
      dietType: '普食',
      cookMethod: '煮',
      mealTags: ['午餐', '晚餐'],
      price: 15,
      unit: '份',
      ingredients: [
        { name: '鸭肉', foodCode: '092101', amountG: 100 },
        { name: '盐', amountG: 4 },
      ],
      nutrients: {
        energy: 240,
        protein: 16.5,
        fat: 19.2,
        carb: 0.2,
        na: 860,
        k: 220,
        ca: 12,
        mg: 18,
        p: 160,
        cl: 1320,
        fe: 2.1,
        zn: 1.5,
        cu: 0.1,
        mn: 0.04,
        i: 5,
      },
      riskTags: ['高盐', '高血压慎用', '肾病慎用'],
    },
    {
      id: 'dish-shrimp',
      name: '油焖大虾',
      kind: '膳食',
      category: '荤菜',
      dishType: '水产',
      nutritionTraits: ['高蛋白'],
      dietCrowd: ['普通人群', '术后'],
      taste: '鲜香',
      cuisine: '鲁菜',
      dietType: '普食',
      cookMethod: '焖',
      mealTags: ['午餐', '晚餐'],
      price: 22,
      unit: '份',
      ingredients: [
        { name: '对虾', foodCode: '122101', amountG: 100 },
        { name: '植物油', foodCode: '191001', amountG: 10 },
      ],
      nutrients: {
        energy: 198,
        protein: 18.6,
        fat: 12.8,
        carb: 2.4,
        na: 310,
        k: 260,
        ca: 85,
        mg: 42,
        p: 220,
        cl: 470,
        fe: 1.8,
        zn: 1.6,
        cu: 0.2,
        mn: 0.08,
        i: 22,
      },
      riskTags: ['海鲜', '过敏原'],
    },
    {
      id: 'dish-tomato-egg',
      name: '西红柿炒蛋',
      kind: '膳食',
      category: '荤素搭配',
      dishType: '荤菜',
      nutritionTraits: ['普食', '高蛋白'],
      dietCrowd: ['普通人群', '糖尿病', '孕产妇'],
      taste: '酸甜',
      cuisine: '家常',
      dietType: '普食',
      cookMethod: '炒',
      mealTags: ['早餐', '午餐', '晚餐'],
      price: 5,
      unit: '份',
      ingredients: [
        { name: '番茄', foodCode: '045101', amountG: 120 },
        { name: '鸡蛋', foodCode: '111101x', amountG: 50 },
        { name: '植物油', foodCode: '191001', amountG: 8 },
      ],
      nutrients: {
        energy: 168,
        protein: 8.4,
        fat: 12.2,
        carb: 6.5,
        na: 95,
        k: 280,
        ca: 38,
        mg: 16,
        p: 110,
        cl: 140,
        fe: 1.1,
        zn: 0.7,
        cu: 0.06,
        mn: 0.1,
        i: 6,
      },
      riskTags: [],
    },
    {
      id: 'dish-congee',
      name: '小米粥',
      kind: '膳食',
      category: '主食',
      dishType: '粥类',
      nutritionTraits: ['软食', '易消化'],
      dietCrowd: ['普通人群', '老年', '术后', '糖尿病'],
      taste: '清淡',
      cuisine: '家常',
      dietType: '半流质',
      cookMethod: '煮',
      mealTags: ['早餐', '晚点'],
      price: 2,
      unit: '份',
      ingredients: [{ name: '小米', foodCode: '015101', amountG: 40 }],
      nutrients: {
        energy: 92,
        protein: 2.4,
        fat: 0.8,
        carb: 18.6,
        na: 2,
        k: 72,
        ca: 10,
        mg: 28,
        p: 58,
        cl: 3,
        fe: 1.3,
        zn: 0.5,
        cu: 0.1,
        mn: 0.2,
        i: 0,
      },
      riskTags: [],
    },
    {
      id: 'dish-tofu',
      name: '家常豆腐',
      kind: '膳食',
      category: '素菜',
      dishType: '素菜',
      nutritionTraits: ['高蛋白', '低脂'],
      dietCrowd: ['普通人群', '糖尿病', '肾病'],
      taste: '咸鲜',
      cuisine: '家常',
      dietType: '软食',
      cookMethod: '烧',
      mealTags: ['午餐', '晚餐'],
      price: 4,
      unit: '份',
      ingredients: [
        { name: '北豆腐', foodCode: '031201', amountG: 120 },
        { name: '青椒', amountG: 30 },
      ],
      nutrients: {
        energy: 112,
        protein: 10.8,
        fat: 6.2,
        carb: 4.1,
        na: 210,
        k: 180,
        ca: 160,
        mg: 45,
        p: 130,
        cl: 320,
        fe: 2.2,
        zn: 0.9,
        cu: 0.15,
        mn: 0.5,
        i: 2,
      },
      riskTags: [],
    },
    {
      id: 'dish-apple',
      name: '苹果',
      kind: '食品',
      category: '水果',
      dishType: '水果',
      nutritionTraits: ['高纤维', '低脂'],
      dietCrowd: ['普通人群', '糖尿病', '老年'],
      taste: '清甜',
      cuisine: '-',
      dietType: '普食',
      cookMethod: '生食',
      mealTags: ['早点', '午点', '晚点'],
      price: 3,
      unit: '个',
      ingredients: [{ name: '苹果', foodCode: '061101', amountG: 200 }],
      nutrients: {
        energy: 104,
        protein: 0.4,
        fat: 0.4,
        carb: 27.2,
        na: 2,
        k: 238,
        ca: 8,
        mg: 10,
        p: 22,
        cl: 3,
        fe: 0.4,
        zn: 0.1,
        cu: 0.06,
        mn: 0.06,
        i: 0,
      },
      riskTags: [],
    },
    {
      id: 'dish-yogurt',
      name: '原味酸奶',
      kind: '食品',
      category: '乳制品',
      dishType: '乳品',
      nutritionTraits: ['高蛋白', '高钙'],
      dietCrowd: ['普通人群', '老年', '孕产妇'],
      taste: '酸甜',
      cuisine: '-',
      dietType: '普食',
      cookMethod: '-',
      mealTags: ['早餐', '早点', '午点'],
      price: 4.5,
      unit: '杯',
      ingredients: [{ name: '酸奶', foodCode: '102001', amountG: 150 }],
      nutrients: {
        energy: 108,
        protein: 4.2,
        fat: 3.9,
        carb: 14.1,
        na: 66,
        k: 180,
        ca: 177,
        mg: 18,
        p: 128,
        cl: 100,
        fe: 0.2,
        zn: 0.6,
        cu: 0.02,
        mn: 0.02,
        i: 8,
      },
      riskTags: ['乳糖'],
    },
    {
      id: 'dish-milk',
      name: '纯牛奶',
      kind: '食品',
      category: '乳制品',
      dishType: '乳品',
      nutritionTraits: ['高蛋白', '高钙'],
      dietCrowd: ['普通人群', '老年', '孕产妇'],
      taste: '清淡',
      cuisine: '-',
      dietType: '普食',
      cookMethod: '-',
      mealTags: ['早餐', '晚点'],
      price: 3.5,
      unit: '盒',
      ingredients: [{ name: '牛乳', foodCode: '101101x', amountG: 250 }],
      nutrients: {
        energy: 135,
        protein: 7.5,
        fat: 8,
        carb: 8.5,
        na: 92,
        k: 265,
        ca: 260,
        mg: 28,
        p: 182,
        cl: 140,
        fe: 0.2,
        zn: 0.9,
        cu: 0.03,
        mn: 0.02,
        i: 10,
      },
      riskTags: ['乳糖'],
    },
    {
      id: 'dish-egg-steam',
      name: '蒸蛋羹',
      kind: '膳食',
      category: '荤菜',
      dishType: '蛋类',
      nutritionTraits: ['高蛋白', '易消化'],
      dietCrowd: ['普通人群', '老年', '术后', '糖尿病'],
      taste: '清淡',
      cuisine: '家常',
      dietType: '软食',
      cookMethod: '蒸',
      mealTags: ['早餐', '午餐'],
      price: 3,
      unit: '份',
      ingredients: [{ name: '鸡蛋', foodCode: '111101x', amountG: 60 }],
      nutrients: {
        energy: 83,
        protein: 7.9,
        fat: 5.2,
        carb: 1.4,
        na: 79,
        k: 92,
        ca: 34,
        mg: 6,
        p: 78,
        cl: 120,
        fe: 1.0,
        zn: 0.5,
        cu: 0.1,
        mn: 0.02,
        i: 8,
      },
      riskTags: [],
    },
  ]

  var DIET_FILTER_FIELDS = [
    { key: 'meal', label: '餐次', from: 'mealTags' },
    { key: 'dishType', label: '菜品类型', from: 'dishType' },
    { key: 'nutritionTrait', label: '营养特性', from: 'nutritionTraits' },
    { key: 'dietCrowd', label: '饮食人群', from: 'dietCrowd' },
    { key: 'taste', label: '菜品口味', from: 'taste' },
    { key: 'cuisine', label: '菜式菜系', from: 'cuisine' },
    { key: 'dietType', label: '膳食类型', from: 'dietType' },
    { key: 'cookMethod', label: '做法', from: 'cookMethod' },
    { key: 'category', label: '分类', from: 'category' },
  ]

  function uniqueSorted(arr) {
    var map = {}
    ;(arr || []).forEach(function (v) {
      var s = String(v || '').trim()
      if (s && s !== '-') map[s] = true
    })
    return Object.keys(map).sort(function (a, b) {
      return a.localeCompare(b, 'zh-CN')
    })
  }

  function getDietFilterOptions() {
    var opts = {}
    DIET_FILTER_FIELDS.forEach(function (f) {
      var vals = []
      dietDishes.forEach(function (d) {
        var raw = d[f.from]
        if (Array.isArray(raw)) vals = vals.concat(raw)
        else if (raw) vals.push(raw)
      })
      opts[f.key] = uniqueSorted(vals)
    })
    opts.kind = ['膳食', '食品']
    return opts
  }

  function getDietDishes() {
    return dietDishes.slice()
  }

  function getDietDishById(id) {
    return (
      dietDishes.find(function (d) {
        return d.id === id
      }) || null
    )
  }

  function searchDietDishes(filters) {
    filters = filters || {}
    var kw = String(filters.keyword || filters.name || '')
      .trim()
      .toLowerCase()
    var kind = filters.kind || ''
    return dietDishes.filter(function (d) {
      if (kind && d.kind !== kind) return false
      if (filters.category && d.category !== filters.category) return false
      if (filters.dishType && d.dishType !== filters.dishType) return false
      if (filters.taste && d.taste !== filters.taste) return false
      if (filters.cuisine && d.cuisine !== filters.cuisine) return false
      if (filters.dietType && d.dietType !== filters.dietType) return false
      if (filters.cookMethod && d.cookMethod !== filters.cookMethod) return false
      if (filters.meal && (d.mealTags || []).indexOf(filters.meal) < 0) return false
      if (
        filters.nutritionTrait &&
        (d.nutritionTraits || []).indexOf(filters.nutritionTrait) < 0
      ) {
        return false
      }
      if (filters.dietCrowd && (d.dietCrowd || []).indexOf(filters.dietCrowd) < 0) {
        return false
      }
      if (kw) {
        var blob = (
          d.name +
          ' ' +
          d.category +
          ' ' +
          (d.ingredients || [])
            .map(function (i) {
              return i.name
            })
            .join(' ')
        ).toLowerCase()
        if (blob.indexOf(kw) < 0) return false
      }
      return true
    })
  }

  /** 对照患者标签/诊断，返回菜品风险文案 */
  function dietDishRiskTips(dish, patient) {
    if (!dish) return []
    var tips = []
    var tags = ((patient && patient.tags) || []).slice()
    var text =
      tags.join(' ') +
      ' ' +
      String((patient && patient.admitDiagnosis) || '') +
      ' ' +
      String((patient && patient.diagnosis) || '')
    var risks = dish.riskTags || []
    risks.forEach(function (r) {
      if (r === '糖尿病慎用' && /糖尿病/.test(text)) {
        tips.push(dish.name + '脂肪偏高，糖尿病患者请控制用量')
      } else if (r === '高血压慎用' && /高血压|高风险/.test(text)) {
        tips.push(dish.name + '含盐较高，高血压/高风险患者慎用')
      } else if (r === '肾病慎用' && /肾病|透析/.test(text)) {
        tips.push(dish.name + '钠含量高，肾病患者慎用')
      } else if (r === '高盐' && /肾病|高血压|高风险/.test(text)) {
        tips.push(dish.name + '偏咸（高钠），请注意与低盐要求冲突')
      } else if (r === '高脂' && /糖尿病|高脂/.test(text)) {
        tips.push(dish.name + '脂肪含量较高，请核对营养设定')
      } else if (r === '海鲜' || r === '过敏原') {
        tips.push(dish.name + '含海鲜过敏原，开嘱前请确认过敏史')
      } else if (r === '乳糖' && /乳糖不耐受/.test(text)) {
        tips.push(dish.name + '含乳糖，乳糖不耐受者慎用')
      }
    })
    return tips
  }

  var recommendations = [
    {
      productId: 'prod-1',
      reason: '患者存在营养不良，血钠偏低，推荐低钠全营养制剂。',
    },
    {
      productId: 'prod-3',
      reason: '综合分析患者存在肿瘤情况，推荐肿瘤适用型特殊医学用途配方食品。',
    },
    {
      productId: 'prod-4',
      reason: '患者存在水肿情况，推荐含胶原蛋白支持软组织修复的制剂。',
    },
    {
      productId: 'pn-aa-15',
      reason: '术后应激期蛋白需求升高，推荐氨基酸补充。',
    },
    {
      productId: 'pn-fat-20',
      reason: '非蛋白热量不足时，推荐中长链脂肪乳供能。',
    },
    {
      productId: 'pn-glu-50',
      reason: '需提高糖供能比，推荐高浓度葡萄糖。',
    },
    {
      productId: 'cp-full-400',
      reason: '需个性化匀浆配制，推荐全营养粉按剂量冲调。',
    },
    {
      productId: 'cp-dm-liq',
      reason: '糖尿病饮食控制，推荐低 GI 配制营养液。',
    },
    {
      productId: 'cp-tumor-mix',
      reason: '肿瘤患者蛋白需求升高，推荐高蛋白配制粉。',
    },
  ]

  var TPL_CATEGORIES = {
    肠内: ['糖尿病', '默认分类', '个人常用', '肿瘤', '术后'],
    膳食: ['糖尿病', '术后', '普食', '个人常用'],
    肠外: ['术后', 'ICU', '个人常用'],
  }
  var tplSeq = 10

  var templates = [
    {
      id: 'tpl-dm-1',
      scope: 'public',
      orderCategory: '肠内',
      category: '糖尿病',
      name: '糖尿病方案1',
      desc: '',
      items: [
        {
          productId: 'prod-2',
          qty: 1,
          usageText: '口服，每次10g，一日两次；执行：早餐、晚餐',
          days: 3,
          liquidNote: '单次液量 50ml',
          label: '-',
          meals: ['早餐', '晚餐'],
        },
        {
          productId: 'prod-5',
          qty: 1,
          usageText: '口服，每次50g，一日一次；执行：午餐',
          days: 3,
          liquidNote: '单次液量 200ml',
          label: '-',
          meals: ['午餐'],
        },
      ],
    },
    {
      id: 'tpl-default-1',
      scope: 'public',
      orderCategory: '肠内',
      category: '默认分类',
      name: '常规肠内补充',
      desc: '通用预包装补充方案',
      items: [
        {
          productId: 'prod-1',
          qty: 1,
          usageText: '口服，每次22g，一日两次；执行：早餐、晚餐',
          days: 3,
          liquidNote: '单次液量 80ml',
          label: '-',
          meals: ['早餐', '晚餐'],
        },
      ],
    },
    {
      id: 'tpl-personal-1',
      scope: 'personal',
      orderCategory: '肠内',
      category: '个人常用',
      name: '我的肿瘤肠内模板',
      desc: '',
      items: [
        {
          productId: 'prod-3',
          qty: 1,
          usageText: '口服，每次50g，一日一次；执行：午餐',
          days: 5,
          liquidNote: '单次液量 200ml',
          label: '配送注意避光',
          meals: ['午餐'],
        },
      ],
    },
    {
      id: 'tpl-pn-icu-1',
      scope: 'public',
      orderCategory: '肠外',
      category: 'ICU',
      name: 'ICU 基础 PN',
      desc: '氨基酸+脂肪乳+葡萄糖+水溶维生素',
      items: [
        {
          productId: 'pn-aa-15',
          qty: 1,
          usageText: '静脉滴注，每次250ml，一日一次',
          days: 3,
          liquidNote: '单次液量 250ml',
          label: '中心静脉',
          meals: [],
        },
        {
          productId: 'pn-fat-20',
          qty: 1,
          usageText: '静脉滴注，每次250ml，一日一次',
          days: 3,
          liquidNote: '单次液量 250ml',
          label: '避光',
          meals: [],
        },
        {
          productId: 'pn-glu-50',
          qty: 1,
          usageText: '静脉滴注，每次250ml，一日一次',
          days: 3,
          liquidNote: '单次液量 250ml',
          label: '-',
          meals: [],
        },
        {
          productId: 'pn-multi',
          qty: 1,
          usageText: '静脉滴注，每次10ml，一日一次',
          days: 3,
          liquidNote: '单次液量 10ml',
          label: '随袋',
          meals: [],
        },
      ],
    },
    {
      id: 'tpl-cp-post-1',
      scope: 'public',
      orderCategory: '肠内',
      category: '术后',
      name: '术后匀浆配制',
      desc: '全营养粉 + 短肽过渡',
      items: [
        {
          productId: 'cp-full-400',
          qty: 2,
          usageText: '鼻饲，每次50g，一日三次；执行：早餐、午餐、晚餐',
          days: 5,
          liquidNote: '单次液量 200ml',
          label: '温水冲调，避光',
          meals: ['早餐', '午餐', '晚餐'],
        },
        {
          productId: 'cp-short-peptide',
          qty: 1,
          usageText: '鼻饲，每次45g，一日三次；执行：早点、午点、晚点',
          days: 2,
          liquidNote: '单次液量 180ml',
          label: '逐步过渡',
          meals: ['早点', '午点', '晚点'],
        },
      ],
    },
    {
      id: 'tpl-cp-dm-1',
      scope: 'public',
      orderCategory: '肠内',
      category: '糖尿病',
      name: '糖尿病配制液',
      desc: '低 GI 配制营养液',
      items: [
        {
          productId: 'cp-dm-liq',
          qty: 3,
          usageText: '口服，每次200ml，一日两次；执行：早餐、晚餐',
          days: 3,
          liquidNote: '单次液量 200ml',
          label: '餐前温热',
          meals: ['早餐', '晚餐'],
        },
      ],
    },
    {
      id: 'tpl-cp-personal-1',
      scope: 'personal',
      orderCategory: '肠内',
      category: '个人常用',
      name: '我的肿瘤配制模板',
      desc: '',
      items: [
        {
          productId: 'cp-tumor-mix',
          qty: 2,
          usageText: '口服，每次40g，一日两次；执行：早餐、晚餐',
          days: 4,
          liquidNote: '单次液量 150ml',
          label: '配送注意避光',
          meals: ['早餐', '晚餐'],
        },
      ],
    },
    {
      id: 'tpl-diet-dm-1',
      scope: 'public',
      orderCategory: '膳食',
      category: '糖尿病',
      name: '糖尿病软食一日',
      desc: '早餐馒头+水煮白菜，午餐冬菇炒肉控制量，加苹果酸奶',
      dayCount: 1,
      days: [
        {
          day: 1,
          label: '第1天',
          items: [
            { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-cabbage', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-mushroom-pork', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-congee', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-apple', meal: '午点', qty: 1, unit: '份' },
            { dishId: 'dish-yogurt', meal: '晚点', qty: 1, unit: '份' },
          ],
        },
      ],
    },
    {
      id: 'tpl-diet-postop-1',
      scope: 'public',
      orderCategory: '膳食',
      category: '术后',
      name: '术后普食过渡',
      desc: '清淡主食+鱼虾豆腐，少油少盐',
      dayCount: 1,
      days: [
        {
          day: 1,
          label: '第1天',
          items: [
            { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-egg-steam', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-steamed-fish', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-tofu', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-shrimp', meal: '晚餐', qty: 1, unit: '份' },
            { dishId: 'dish-cabbage', meal: '晚餐', qty: 1, unit: '份' },
            { dishId: 'dish-milk', meal: '晚点', qty: 1, unit: '份' },
          ],
        },
      ],
    },
    {
      id: 'tpl-diet-normal-1',
      scope: 'public',
      orderCategory: '膳食',
      category: '普食',
      name: '普通人群一日三餐',
      desc: '家常荤素搭配示例',
      dayCount: 1,
      days: [
        {
          day: 1,
          label: '第1天',
          items: [
            { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-tomato-egg', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-beef-potato', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-cabbage', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-salt-duck', meal: '晚餐', qty: 1, unit: '份' },
            { dishId: 'dish-tofu', meal: '晚餐', qty: 1, unit: '份' },
          ],
        },
      ],
    },
    {
      id: 'tpl-diet-week-1',
      scope: 'public',
      orderCategory: '膳食',
      category: '普食',
      name: '普食三日轮换',
      desc: '连续三日菜品轮换示例',
      dayCount: 3,
      days: [
        {
          day: 1,
          label: '第1天',
          items: [
            { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-cabbage', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-mushroom-pork', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-congee', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-steamed-fish', meal: '晚餐', qty: 1, unit: '份' },
            { dishId: 'dish-tofu', meal: '晚餐', qty: 1, unit: '份' },
          ],
        },
        {
          day: 2,
          label: '第2天',
          items: [
            { dishId: 'dish-egg-steam', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-milk', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-beef-potato', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-tomato-egg', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-shrimp', meal: '晚餐', qty: 1, unit: '份' },
            { dishId: 'dish-cabbage', meal: '晚餐', qty: 1, unit: '份' },
          ],
        },
        {
          day: 3,
          label: '第3天',
          items: [
            { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-yogurt', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-salt-duck', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-tofu', meal: '午餐', qty: 1, unit: '份' },
            { dishId: 'dish-steamed-fish', meal: '晚餐', qty: 1, unit: '份' },
            { dishId: 'dish-apple', meal: '晚点', qty: 1, unit: '份' },
          ],
        },
      ],
    },
    {
      id: 'tpl-diet-personal-1',
      scope: 'personal',
      orderCategory: '膳食',
      category: '个人常用',
      name: '我的清淡早餐',
      desc: '馒头+蒸蛋+牛奶',
      dayCount: 1,
      days: [
        {
          day: 1,
          label: '第1天',
          items: [
            { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-egg-steam', meal: '早餐', qty: 1, unit: '份' },
            { dishId: 'dish-milk', meal: '早餐', qty: 1, unit: '份' },
          ],
        },
      ],
    },
  ]

  /** 营养设定历史：按患者 */
  var settingsByPatient = {
    p1: [
      {
        id: 'ns-p1-1',
        formula: 'BEE',
        energy: 2027.13,
        protein: 76.02,
        fat: 56.31,
        carb: 278.73,
        creator: '李营养',
        createdAt: '2026-11-09 16:24:00',
        startAt: '2026-11-09 16:24:00',
        endAt: '',
        status: '生效中',
        weightMode: 'actual',
        params: {
          activity: '轻体力活动',
          pal: 1.5,
          bee: 1351.42,
          disease: '术后（没有并发症）、正常人群',
          stress: 1,
          popType: '普通人群',
          deviation: 10,
          dietRatio: 0,
          enteralRatio: 100,
          parenteralRatio: 0,
        },
        targets: {
          energy: 2027.13,
          protein: 76.02,
          fat: 56.31,
          carb: 278.73,
          energyPerKg: 39.59,
          proteinPerKg: 1.48,
          fatPerKg: 1.1,
          carbPerKg: 5.44,
          proteinRatio: 15,
          fatRatio: 25,
          carbRatio: 55,
          na: 1500,
          k: 2000,
          ca: 800,
          mg: 330,
          p: 720,
          cl: 2300,
          fe: 18,
          zn: 8.5,
          cu: 0.8,
          mn: 4,
          i: 120,
          se: 60,
          mo: 25,
          f: 1.5,
          cr: 30,
          va: 660,
          vd: 10,
          ve: 14,
          vk: 80,
          vb1: 1.2,
          vb2: 1.2,
          vb6: 1.4,
          vb12: 2.4,
          vc: 100,
          niacin: 12,
          pantothenic: 5,
          folate: 400,
          biotin: 40,
          choline: 380,
          fiber: '',
          fiberSoluble: '',
          fiberInsoluble: '',
        },
        /** 开嘱对比用的肠内设定（演示：按肠内占比拆分） */
        enteralTargets: {
          energy: 405.43,
          protein: 20.27,
          fat: 11.26,
          carb: 55.75,
          na: 300,
          k: 400,
          ca: 160,
          mg: 66,
          p: 144,
          cl: 460,
          fe: 3.6,
          zn: 1.7,
          cu: 0.16,
          mn: 0.8,
          i: 24,
        },
      },
      {
        id: 'ns-p1-0',
        formula: 'BEE',
        energy: 1904.67,
        protein: 71.42,
        fat: 52.91,
        carb: 261.89,
        creator: '王营养',
        createdAt: '2026-11-02 10:12:00',
        startAt: '2026-11-02 10:12:00',
        endAt: '2026-11-09 16:24:00',
        status: '已停止',
        weightMode: 'actual',
        params: {},
        targets: {},
        enteralTargets: {},
      },
    ],
  }

  var ordersByPatient = {
    p1: [
      {
        id: 'ord-p1-1',
        signed: false,
        orderTime: '2026-11-09 09:20:00',
        isNew: true,
        category: '肠内',
        type: '临嘱',
        items: [{ name: '优博启瑞', qtyText: '1盒' }],
        lines: [
          {
            productId: 'prod-1',
            qty: 1,
            usage: '口服',
            dose: '22',
            freq: '一日两次',
            days: 3,
            liquid: '80',
            meals: ['早餐', '晚餐'],
            label: '',
          },
        ],
        prep: '液',
        usage: '口服，一日两次，每次22g',
        days: 3,
        meals: '早餐、晚餐',
        deliverMeal: '早餐',
        urgent: false,
        orderDept: '营养科',
        status: '生效中',
        stopAt: '-',
        amount: 138,
        productId: 'prod-1',
        executions: [
          {
            id: 'ex-p1-1-1',
            name: '优博启瑞',
            execNo: 'ZX20261109001',
            execAt: '2026-11-09 09:40:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 1,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '盒',
            step: '已配送',
          },
          {
            id: 'ex-p1-1-2',
            name: '优博启瑞',
            execNo: 'ZX20261110001',
            execAt: '2026-11-10 09:35:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 0,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '盒',
            step: '已配制',
          },
        ],
      },
      {
        id: 'ord-p1-draft-1',
        signed: false,
        orderTime: '2026-12-08 18:20:00',
        isNew: true,
        category: '肠内',
        type: '临嘱',
        items: [{ name: '匀浆膳全营养粉（配制）', qtyText: '1袋' }],
        lines: [
          {
            productId: 'cp-full-400',
            qty: 1,
            usage: '鼻饲',
            dose: '50',
            freq: '一日三次',
            days: 2,
            liquid: '200',
            meals: ['早餐', '午餐', '晚餐'],
            label: '温水冲调',
          },
        ],
        prep: '粉',
        usage: '鼻饲，一日三次，每次50g',
        days: 2,
        meals: '早餐、午餐、晚餐',
        deliverMeal: '早餐',
        urgent: false,
        orderDept: '营养科',
        status: '暂存',
        stopAt: '-',
        amount: 68,
        productId: 'cp-full-400',
      },
      {
        id: 'ord-p1-2',
        signed: true,
        orderTime: '2026-11-08 14:05:00',
        isNew: false,
        category: '肠内',
        type: '长嘱',
        items: [
          { name: '蛋白粉（香草味）', qtyText: '1罐' },
          { name: '欣素力低GI型', qtyText: '1包' },
        ],
        lines: [
          {
            productId: 'prod-2',
            qty: 1,
            usage: '口服',
            dose: '10',
            freq: '一日两次',
            days: 3,
            liquid: '50',
            meals: ['早餐', '午餐'],
            label: '',
          },
          {
            productId: 'prod-5',
            qty: 1,
            usage: '口服',
            dose: '50',
            freq: '一日一次',
            days: 3,
            liquid: '200',
            meals: ['晚餐'],
            label: '避光保存',
          },
        ],
        prep: '粉',
        usage: '口服，一日两次 / 一日一次',
        days: 3,
        meals: '早餐、午餐、晚餐',
        deliverMeal: '午餐',
        urgent: true,
        orderDept: '营养科',
        status: '生效中',
        stopAt: '-',
        amount: 213,
        executions: [
          {
            id: 'ex-p1-2-1',
            name: '蛋白粉（香草味）',
            execNo: 'ZX20261108011',
            execAt: '2026-11-08 14:30:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 1,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '罐',
            step: '已配送',
          },
          {
            id: 'ex-p1-2-2',
            name: '欣素力低GI型',
            execNo: 'ZX20261108012',
            execAt: '2026-11-08 14:32:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 0,
            deliveredQty: 0,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '包',
            step: '已收费',
          },
        ],
      },
      {
        id: 'ord-p1-3',
        signed: true,
        orderTime: '2026-11-03 11:00:00',
        isNew: false,
        category: '肠内',
        type: '临嘱',
        items: [{ name: '糖尿病型配制营养液', qtyText: '1袋' }],
        lines: [
          {
            productId: 'cp-dm-liq',
            qty: 1,
            usage: '口服',
            dose: '200',
            freq: '一日两次',
            days: 1,
            liquid: '200',
            meals: ['午餐'],
            label: '',
          },
        ],
        prep: '液',
        usage: '口服，一日两次，每次200ml',
        days: 1,
        meals: '午餐',
        deliverMeal: '午餐',
        urgent: false,
        orderDept: '营养科',
        status: '已作废',
        stopAt: '-',
        amount: 86,
        nutrientSnapshot: {
          energy: 1050,
          protein: 52,
          fat: 36,
          carb: 124,
          na: 840,
          k: 1360,
          ca: 560,
          mg: 180,
          p: 480,
          cl: 960,
          fe: 8,
          zn: 7,
          cu: 0.6,
          mn: 2.4,
          i: 80,
        },
        executions: [
          {
            id: 'ex-p1-3-1',
            name: '糖尿病型配制营养液',
            execNo: 'ZX20261103021',
            execAt: '2026-11-03 11:20:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 0,
            deliveredQty: 0,
            refundApplyQty: 1,
            refundedQty: 1,
            unit: '袋',
            step: '已退费',
          },
        ],
      },
      {
        id: 'ord-p1-cp-1',
        signed: true,
        orderTime: '2026-12-05 09:20:00',
        isNew: true,
        category: '肠内',
        type: '临嘱',
        items: [
          { name: '匀浆膳全营养粉（配制）', qtyText: '2袋' },
          { name: '短肽型配制营养粉', qtyText: '1袋' },
        ],
        lines: [
          {
            productId: 'cp-full-400',
            qty: 2,
            usage: '鼻饲',
            dose: '50',
            freq: '一日三次',
            days: 5,
            liquid: '200',
            meals: ['早餐', '午餐', '晚餐'],
            label: '温水冲调，避光',
          },
          {
            productId: 'cp-short-peptide',
            qty: 1,
            usage: '鼻饲',
            dose: '45',
            freq: '一日三次',
            days: 2,
            liquid: '180',
            meals: ['早点', '午点', '晚点'],
            label: '逐步过渡',
          },
        ],
        prep: '粉',
        usage: '鼻饲，一日三次，每次50g',
        days: 5,
        meals: '早餐、午餐、晚餐、早点、午点、晚点',
        deliverMeal: '早餐',
        urgent: false,
        orderDept: '营养科',
        status: '生效中',
        stopAt: '-',
        amount: 234,
        nutrientSnapshot: {
          energy: 7984,
          protein: 336,
          fat: 228,
          carb: 1080,
          na: 3760,
          k: 5640,
          ca: 2640,
          mg: 780,
          p: 2260,
          cl: 4200,
          fe: 51,
          zn: 47,
          cu: 3.1,
          mn: 10.4,
          i: 410,
        },
        executions: [
          {
            id: 'ex-p1-cp-1',
            name: '匀浆膳全营养粉（配制）',
            execNo: 'ZX20261205011',
            execAt: '2026-12-05 10:00:00',
            orderedQty: 2,
            chargedQty: 2,
            preparedQty: 1,
            deliveredQty: 0,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '袋',
            step: '配制中',
          },
        ],
      },
      {
        id: 'ord-p1-4',
        signed: true,
        orderTime: '2026-10-25 16:40:00',
        isNew: false,
        category: '肠外',
        type: '临嘱',
        items: [{ name: '15AA 复方氨基酸注射液', qtyText: '1瓶' }],
        lines: [
          {
            productId: 'pn-aa-15',
            qty: 1,
            usage: '静脉滴注',
            dose: '250',
            freq: '一日一次',
            days: 1,
            liquid: '250',
            meals: ['随医嘱'],
            label: '慢滴',
          },
        ],
        prep: '-',
        usage: '静脉滴注，一日一次',
        days: 1,
        meals: '随医嘱',
        deliverMeal: '随医嘱',
        urgent: false,
        orderDept: 'ICU',
        status: '已停止',
        stopAt: '2026-10-28 10:00:00',
        amount: 52,
        nutrientSnapshot: {
          energy: 210,
          protein: 15.2,
          fat: 0,
          carb: 0,
          n: 2.4,
          na: 80,
          k: 40,
          ca: 0,
          mg: 0,
          p: 0,
          cl: 90,
        },
        executions: [
          {
            id: 'ex-p1-4-1',
            name: '15AA 复方氨基酸注射液',
            execNo: 'ZX20261025031',
            execAt: '2026-10-25 17:10:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 1,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '瓶',
            step: '已配送',
          },
        ],
      },
      {
        id: 'ord-p1-5',
        signed: true,
        orderTime: '2026-11-09 07:30:00',
        isNew: true,
        category: '膳食',
        type: '临嘱',
        items: [
          { name: '馒头', qtyText: '1份' },
          { name: '水煮白菜', qtyText: '1份' },
          { name: '冬菇炒肉片', qtyText: '1份' },
        ],
        lines: [
          { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份', dateKey: '2026-11-09' },
          { dishId: 'dish-cabbage', meal: '早餐', qty: 1, unit: '份', dateKey: '2026-11-09' },
          { dishId: 'dish-mushroom-pork', meal: '午餐', qty: 1, unit: '份', dateKey: '2026-11-09' },
          { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份', dateKey: '2026-11-10' },
          { dishId: 'dish-steamed-fish', meal: '午餐', qty: 1, unit: '份', dateKey: '2026-11-10' },
          { dishId: 'dish-tofu', meal: '晚餐', qty: 1, unit: '份', dateKey: '2026-11-10' },
          { dishId: 'dish-cabbage', meal: '午餐', qty: 1, unit: '份', dateKey: '2026-11-11' },
          { dishId: 'dish-mushroom-pork', meal: '晚餐', qty: 1, unit: '份', dateKey: '2026-11-11' },
        ],
        dietPlan: [
          {
            dateKey: '2026-11-09',
            dateLabel: '11-09',
            lines: [
              { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
              { dishId: 'dish-cabbage', meal: '早餐', qty: 1, unit: '份' },
              { dishId: 'dish-mushroom-pork', meal: '午餐', qty: 1, unit: '份' },
            ],
          },
          {
            dateKey: '2026-11-10',
            dateLabel: '11-10',
            lines: [
              { dishId: 'dish-mantou', meal: '早餐', qty: 1, unit: '份' },
              { dishId: 'dish-steamed-fish', meal: '午餐', qty: 1, unit: '份' },
              { dishId: 'dish-tofu', meal: '晚餐', qty: 1, unit: '份' },
            ],
          },
          {
            dateKey: '2026-11-11',
            dateLabel: '11-11',
            lines: [
              { dishId: 'dish-cabbage', meal: '午餐', qty: 1, unit: '份' },
              { dishId: 'dish-mushroom-pork', meal: '晚餐', qty: 1, unit: '份' },
            ],
          },
        ],
        nutrientSnapshot: {
          energy: 680,
          protein: 28,
          fat: 18,
          carb: 95,
          na: 900,
          k: 1100,
          ca: 320,
          mg: 120,
          p: 400,
          cl: 1400,
          fe: 6,
          zn: 4,
          cu: 0.4,
          mn: 1.2,
          i: 40,
        },
        mealEnergy: {
          早餐: 220,
          午餐: 280,
          晚餐: 180,
        },
        prep: '-',
        usage: '按餐次配送',
        days: 3,
        meals: '早餐、午餐、晚餐',
        deliverMeal: '早餐',
        urgent: false,
        orderDept: '营养科',
        status: '生效中',
        stopAt: '-',
        amount: 86,
        executions: [
          {
            id: 'ex-p1-5-1',
            name: '馒头',
            execNo: 'ZX20261109041',
            execAt: '2026-11-09 07:50:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 1,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '份',
            step: '已配送',
          },
          {
            id: 'ex-p1-5-2',
            name: '水煮白菜',
            execNo: 'ZX20261109042',
            execAt: '2026-11-09 07:50:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 1,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '份',
            step: '已配送',
          },
          {
            id: 'ex-p1-5-3',
            name: '冬菇炒肉片',
            execNo: 'ZX20261109043',
            execAt: '2026-11-09 11:20:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 0,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '份',
            step: '已配制',
          },
        ],
      },
      {
        id: 'ord-p1-6',
        signed: true,
        orderTime: '2026-10-18 08:10:00',
        isNew: false,
        category: '膳食',
        type: '临嘱',
        items: [
          { name: '清蒸鲈鱼', qtyText: '1份' },
          { name: '家常豆腐', qtyText: '1份' },
        ],
        lines: [
          {
            dishId: 'dish-steamed-fish',
            meal: '午餐',
            qty: 1,
            unit: '份',
            dateKey: '2026-10-18',
          },
          { dishId: 'dish-tofu', meal: '午餐', qty: 1, unit: '份', dateKey: '2026-10-18' },
        ],
        dietPlan: [
          {
            dateKey: '2026-10-18',
            dateLabel: '10-18',
            lines: [
              { dishId: 'dish-steamed-fish', meal: '午餐', qty: 1, unit: '份' },
              { dishId: 'dish-tofu', meal: '午餐', qty: 1, unit: '份' },
            ],
          },
        ],
        prep: '-',
        usage: '按餐次配送',
        days: 1,
        meals: '午餐',
        deliverMeal: '午餐',
        urgent: false,
        orderDept: '营养科',
        status: '已停止',
        stopAt: '2026-10-20 18:00:00',
        amount: 28,
        nutrientSnapshot: {
          energy: 420,
          protein: 36,
          fat: 12,
          carb: 28,
          na: 620,
        },
        executions: [
          {
            id: 'ex-p1-6-1',
            name: '清蒸鲈鱼',
            execNo: 'ZX20261018051',
            execAt: '2026-10-18 11:15:00',
            orderedQty: 1,
            chargedQty: 1,
            preparedQty: 1,
            deliveredQty: 1,
            refundApplyQty: 0,
            refundedQty: 0,
            unit: '份',
            step: '已配送',
          },
        ],
      },
    ],
  }

  function getProducts() {
    return products.slice()
  }

  function getProductById(id) {
    return products.find(function (p) {
      return p.id === id
    }) || null
  }

  function matchProductCategory(pCat, want) {
    if (!want) return true
    if (want === '肠内') return pCat === '预包装' || pCat === '配制' || pCat === '肠内'
    if (Array.isArray(want)) return want.indexOf(pCat) >= 0
    return pCat === want
  }

  function searchProducts(kw, category) {
    kw = String(kw || '').trim().toLowerCase()
    var list = products
    if (category) {
      list = list.filter(function (p) {
        return matchProductCategory(p.category, category)
      })
    }
    if (!kw) return list.slice()
    return list.filter(function (p) {
      return (
        String(p.name || '')
          .toLowerCase()
          .indexOf(kw) >= 0 ||
        String(p.code || '')
          .toLowerCase()
          .indexOf(kw) >= 0
      )
    })
  }

  /**
   * 库存商品远程检索（开嘱搜索面板）
   * 大数据量：按关键字过滤 + limit/offset，前端不全量灌 options
   */
  function searchInventory(kw, category, opts) {
    opts = opts || {}
    var limit = opts.limit != null ? Number(opts.limit) : 40
    if (!(limit > 0)) limit = 40
    var offset = opts.offset != null ? Number(opts.offset) : 0
    if (!(offset >= 0)) offset = 0
    var onlyInStock = opts.onlyInStock !== false
    var matched = searchProducts(kw, category).filter(function (p) {
      if (!onlyInStock) return true
      return (Number(p.stockQty) || 0) > 0
    })
    return {
      total: matched.length,
      items: matched.slice(offset, offset + limit),
      hasMore: offset + limit < matched.length,
      limit: limit,
      offset: offset,
    }
  }

  /** 三大营养素供能比（%）；蛋白 4 / 脂肪 9 / 碳水 4 kcal/g */
  function calcEnergyRatios(nutrients) {
    var n = nutrients || {}
    var pKcal = (Number(n.protein) || 0) * 4
    var fKcal = (Number(n.fat) || 0) * 9
    var cKcal = (Number(n.carb) || 0) * 4
    var fromMacro = pKcal + fKcal + cKcal
    var energy = Number(n.energy) || 0
    var base = energy > 0 ? energy : fromMacro
    if (!(base > 0)) {
      return { protein: 0, fat: 0, carb: 0, npcN: 0 }
    }
    var nVal = Number(n.n) || (Number(n.protein) || 0) / 6.25
    var npc = Math.max(0, energy - pKcal)
    return {
      protein: Math.round((pKcal / base) * 1000) / 10,
      fat: Math.round((fKcal / base) * 1000) / 10,
      carb: Math.round((cKcal / base) * 1000) / 10,
      npcN: nVal > 0 ? Math.round((npc / nVal) * 10) / 10 : 0,
    }
  }

  function getRecommendations(category) {
    return recommendations
      .map(function (r) {
        var p = getProductById(r.productId)
        return {
          productId: r.productId,
          name: p ? p.name : r.productId,
          reason: r.reason,
          product: p,
        }
      })
      .filter(function (r) {
        if (!category) return true
        return r.product && matchProductCategory(r.product.category, category)
      })
  }

  function matchOrderCategoryKey(cat, want) {
    if (!want) return true
    var c = cat || '肠内'
    if (want === '肠内') return c === '肠内' || c === '预包装' || c === '配制'
    return c === want
  }

  function getTemplates(scope, orderCategory) {
    return templates.filter(function (t) {
      if (scope && t.scope !== scope) return false
      if (orderCategory && !matchOrderCategoryKey(t.orderCategory || '肠内', orderCategory)) {
        return false
      }
      return true
    })
  }

  function getTemplateById(id) {
    return templates.find(function (t) {
      return t.id === id
    }) || null
  }

  function getTemplateCategories(orderCategory) {
    var preset = (TPL_CATEGORIES[orderCategory] || TPL_CATEGORIES['肠内']).slice()
    getTemplates(null, orderCategory).forEach(function (t) {
      if (t.category && preset.indexOf(t.category) < 0) preset.push(t.category)
    })
    return preset
  }

  function hasTemplateName(name, scope, orderCategory) {
    var n = String(name || '').trim()
    if (!n) return false
    return getTemplates(scope, orderCategory).some(function (t) {
      return String(t.name || '').trim() === n
    })
  }

  function addTemplate(tpl) {
    tplSeq += 1
    var days = clone(tpl.days || [])
    var items = clone(tpl.items || [])
    if ((!items || !items.length) && days.length) {
      items = []
      days.forEach(function (d) {
        ;(d.items || []).forEach(function (it) {
          items.push(it)
        })
      })
    }
    var item = {
      id: tpl.id || 'tpl-user-' + tplSeq,
      name: tpl.name || '未命名模板',
      scope: tpl.scope || 'personal',
      orderCategory: tpl.orderCategory || '肠内',
      category: tpl.category || '个人常用',
      desc: tpl.desc || '',
      dayCount: tpl.dayCount || (days.length ? days.length : 1),
      days: days,
      items: items,
    }
    templates.unshift(item)
    return item
  }

  function getSettings(patientId) {
    if (!settingsByPatient[patientId]) settingsByPatient[patientId] = []
    return settingsByPatient[patientId].slice()
  }

  function getActiveSetting(patientId) {
    var list = getSettings(patientId)
    return (
      list.find(function (s) {
        return s.status === '生效中'
      }) || null
    )
  }

  function addSetting(patientId, setting) {
    if (!settingsByPatient[patientId]) settingsByPatient[patientId] = []
    var active = getActiveSetting(patientId)
    if (active) {
      active.status = '已停止'
      active.endAt = setting.startAt || setting.createdAt || nowDateTime()
    }
    settingsByPatient[patientId].unshift(setting)
    return setting
  }

  function nowDateTime() {
    var d = new Date()
    function p(n) {
      return n < 10 ? '0' + n : '' + n
    }
    return (
      d.getFullYear() +
      '-' +
      p(d.getMonth() + 1) +
      '-' +
      p(d.getDate()) +
      ' ' +
      p(d.getHours()) +
      ':' +
      p(d.getMinutes()) +
      ':' +
      p(d.getSeconds())
    )
  }

  function stopSetting(patientId, settingId) {
    var list = settingsByPatient[patientId] || []
    var s = list.find(function (x) {
      return x.id === settingId
    })
    if (!s || s.status !== '生效中') return false
    s.status = '已停止'
    s.endAt = nowDateTime()
    return true
  }

  function voidSetting(patientId, settingId) {
    var list = settingsByPatient[patientId] || []
    var s = list.find(function (x) {
      return x.id === settingId
    })
    if (!s) return false
    s.status = '已作废'
    if (!s.endAt) s.endAt = nowDateTime()
    return true
  }

  function orderGroup(category) {
    if (category === '肠内' || category === '预包装' || category === '配制') return '肠内'
    if (category === '服务项目') return '服务项目'
    if (category === '肠外') return '肠外'
    if (category === '膳食') return '膳食'
    return category || ''
  }

  function isActiveOrderStatus(status) {
    return status === '生效中' || status === '已提交' || status === '暂存'
  }

  function matchOrderStatus(status, statusFilter) {
    if (!statusFilter || statusFilter === 'all') return true
    if (statusFilter === '生效中') return status === '生效中' || status === '已提交'
    return status === statusFilter
  }

  function getOrders(patientId, filter, categoryGroup, statusFilter, typeFilter) {
    if (!ordersByPatient[patientId]) ordersByPatient[patientId] = []
    var list = ordersByPatient[patientId].slice()
    if (filter === 'today') {
      // 演示：当日有效 = 生效中/已提交，且开嘱落在 mock「当日」窗口
      list = list.filter(function (o) {
        return (
          (o.status === '生效中' || o.status === '已提交') &&
          o.orderTime.indexOf('2026-11-09') === 0
        )
      })
    } else if (filter === 'past') {
      list = list.filter(function (o) {
        return (
          o.status === '已停止' ||
          o.status === '已作废' ||
          o.orderTime.indexOf('2026-10') === 0
        )
      })
    } else if (filter === 'active') {
      list = list.filter(function (o) {
        return isActiveOrderStatus(o.status)
      })
    } else if (filter === 'stopped') {
      list = list.filter(function (o) {
        return o.status === '已停止' || o.status === '已作废'
      })
    }
    if (categoryGroup && categoryGroup !== 'all') {
      list = list.filter(function (o) {
        return orderGroup(o.category) === categoryGroup
      })
    }
    if (statusFilter && statusFilter !== 'all') {
      list = list.filter(function (o) {
        return matchOrderStatus(o.status, statusFilter)
      })
    }
    if (typeFilter && typeFilter !== 'all') {
      list = list.filter(function (o) {
        return (o.type || '临嘱') === typeFilter
      })
    }
    list.sort(function (a, b) {
      var ta = String(a.orderTime || '')
      var tb = String(b.orderTime || '')
      if (ta === tb) return 0
      return ta < tb ? 1 : -1
    })
    return list
  }

  function getOrderExecutions(patientId, orderId) {
    var o = getOrderById(patientId, orderId)
    return (o && o.executions) || []
  }

  function cloneOrderAs(patientId, orderId, patch) {
    var src = getOrderById(patientId, orderId)
    if (!src) return null
    var copy = JSON.parse(JSON.stringify(src))
    copy.id = nextOrderId()
    copy.signed = false
    copy.isNew = true
    copy.orderTime =
      (function () {
        var d = new Date()
        function p(n) {
          return n < 10 ? '0' + n : '' + n
        }
        return (
          d.getFullYear() +
          '-' +
          p(d.getMonth() + 1) +
          '-' +
          p(d.getDate()) +
          ' ' +
          p(d.getHours()) +
          ':' +
          p(d.getMinutes()) +
          ':' +
          p(d.getSeconds())
        )
      })()
    copy.status = '暂存'
    copy.stopAt = '-'
    copy.executions = []
    if (patch) {
      Object.keys(patch).forEach(function (k) {
        copy[k] = patch[k]
      })
    }
    return addOrder(patientId, copy)
  }

  function addOrder(patientId, order) {
    if (!ordersByPatient[patientId]) ordersByPatient[patientId] = []
    ordersByPatient[patientId].unshift(order)
    return order
  }

  function updateOrder(patientId, orderId, patch) {
    var list = ordersByPatient[patientId] || []
    var o = list.find(function (x) {
      return x.id === orderId
    })
    if (!o) return null
    Object.keys(patch).forEach(function (k) {
      if (k === 'id') return
      o[k] = patch[k]
    })
    return o
  }

  function getOrderById(patientId, orderId) {
    var list = ordersByPatient[patientId] || []
    return (
      list.find(function (x) {
        return x.id === orderId
      }) || null
    )
  }

  function nextOrderId() {
    return 'ord-' + Date.now().toString(36)
  }

  function nextSettingId() {
    return 'ns-' + Date.now().toString(36)
  }

  function round2(n) {
    return Math.round(Number(n) * 100) / 100
  }

  function idealBodyWeight(heightCm, age) {
    var h = Number(heightCm) || 160
    var a = Number(age) || 40
    var targetBmi = a > 65 ? 27 : 25
    return round2(targetBmi * Math.pow(h / 100, 2))
  }

  function correctedBodyWeight(actualKg, heightCm, age) {
    var actual = Number(actualKg) || 50
    var ibw = idealBodyWeight(heightCm, age)
    return round2((actual - ibw) * 0.25 + ibw)
  }

  /** Harris-Benedict 经典版 */
  function harrisBenedictBee(sex, weight, height, age) {
    var w = Number(weight) || 50
    var h = Number(height) || 160
    var a = Number(age) || 40
    if (sex === '女') return round2(665.1 + 9.56 * w + 1.85 * h - 4.68 * a)
    return round2(66.47 + 13.75 * w + 5.0 * h - 6.76 * a)
  }

  /** Schofield：按年龄分段，再乘损伤因子 IF */
  function schofieldBee(sex, weight, age, injuryFactor) {
    var w = Number(weight) || 50
    var a = Number(age) || 40
    var ifx = Number(injuryFactor) || 1.2
    var base = 0
    if (sex === '女') {
      if (a < 30) base = 15.0 * w + 690
      else if (a <= 60) base = 11.4 * w + 870
      else base = 11.7 * w + 585
    } else {
      if (a < 30) base = 14.8 * w + 485
      else if (a <= 60) base = 8.1 * w + 842
      else base = 9.0 * w + 656
    }
    return round2(base * ifx)
  }

  function injuryFactorByTbsa(tbsa) {
    var t = Number(tbsa) || 0
    if (t < 10) return 1.2
    if (t <= 20) return 1.3
    if (t <= 30) return 1.5
    if (t <= 50) return 1.8
    return 2.0
  }

  function macrosFromEnergy(energy, weightKg, ratioOpts) {
    var w = Number(weightKg) || 50
    var e = Number(energy) || 0
    var ro = ratioOpts || {}
    var proteinRatio = (Number(ro.proteinRatio) || 15) / 100
    var fatRatio = (Number(ro.fatRatio) || 25) / 100
    var carbRatio = (Number(ro.carbRatio) || 55) / 100
    var protein = round2((e * proteinRatio) / 4)
    var fat = round2((e * fatRatio) / 9)
    var carb = round2((e * carbRatio) / 4)
    return {
      energy: round2(e),
      energyKj: round2(e * 4.184),
      energyPerKg: round2(e / w),
      protein: protein,
      fat: fat,
      carb: carb,
      proteinPerKg: round2(protein / w),
      fatPerKg: round2(fat / w),
      carbPerKg: round2(carb / w),
      proteinRatio: round2(proteinRatio * 100),
      fatRatio: round2(fatRatio * 100),
      carbRatio: round2(carbRatio * 100),
      weightUsed: w,
    }
  }

  /** DRIs / 各公式共用的微量营养素默认值（可手改） */
  function defaultMicros(sex, age) {
    var female = sex === '女'
    var a = Number(age) || 40
    return {
      na: 1500,
      k: 2000,
      ca: female ? (a >= 50 ? 1000 : 800) : 800,
      mg: female ? 320 : 330,
      p: 720,
      cl: 2300,
      fe: female ? (a < 50 ? 18 : 12) : 12,
      zn: female ? 7.5 : 12.5,
      cu: 0.8,
      mn: 4,
      i: 120,
      se: 60,
      mo: 25,
      f: 1.5,
      cr: 30,
      va: female ? 700 : 800,
      vd: 10,
      ve: 14,
      vk: 80,
      vb1: 1.2,
      vb2: 1.2,
      vb6: female ? 1.4 : 1.4,
      vb12: 2.4,
      vc: 100,
      niacin: female ? 12 : 15,
      pantothenic: 5,
      folate: 400,
      biotin: 40,
      choline: female ? 380 : 450,
      fiber: female ? 25 : 30,
      fiberSoluble: '',
      fiberInsoluble: '',
    }
  }

  /**
   * 按疾病给出营养素设定范围建议（原型简化库）
   * 维度：每 kg、每天、三大营养素热量比
   */
  function getDiseaseNutrientRanges(diseaseText) {
    var text = String(diseaseText || '')
    var tags = []
    var ranges = {
      diseaseLabel: '普通成人',
      energyPerKg: { min: 25, max: 30, unit: 'kcal/(kg·d)' },
      proteinPerKg: { min: 0.8, max: 1.2, unit: 'g/(kg·d)' },
      fatPerKg: { min: 0.8, max: 1.2, unit: 'g/(kg·d)' },
      carbPerKg: { min: 3, max: 5, unit: 'g/(kg·d)' },
      proteinRatio: { min: 10, max: 15, unit: '%' },
      fatRatio: { min: 20, max: 30, unit: '%' },
      carbRatio: { min: 50, max: 65, unit: '%' },
      energy: null,
      protein: null,
      na: { min: 1200, max: 2000, unit: 'mg/d' },
      k: { min: 1600, max: 2500, unit: 'mg/d' },
      ca: { min: 700, max: 1200, unit: 'mg/d' },
    }

    function hit(kw) {
      return text.indexOf(kw) >= 0
    }

    if (hit('烧伤')) {
      tags.push('烧伤')
      ranges.diseaseLabel = '烧伤'
      ranges.energyPerKg = { min: 30, max: 40, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.5, max: 2.0, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 20, max: 25, unit: '%' }
      ranges.carbRatio = { min: 40, max: 55, unit: '%' }
    } else if (hit('肾') || hit('透析')) {
      tags.push(hit('透析') ? '透析' : '慢性肾脏病')
      ranges.diseaseLabel = hit('透析') ? '透析' : '慢性肾脏病'
      ranges.energyPerKg = { min: 30, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = hit('透析')
        ? { min: 1.0, max: 1.2, unit: 'g/(kg·d)' }
        : { min: 0.6, max: 0.8, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 8, max: 12, unit: '%' }
      ranges.na = { min: 1000, max: 1500, unit: 'mg/d' }
      ranges.k = { min: 1500, max: 2000, unit: 'mg/d' }
      ranges.ca = { min: 800, max: 1200, unit: 'mg/d' }
    } else if (hit('糖尿病')) {
      tags.push('糖尿病')
      ranges.diseaseLabel = '糖尿病'
      ranges.energyPerKg = { min: 25, max: 30, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 0.8, max: 1.2, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
      ranges.fatRatio = { min: 20, max: 30, unit: '%' }
      ranges.carbRatio = { min: 45, max: 60, unit: '%' }
      ranges.carbPerKg = { min: 2.5, max: 4.5, unit: 'g/(kg·d)' }
    } else if (hit('术后') || hit('手术')) {
      tags.push('术后')
      ranges.diseaseLabel = '术后'
      ranges.energyPerKg = { min: 28, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 1.5, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
    } else if (hit('脓毒') || hit('危重') || hit('呼吸衰竭')) {
      tags.push('危重')
      ranges.diseaseLabel = '危重/脓毒症'
      ranges.energyPerKg = { min: 20, max: 25, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 2.0, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 20, max: 25, unit: '%' }
    } else if (hit('恶病质') || hit('肿瘤') || hit('恶性')) {
      tags.push('肿瘤/恶病质')
      ranges.diseaseLabel = '肿瘤/恶病质'
      ranges.energyPerKg = { min: 30, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 1.5, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
    } else if (hit('营养不良') || hit('肌少')) {
      tags.push(hit('肌少') ? '肌少症' : '营养不良')
      ranges.diseaseLabel = hit('肌少') ? '肌少症' : '营养不良'
      ranges.energyPerKg = { min: 30, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 1.5, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
    }

    ranges.tags = tags
    return ranges
  }

  /** 判断当前值相对建议范围：ok | low | high | none */
  function checkNutrientRange(value, range) {
    if (!range || range.min == null || range.max == null) return 'none'
    var v = Number(value)
    if (isNaN(v)) return 'none'
    if (v < range.min) return 'low'
    if (v > range.max) return 'high'
    return 'ok'
  }

  function formatRangeText(range) {
    if (!range || range.min == null || range.max == null) return ''
    return range.min + '–' + range.max + (range.unit ? ' ' + range.unit : '')
  }

  /**
   * DRIs 查表（原型简化库）：按性别/年龄/生理状态匹配
   * 设计为参考值展示，非计算器
   */
  function lookupDris(sex, age, physio) {
    var a = Number(age) || 40
    var female = sex === '女'
    var pregnant = physio === '孕期'
    var lactating = physio === '哺乳'
    var energy =
      female
        ? a < 50
          ? 1800
          : 1700
        : a < 50
          ? 2250
          : 2100
    if (pregnant) energy += 300
    if (lactating) energy += 500
    var protein = female ? (a < 50 ? 55 : 50) : a < 50 ? 65 : 60
    if (pregnant) protein += 15
    if (lactating) protein += 20
    var micros = defaultMicros(sex, age)
    if (pregnant || lactating) {
      micros.fe = 20
      micros.folate = 600
      micros.ca = 1000
      micros.fiber = 28
    }
    return {
      matchedLabel:
        (female ? '女性' : '男性') +
        ' · ' +
        (a < 18 ? '青少年' : a < 50 ? '18–49岁' : a < 65 ? '50–64岁' : '≥65岁') +
        (pregnant ? ' · 孕期' : lactating ? ' · 哺乳' : ' · 普通'),
      energy: energy,
      ear: {
        energy: Math.round(energy * 0.8),
        protein: Math.round(protein * 0.8),
        calcium: female ? 800 : 750,
        iron: female ? 12 : 9,
      },
      rda: {
        energy: energy,
        protein: protein,
        calcium: micros.ca,
        iron: micros.fe,
        vitaminC: micros.vc,
        vitaminD: micros.vd,
      },
      ai: {
        sodium: micros.na,
        potassium: micros.k,
        fiber: micros.fiber,
      },
      ul: {
        sodium: 2000,
        calcium: 2000,
        vitaminA: 3000,
        vitaminD: 50,
      },
      amdr: {
        protein: '10%–15%',
        fat: '20%–30%',
        carb: '50%–65%',
      },
      micros: micros,
    }
  }

  function attachMicros(macros, sex, age, overrideMicros) {
    macros.micros = Object.assign({}, defaultMicros(sex, age), overrideMicros || {})
    return macros
  }

  /** 手动改某一宏量维度后，联动其余字段 */
  function syncMacroDraft(draft, changedKey, weightKg) {
    var d = Object.assign({}, draft || {})
    var w = Number(weightKg) || Number(d.weightUsed) || 50
    if (w <= 0) w = 50
    d.weightUsed = w

    function clampRatio(n) {
      var v = Number(n)
      if (isNaN(v) || v < 0) return 0
      return round2(v)
    }

    if (changedKey === 'energyPerKg') {
      d.energy = round2((Number(d.energyPerKg) || 0) * w)
      d.energyKj = round2(d.energy * 4.184)
    } else if (changedKey === 'energy') {
      d.energy = round2(Number(d.energy) || 0)
      d.energyPerKg = round2(d.energy / w)
      d.energyKj = round2(d.energy * 4.184)
    } else if (changedKey === 'energyKj') {
      d.energy = round2((Number(d.energyKj) || 0) / 4.184)
      d.energyPerKg = round2(d.energy / w)
      d.energyKj = round2(Number(d.energyKj) || 0)
    } else if (changedKey === 'proteinRatio' || changedKey === 'fatRatio' || changedKey === 'carbRatio') {
      d.proteinRatio = clampRatio(d.proteinRatio)
      d.fatRatio = clampRatio(d.fatRatio)
      d.carbRatio = clampRatio(d.carbRatio)
      if (changedKey !== 'carbRatio') {
        d.carbRatio = clampRatio(100 - d.proteinRatio - d.fatRatio)
      }
    } else if (changedKey === 'proteinPerKg') {
      d.protein = round2((Number(d.proteinPerKg) || 0) * w)
      if (d.energy > 0) d.proteinRatio = clampRatio((d.protein * 4 * 100) / d.energy)
    } else if (changedKey === 'protein') {
      d.protein = round2(Number(d.protein) || 0)
      d.proteinPerKg = round2(d.protein / w)
      if (d.energy > 0) d.proteinRatio = clampRatio((d.protein * 4 * 100) / d.energy)
    } else if (changedKey === 'fatPerKg') {
      d.fat = round2((Number(d.fatPerKg) || 0) * w)
      if (d.energy > 0) d.fatRatio = clampRatio((d.fat * 9 * 100) / d.energy)
    } else if (changedKey === 'fat') {
      d.fat = round2(Number(d.fat) || 0)
      d.fatPerKg = round2(d.fat / w)
      if (d.energy > 0) d.fatRatio = clampRatio((d.fat * 9 * 100) / d.energy)
    } else if (changedKey === 'carbPerKg') {
      d.carb = round2((Number(d.carbPerKg) || 0) * w)
      if (d.energy > 0) d.carbRatio = clampRatio((d.carb * 4 * 100) / d.energy)
    } else if (changedKey === 'carb') {
      d.carb = round2(Number(d.carb) || 0)
      d.carbPerKg = round2(d.carb / w)
      if (d.energy > 0) d.carbRatio = clampRatio((d.carb * 4 * 100) / d.energy)
    }

    // 热量或占比变化后，按占比重算克数；克数变化后已重算占比
    var ratioDriven =
      changedKey === 'energy' ||
      changedKey === 'energyPerKg' ||
      changedKey === 'energyKj' ||
      changedKey === 'proteinRatio' ||
      changedKey === 'fatRatio' ||
      changedKey === 'carbRatio'
    if (ratioDriven) {
      d.protein = round2((d.energy * d.proteinRatio) / 100 / 4)
      d.fat = round2((d.energy * d.fatRatio) / 100 / 9)
      d.carb = round2((d.energy * d.carbRatio) / 100 / 4)
      d.proteinPerKg = round2(d.protein / w)
      d.fatPerKg = round2(d.fat / w)
      d.carbPerKg = round2(d.carb / w)
      d.energyKj = round2(d.energy * 4.184)
      d.energyPerKg = round2(d.energy / w)
    }

    return d
  }

  function draftFromCalcResult(r, sex, age) {
    var micros = (r && r.micros) || defaultMicros(sex, age)
    return Object.assign(
      {
        energy: r.energy,
        energyKj: r.energyKj,
        energyPerKg: r.energyPerKg,
        protein: r.protein,
        fat: r.fat,
        carb: r.carb,
        proteinPerKg: r.proteinPerKg,
        fatPerKg: r.fatPerKg,
        carbPerKg: r.carbPerKg,
        proteinRatio: r.proteinRatio,
        fatRatio: r.fatRatio,
        carbRatio: r.carbRatio,
        weightUsed: r.weightUsed || 50,
      },
      micros,
    )
  }

  /** 拇指法则：25–30 kcal/kg */
  function calcThumbRule(opts) {
    var o = opts || {}
    var height = Number(o.height) || 160
    var age = Number(o.age) || 40
    var actual = Number(o.weight) || 50
    var kcalPerKg = Number(o.kcalPerKg) || 28
    if (kcalPerKg < 25) kcalPerKg = 25
    if (kcalPerKg > 30) kcalPerKg = 30
    var ibw = idealBodyWeight(height, age)
    var corrected = correctedBodyWeight(actual, height, age)
    var mode = o.weightMode || 'actual'
    var used =
      mode === 'ideal'
        ? ibw
        : mode === 'corrected'
          ? corrected
          : mode === 'dry'
            ? Number(o.dryWeight) || corrected
            : actual
    var energy = round2(used * kcalPerKg)
    var macros = macrosFromEnergy(energy, used)
    macros.bee = 0
    macros.formula = '拇指法则'
    macros.weightUsed = used
    macros.weightMode = mode
    macros.ibw = ibw
    macros.correctedWeight = corrected
    macros.kcalPerKg = kcalPerKg
    macros.note = '适用于成人一般住院患者；危重/烧伤急性期不建议使用'
    return attachMicros(macros, o.sex || '男', o.age)
  }

  /** 烧伤公式 */
  function calcBurnEnergy(opts) {
    var o = opts || {}
    var method = o.burnMethod || 'Toronto'
    var sex = o.sex || '男'
    var weight = Number(o.weight) || 50
    var height = Number(o.height) || 160
    var age = Number(o.age) || 40
    var tbsa = Number(o.tbsa) || 20
    var pbd = Number(o.pbd) || 3
    var priorKcal = Number(o.priorKcal) || 1500
    var tempC = Number(o.tempC) || 37.5
    var bee = harrisBenedictBee(sex, weight, height, age)
    var energy = 0
    var warn = ''
    var note = ''

    if (method === 'Curreri') {
      warn = 'Curreri 易显著高估能量需求（可达约40%），仅建议无 Toronto 条件时参考'
      energy = age > 60 ? 20 * weight + 65 * tbsa : 25 * weight + 40 * tbsa
      note = age > 60 ? 'Curreri（>60岁）' : 'Curreri（16–59岁）'
    } else if (method === 'ratio') {
      var perKg = 28
      if (tbsa >= 20) perKg = 37.5
      else if (tbsa >= 10) perKg = 32.5
      else perKg = 27.5
      energy = perKg * weight
      note =
        tbsa >= 20
          ? '简化比率·高代谢（TBSA>20%）：35–40 kcal/kg'
          : tbsa >= 10
            ? '简化比率·中度高代谢（TBSA 10–19%）：30–35 kcal/kg'
            : '简化比率·非高代谢：25–30 kcal/kg'
    } else {
      // Toronto
      energy =
        -4343 +
        10.5 * tbsa +
        0.23 * priorKcal +
        0.84 * bee +
        114 * tempC -
        4.5 * pbd
      note = 'Toronto（急性期首选，纳入伤后天数与体温）'
      if (energy < 800) energy = 800
    }

    var macros = macrosFromEnergy(energy, weight)
    macros.bee = bee
    macros.formula = '烧伤公式'
    macros.burnMethod = method
    macros.tbsa = tbsa
    macros.pbd = pbd
    macros.warn = warn
    macros.note = note
    macros.recommendMethod = pbd <= 14 ? 'Toronto' : 'ratio'
    return attachMicros(macros, sex, age)
  }

  /** 体力活动 → PAL */
  var ACTIVITY_PAL = {
    卧床: 1.2,
    静坐少动: 1.3,
    轻体力活动: 1.5,
    中体力活动: 1.7,
    重体力活动: 2.0,
  }

  /**
   * 疾病 → 默认应激系数（BEE 伤害/应激因子）
   * 选项文案对齐参考产品疾病下拉；系数取临床常用中位/点值，ref 供「参考范围」展示
   */
  var DISEASE_STRESS = {
    '术后（没有并发症）、正常人群': { value: 1.0, ref: '1.0' },
    一般结核病患者: { value: 1.2, ref: '1.2' },
    结核病伴糖尿病患者: { value: 1.3, ref: '1.3' },
    老年结核病: { value: 1.2, ref: '1.2' },
    长骨骨折: { value: 1.35, ref: '1.35' },
    '恶性肿瘤或COPD': { value: 1.3, ref: '1.2–1.3' },
    腹膜炎或脓毒症: { value: 1.3, ref: '1.2–1.3' },
    严重的感染或多处创伤: { value: 1.5, ref: '1.3–1.55' },
  }

  function palByActivity(label) {
    return ACTIVITY_PAL[label] || 1.5
  }

  function diseaseStressItem(label) {
    return DISEASE_STRESS[label] || null
  }

  function stressByDisease(label) {
    var item = diseaseStressItem(label)
    if (!item) return 1.0
    return item.value != null ? item.value : Number(item) || 1.0
  }

  function stressRefByDisease(label) {
    var item = diseaseStressItem(label)
    if (!item) return '1.0'
    return item.ref != null ? String(item.ref) : String(item.value != null ? item.value : item)
  }

  /** BEE：Harris-Benedict × PAL × 应激（或 Schofield×IF） */
  function calcBeeSetting(opts) {
    var o = opts || {}
    var sex = o.sex || '男'
    var weight = Number(o.weight) || 50
    var height = Number(o.height) || 160
    var age = Number(o.age) || 40
    var method = o.beeMethod || 'HB'
    var activity = Number(o.activityFactor)
    if (isNaN(activity) || activity <= 0) activity = 1.5
    if (activity < 1.0) activity = 1.0
    if (activity > 2.2) activity = 2.2
    var stress = Number(o.stressFactor)
    if (isNaN(stress) || stress <= 0) stress = 1
    var tbsa = Number(o.tbsa) || 0
    var ifx = method === 'Schofield' ? injuryFactorByTbsa(tbsa) : 1
    var bee =
      method === 'Schofield'
        ? schofieldBee(sex, weight, age, ifx)
        : harrisBenedictBee(sex, weight, height, age)
    var energy =
      method === 'Schofield' ? bee : round2(bee * activity * stress)
    var macros = macrosFromEnergy(energy, weight)
    macros.bee = bee
    macros.formula = 'BEE'
    macros.beeMethod = method
    macros.activityFactor = activity
    macros.stressFactor = stress
    macros.injuryFactor = ifx
    macros.bmi = height > 0 ? round2(weight / Math.pow(height / 100, 2)) : 0
    macros.ibw = idealBodyWeight(height, age)
    macros.note =
      method === 'Schofield'
        ? 'Schofield × IF（损伤因子按 TBSA）'
        : 'Harris-Benedict × PAL × 应激系数'
    return attachMicros(macros, sex, age)
  }

  /** DRIs：返回参考展示结构 + 用 RDA 能量估算三大营养素区间中值 */
  function calcDrisSetting(opts) {
    var o = opts || {}
    var sex = o.sex || '男'
    var age = Number(o.age) || 40
    var physio = o.physio || '普通'
    var weight = Number(o.weight) || 50
    var table = lookupDris(sex, age, physio)
    var macros = macrosFromEnergy(table.rda.energy, weight, {
      proteinRatio: 15,
      fatRatio: 25,
      carbRatio: 55,
    })
    macros.bee = 0
    macros.formula = 'DRIs'
    macros.dris = table
    macros.note = '按患者标签自动匹配的膳食参考摄入量（查表展示，非公式计算）'
    return attachMicros(macros, sex, age, table.micros)
  }

  /** 统一入口 */
  function calcNutritionSetting(formula, opts) {
    if (formula === 'DRIs') return calcDrisSetting(opts)
    if (formula === '拇指法则') return calcThumbRule(opts)
    if (formula === '烧伤公式') return calcBurnEnergy(opts)
    return calcBeeSetting(opts)
  }

  /** 兼容旧调用 */
  function calcBeeDemo(patient, pal, stress) {
    return calcBeeSetting({
      sex: patient.sex,
      weight: patient.weight,
      height: patient.height,
      age: patient.age,
      beeMethod: 'HB',
      activityFactor: pal,
      stressFactor: stress,
    })
  }

  var NUTRIENT_KEYS = [
    'energy',
    'protein',
    'fat',
    'carb',
    'n',
    'na',
    'k',
    'ca',
    'mg',
    'p',
    'cl',
    'fe',
    'zn',
    'cu',
    'mn',
    'i',
    'se',
    'mo',
    'f',
    'cr',
    'va',
    'vd',
    've',
    'vk',
    'vb1',
    'vb2',
    'vb6',
    'vb12',
    'vc',
    'niacin',
    'pantothenic',
    'folate',
    'biotin',
    'choline',
    'fiber',
    'fiberSoluble',
    'fiberInsoluble',
  ]

  function emptyNutrients() {
    var sum = {}
    NUTRIENT_KEYS.forEach(function (k) {
      sum[k] = 0
    })
    return sum
  }

  function mergeNutrients(a, b) {
    var out = emptyNutrients()
    NUTRIENT_KEYS.forEach(function (k) {
      out[k] = Math.round(((Number(a && a[k]) || 0) + (Number(b && b[k]) || 0)) * 100) / 100
    })
    return out
  }

  function scaleNutrients(src, ratio) {
    var out = emptyNutrients()
    var r = Number(ratio)
    if (!(r > 0)) return out
    NUTRIENT_KEYS.forEach(function (k) {
      var v = Number(src && src[k])
      if (!isFinite(v)) return
      out[k] = Math.round(v * r * 100) / 100
    })
    return out
  }

  function freqTimes(freq) {
    var s = String(freq || '')
    if (s.indexOf('三') >= 0) return 3
    if (s.indexOf('两') >= 0 || s.indexOf('二') >= 0) return 2
    return 1
  }

  /**
   * 配制医嘱：按开单数量 / 用量 / 频次推算可用天数与能量密度
   * nutrients 按整包装含量计；剂量按 packContent 折算单次能量。
   */
  function calcCompoundMeta(product, line) {
    var p = product || {}
    var l = line || {}
    var pack = Number(p.packContent)
    if (!(pack > 0)) pack = Number(p.dose) || 1
    var dose = Number(l.dose)
    if (!(dose > 0)) dose = Number(p.dose) || pack
    var liquid = Number(l.liquid)
    if (!(liquid > 0)) liquid = Number(p.liquid) || 0
    var times = freqTimes(l.freq || p.freq)
    var qty = Number(l.qty)
    if (!(qty > 0)) qty = 1
    var availableDays =
      times > 0 && dose > 0 ? Math.floor((qty * pack) / (dose * times)) : 0
    var energyPerPack = Number(p.nutrients && p.nutrients.energy) || 0
    var energyPerDose = pack > 0 ? (energyPerPack * dose) / pack : 0
    var density =
      liquid > 0 ? Math.round((energyPerDose / liquid) * 100) / 100 : Number(p.density) || 0
    return {
      availableDays: availableDays > 0 ? availableDays : 0,
      density: density,
      energyPerDose: Math.round(energyPerDose * 100) / 100,
    }
  }

  function sumNutrients(lines) {
    var sum = emptyNutrients()
    ;(lines || []).forEach(function (line) {
      var p = line.dishId
        ? getDietDishById(line.dishId)
        : getProductById(line.productId)
      if (!p || !p.nutrients) return
      var times = Number(line.timesPerDay)
      if (!(times > 0)) {
        times = line.dishId ? 1 : freqTimes(line.freq)
      }
      var qty = Number(line.qty)
      if (!(qty > 0)) qty = 1
      NUTRIENT_KEYS.forEach(function (k) {
        sum[k] += (Number(p.nutrients[k]) || 0) * times * qty
      })
    })
    NUTRIENT_KEYS.forEach(function (k) {
      sum[k] = Math.round(sum[k] * 100) / 100
    })
    return sum
  }

  /** 医嘱 → 日摄入营养素（支持 lines / productId / nutrientSnapshot） */
  function nutrientsFromOrder(order) {
    if (!order) return emptyNutrients()
    if (order.nutrientSnapshot) {
      return mergeNutrients(emptyNutrients(), order.nutrientSnapshot)
    }
    if (order.lines && order.lines.length) {
      return sumNutrients(
        order.lines.map(function (l) {
          return {
            productId: l.productId,
            dishId: l.dishId,
            qty: l.qty,
            freq: l.freq,
            timesPerDay: l.dishId ? 1 : freqTimes(l.freq),
          }
        }),
      )
    }
    if (order.productId) {
      return sumNutrients([
        {
          productId: order.productId,
          qty: 1,
          timesPerDay: freqTimes(order.usage),
        },
      ])
    }
    return emptyNutrients()
  }

  function orderChannel(category) {
    var c = String(category || '')
    if (c === '肠外') return 'parenteral'
    if (c === '膳食') return 'diet'
    if (c === '服务项目') return 'other'
    return 'enteral'
  }

  /**
   * 汇总患者有效医嘱营养素（按通道拆分）
   * @returns {{ enteral, parenteral, diet, total, has: {enteral,parenteral,diet} }}
   */
  function aggregateOrderNutrients(patientId, opts) {
    opts = opts || {}
    var list = getOrders(patientId, 'all')
    var enteral = emptyNutrients()
    var parenteral = emptyNutrients()
    var diet = emptyNutrients()
    var has = { enteral: false, parenteral: false, diet: false }
    list.forEach(function (o) {
      if (o.status === '已作废') return
      if (opts.excludeOrderId && o.id === opts.excludeOrderId) return
      if (opts.onlyToday && !(o.isNew || (o.orderTime || '').indexOf('2026-11') === 0)) return
      var ch = orderChannel(o.category)
      if (ch === 'other') return
      var n = nutrientsFromOrder(o)
      var meaningful = NUTRIENT_KEYS.some(function (k) {
        return Number(n[k]) > 0
      })
      if (!meaningful) return
      if (ch === 'enteral') {
        enteral = mergeNutrients(enteral, n)
        has.enteral = true
      } else if (ch === 'parenteral') {
        parenteral = mergeNutrients(parenteral, n)
        has.parenteral = true
      } else if (ch === 'diet') {
        diet = mergeNutrients(diet, n)
        has.diet = true
      }
    })
    return {
      enteral: enteral,
      parenteral: parenteral,
      diet: diet,
      total: mergeNutrients(mergeNutrients(enteral, parenteral), diet),
      has: has,
    }
  }

  /** 餐次供能：从医嘱 lines.meals / mealEnergy 汇总 */
  function aggregateMealEnergy(patientId, channelFilter, opts) {
    opts = opts || {}
    var meals = {}
    ;['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '随医嘱'].forEach(function (m) {
      meals[m] = 0
    })
    getOrders(patientId, 'all').forEach(function (o) {
      if (o.status === '已作废') return
      if (opts.excludeOrderId && o.id === opts.excludeOrderId) return
      var ch = orderChannel(o.category)
      if (channelFilter && channelFilter !== 'all' && ch !== channelFilter) return
      if (o.mealEnergy) {
        Object.keys(o.mealEnergy).forEach(function (m) {
          meals[m] = (meals[m] || 0) + (Number(o.mealEnergy[m]) || 0)
        })
        return
      }
      if (!o.lines || !o.lines.length) return
      o.lines.forEach(function (l) {
        var p = getProductById(l.productId)
        if (!p || !p.nutrients) return
        var times = freqTimes(l.freq)
        var qty = Number(l.qty) || 1
        var e = (Number(p.nutrients.energy) || 0) * times * qty
        var ms = l.meals && l.meals.length ? l.meals : ['随医嘱']
        var each = e / ms.length
        ms.forEach(function (m) {
          meals[m] = (meals[m] || 0) + each
        })
      })
    })
    Object.keys(meals).forEach(function (m) {
      meals[m] = Math.round(meals[m] * 100) / 100
    })
    return meals
  }

  global.TherapyMock = {
    getProducts: getProducts,
    getProductById: getProductById,
    searchProducts: searchProducts,
    searchInventory: searchInventory,
    getDietDishes: getDietDishes,
    getDietDishById: getDietDishById,
    searchDietDishes: searchDietDishes,
    getDietFilterOptions: getDietFilterOptions,
    dietDishRiskTips: dietDishRiskTips,
    DIET_FILTER_FIELDS: DIET_FILTER_FIELDS,
    getRecommendations: getRecommendations,
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    getTemplateCategories: getTemplateCategories,
    hasTemplateName: hasTemplateName,
    addTemplate: addTemplate,
    getSettings: getSettings,
    getActiveSetting: getActiveSetting,
    addSetting: addSetting,
    stopSetting: stopSetting,
    voidSetting: voidSetting,
    getOrders: getOrders,
    getOrderById: getOrderById,
    getOrderExecutions: getOrderExecutions,
    cloneOrderAs: cloneOrderAs,
    orderGroup: orderGroup,
    matchOrderCategoryKey: matchOrderCategoryKey,
    matchProductCategory: matchProductCategory,
    addOrder: addOrder,
    updateOrder: updateOrder,
    nextOrderId: nextOrderId,
    nextSettingId: nextSettingId,
    calcBeeDemo: calcBeeDemo,
    calcEnergyRatios: calcEnergyRatios,
    calcCompoundMeta: calcCompoundMeta,
    calcNutritionSetting: calcNutritionSetting,
    idealBodyWeight: idealBodyWeight,
    correctedBodyWeight: correctedBodyWeight,
    injuryFactorByTbsa: injuryFactorByTbsa,
    lookupDris: lookupDris,
    defaultMicros: defaultMicros,
    getDiseaseNutrientRanges: getDiseaseNutrientRanges,
    checkNutrientRange: checkNutrientRange,
    formatRangeText: formatRangeText,
    syncMacroDraft: syncMacroDraft,
    draftFromCalcResult: draftFromCalcResult,
    palByActivity: palByActivity,
    stressByDisease: stressByDisease,
    stressRefByDisease: stressRefByDisease,
    ACTIVITY_PAL: ACTIVITY_PAL,
    DISEASE_STRESS: DISEASE_STRESS,
    sumNutrients: sumNutrients,
    emptyNutrients: emptyNutrients,
    mergeNutrients: mergeNutrients,
    scaleNutrients: scaleNutrients,
    nutrientsFromOrder: nutrientsFromOrder,
    orderChannel: orderChannel,
    aggregateOrderNutrients: aggregateOrderNutrients,
    aggregateMealEnergy: aggregateMealEnergy,
    freqTimes: freqTimes,
    NUTRIENT_KEYS: NUTRIENT_KEYS,
    clone: clone,
  }
})(window)
