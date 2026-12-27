-- 膳食商品筛选元数据 + 1216 mock-therapy 菜品库（高级搜索演示）
-- 执行：mysql -u root -p nutritional_system < sql/clinic_030_diet_product_meta.sql
USE nutritional_system;

ALTER TABLE clinic_product
  ADD COLUMN diet_meta_json JSON NULL COMMENT '膳食高级筛选：dishCategory/mealTags/nutritionTraits 等' AFTER ingredients_text;

-- 已有套餐类（治疗膳食）
UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '治疗膳食',
  'dishType', '半流',
  'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
  'nutritionTraits', JSON_ARRAY('低盐', '少渣'),
  'dietCrowd', JSON_ARRAY('成人', '普通人群', '高血压'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '治疗膳食',
  'cookMethod', '配餐'
) WHERE id = 'prod-d1';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '治疗膳食',
  'dishType', '半流',
  'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
  'nutritionTraits', JSON_ARRAY('少渣', '易消化'),
  'dietCrowd', JSON_ARRAY('成人', '术后', '普通人群'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '治疗膳食',
  'cookMethod', '配餐'
) WHERE id = 'prod-d2';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '治疗膳食',
  'dishType', '普食',
  'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
  'nutritionTraits', JSON_ARRAY('糖尿病', '低GI'),
  'dietCrowd', JSON_ARRAY('成人', '糖尿病', '普通人群'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '治疗膳食',
  'cookMethod', '配餐'
) WHERE id = 'prod-d3';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '治疗膳食',
  'dishType', '软食',
  'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
  'nutritionTraits', JSON_ARRAY('高蛋白'),
  'dietCrowd', JSON_ARRAY('成人', '术后', '肿瘤'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '治疗膳食',
  'cookMethod', '配餐'
) WHERE id = 'prod-d4';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '治疗膳食',
  'dishType', '流食',
  'mealTags', JSON_ARRAY('早餐', '早点', '午餐', '午点', '晚餐', '晚点'),
  'nutritionTraits', JSON_ARRAY('易消化'),
  'dietCrowd', JSON_ARRAY('成人', '术后'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '治疗膳食',
  'cookMethod', '配餐'
) WHERE id = 'prod-d5';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '粥类',
  'dishType', '粥类',
  'mealTags', JSON_ARRAY('早餐', '晚点'),
  'nutritionTraits', JSON_ARRAY('软食', '易消化'),
  'dietCrowd', JSON_ARRAY('成人', '老年', '糖尿病'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '半流质',
  'cookMethod', '煮'
) WHERE id = 'prod-d6';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '乳制品',
  'dishType', '乳品',
  'mealTags', JSON_ARRAY('早餐', '早点', '午点', '加餐'),
  'nutritionTraits', JSON_ARRAY('低脂', '高蛋白'),
  'dietCrowd', JSON_ARRAY('成人', '糖尿病', '普通人群'),
  'taste', '酸甜',
  'cuisine', '-',
  'dietType', '普食',
  'cookMethod', '-'
) WHERE id = 'prod-f1';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '水果',
  'dishType', '水果',
  'mealTags', JSON_ARRAY('加餐', '早点', '午点'),
  'nutritionTraits', JSON_ARRAY('高纤维'),
  'dietCrowd', JSON_ARRAY('普通人群', '糖尿病', '老年'),
  'taste', '清甜',
  'cuisine', '-',
  'dietType', '普食',
  'cookMethod', '生食'
) WHERE id = 'prod-f2';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '主食',
  'dishType', '主食',
  'mealTags', JSON_ARRAY('早餐', '加餐'),
  'nutritionTraits', JSON_ARRAY('高纤维', '高脂'),
  'dietCrowd', JSON_ARRAY('成人', '糖尿病'),
  'taste', '清淡',
  'cuisine', '家常',
  'dietType', '普食',
  'cookMethod', '烤'
) WHERE id = 'prod-f3';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '蛋类',
  'dishType', '蛋类',
  'mealTags', JSON_ARRAY('早餐', '加餐'),
  'nutritionTraits', JSON_ARRAY('高蛋白'),
  'dietCrowd', JSON_ARRAY('普通人群', '术后'),
  'taste', '鲜香',
  'cuisine', '家常',
  'dietType', '普食',
  'cookMethod', '煮'
) WHERE id = 'prod-f4';

UPDATE clinic_product SET diet_meta_json = JSON_OBJECT(
  'dishCategory', '乳制品',
  'dishType', '乳品',
  'mealTags', JSON_ARRAY('早餐', '加餐', '早点'),
  'nutritionTraits', JSON_ARRAY('低脂', '高钙'),
  'dietCrowd', JSON_ARRAY('普通人群', '老年', '孕产妇'),
  'taste', '清淡',
  'cuisine', '-',
  'dietType', '普食',
  'cookMethod', '-'
) WHERE id = 'prod-f5';

-- 1216 mock-therapy dietDishes（菜品/食品目录）
INSERT INTO clinic_product (
  id, name, category, unit, price, usage_text, dose, dose_unit, freq,
  energy_kcal, protein_g, fat_g, carb_g, enabled, sort_no,
  ingredients_text, risk_tags, diet_meta_json
) VALUES
('prod-dish-mantou', '馒头', '膳食', '份', 1.50, '口服', '1', '份', '一日三次',
  186, 6.2, 0.9, 38.5, 1, 41,
  '小麦粉80g、水40g', NULL,
  JSON_OBJECT(
    'dishCategory', '主食', 'dishType', '主食',
    'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('普食', '高碳水'),
    'dietCrowd', JSON_ARRAY('普通人群', '糖尿病'),
    'taste', '清淡', 'cuisine', '家常', 'dietType', '普食', 'cookMethod', '蒸')),

('prod-dish-cabbage', '水煮白菜', '膳食', '份', 3.00, '口服', '1', '份', '一日三次',
  28, 2.8, 0.6, 4.8, 1, 42,
  '小白菜150g、盐1g', NULL,
  JSON_OBJECT(
    'dishCategory', '素菜', 'dishType', '素菜',
    'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('低脂', '低盐', '高纤维'),
    'dietCrowd', JSON_ARRAY('普通人群', '糖尿病', '肾病', '高血压'),
    'taste', '清淡', 'cuisine', '家常', 'dietType', '软食', 'cookMethod', '煮')),

('prod-dish-mushroom-pork', '冬菇炒肉片', '膳食', '份', 12.00, '口服', '1', '份', '一日三次',
  185, 14.2, 11.5, 4.2, 1, 43,
  '猪肉（瘦）60g、香菇40g、植物油12g', NULL,
  JSON_OBJECT(
    'dishCategory', '荤菜', 'dishType', '荤菜',
    'mealTags', JSON_ARRAY('午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '高脂'),
    'dietCrowd', JSON_ARRAY('普通人群', '术后'),
    'taste', '鲜香', 'cuisine', '粤菜', 'dietType', '普食', 'cookMethod', '炒')),

('prod-dish-steamed-fish', '清蒸鲈鱼', '膳食', '份', 18.00, '口服', '1', '份', '一日三次',
  105, 18.6, 3.4, 0.0, 1, 44,
  '鲈鱼120g、葱10g、姜5g', NULL,
  JSON_OBJECT(
    'dishCategory', '荤菜', 'dishType', '水产',
    'mealTags', JSON_ARRAY('午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '低脂'),
    'dietCrowd', JSON_ARRAY('普通人群', '术后', '老年'),
    'taste', '鲜香', 'cuisine', '粤菜', 'dietType', '普食', 'cookMethod', '蒸')),

('prod-dish-tomato-egg', '西红柿炒蛋', '膳食', '份', 5.00, '口服', '1', '份', '一日三次',
  168, 8.4, 12.2, 6.5, 1, 45,
  '番茄120g、鸡蛋50g、植物油8g', NULL,
  JSON_OBJECT(
    'dishCategory', '荤素搭配', 'dishType', '荤菜',
    'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('普食', '高蛋白'),
    'dietCrowd', JSON_ARRAY('普通人群', '糖尿病', '孕产妇'),
    'taste', '酸甜', 'cuisine', '家常', 'dietType', '普食', 'cookMethod', '炒')),

('prod-dish-congee', '小米粥', '膳食', '份', 2.00, '口服', '1', '份', '早餐',
  146, 5.4, 2.8, 24.0, 1, 46,
  '小米40g', NULL,
  JSON_OBJECT(
    'dishCategory', '主食', 'dishType', '粥类',
    'mealTags', JSON_ARRAY('早餐', '晚点'),
    'nutritionTraits', JSON_ARRAY('软食', '易消化'),
    'dietCrowd', JSON_ARRAY('普通人群', '老年', '术后', '糖尿病'),
    'taste', '清淡', 'cuisine', '家常', 'dietType', '半流质', 'cookMethod', '煮')),

('prod-dish-tofu', '家常豆腐', '膳食', '份', 6.00, '口服', '1', '份', '一日三次',
  112, 10.8, 6.2, 4.1, 1, 47,
  '北豆腐120g、青椒30g', NULL,
  JSON_OBJECT(
    'dishCategory', '素菜', 'dishType', '素菜',
    'mealTags', JSON_ARRAY('午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '低脂'),
    'dietCrowd', JSON_ARRAY('普通人群', '糖尿病'),
    'taste', '鲜香', 'cuisine', '家常', 'dietType', '普食', 'cookMethod', '炒')),

('prod-dish-shrimp', '油焖大虾', '膳食', '份', 22.00, '口服', '1', '份', '一日三次',
  198, 18.6, 12.8, 2.4, 1, 48,
  '对虾100g、植物油10g', '海鲜,过敏原',
  JSON_OBJECT(
    'dishCategory', '荤菜', 'dishType', '水产',
    'mealTags', JSON_ARRAY('午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白'),
    'dietCrowd', JSON_ARRAY('普通人群', '术后'),
    'taste', '鲜香', 'cuisine', '鲁菜', 'dietType', '普食', 'cookMethod', '焖')),

('prod-dish-salt-duck', '盐水鸭', '膳食', '份', 16.00, '口服', '1', '份', '一日三次',
  240, 16.5, 19.2, 0.2, 1, 49,
  '鸭肉100g、盐4g', '高盐,高血压慎用,肾病慎用',
  JSON_OBJECT(
    'dishCategory', '荤菜', 'dishType', '荤菜',
    'mealTags', JSON_ARRAY('午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '高脂'),
    'dietCrowd', JSON_ARRAY('普通人群'),
    'taste', '咸鲜', 'cuisine', '淮扬菜', 'dietType', '普食', 'cookMethod', '卤')),

('prod-dish-apple', '苹果', '食品', '个', 3.00, '口服', '1', '个', '加餐',
  104, 0.4, 0.4, 27.2, 1, 51,
  '苹果200g', NULL,
  JSON_OBJECT(
    'dishCategory', '水果', 'dishType', '水果',
    'mealTags', JSON_ARRAY('早点', '午点', '晚点'),
    'nutritionTraits', JSON_ARRAY('高纤维', '低脂'),
    'dietCrowd', JSON_ARRAY('普通人群', '糖尿病', '老年'),
    'taste', '清甜', 'cuisine', '-', 'dietType', '普食', 'cookMethod', '生食')),

('prod-dish-yogurt', '原味酸奶', '食品', '杯', 4.50, '口服', '1', '杯', '加餐',
  108, 4.2, 3.9, 14.1, 1, 52,
  '酸奶150g', '乳糖',
  JSON_OBJECT(
    'dishCategory', '乳制品', 'dishType', '乳品',
    'mealTags', JSON_ARRAY('早餐', '早点', '午点'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '高钙'),
    'dietCrowd', JSON_ARRAY('普通人群', '老年', '孕产妇'),
    'taste', '酸甜', 'cuisine', '-', 'dietType', '普食', 'cookMethod', '-')),

('prod-dish-milk', '纯牛奶', '食品', '盒', 5.00, '口服', '1', '盒', '加餐',
  135, 7.5, 7.2, 10.0, 1, 53,
  '牛乳250g', NULL,
  JSON_OBJECT(
    'dishCategory', '乳制品', 'dishType', '乳品',
    'mealTags', JSON_ARRAY('早餐', '早点', '加餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '高钙'),
    'dietCrowd', JSON_ARRAY('普通人群', '老年', '孕产妇'),
    'taste', '清淡', 'cuisine', '-', 'dietType', '普食', 'cookMethod', '-')),

('prod-dish-egg-steam', '蒸蛋羹', '食品', '份', 3.50, '口服', '1', '份', '早餐',
  86, 7.2, 5.8, 1.2, 1, 54,
  '鸡蛋60g', NULL,
  JSON_OBJECT(
    'dishCategory', '蛋类', 'dishType', '蛋类',
    'mealTags', JSON_ARRAY('早餐', '午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白', '易消化'),
    'dietCrowd', JSON_ARRAY('普通人群', '术后', '老年'),
    'taste', '鲜香', 'cuisine', '家常', 'dietType', '软食', 'cookMethod', '蒸'))
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  price = VALUES(price),
  energy_kcal = VALUES(energy_kcal),
  protein_g = VALUES(protein_g),
  fat_g = VALUES(fat_g),
  carb_g = VALUES(carb_g),
  ingredients_text = VALUES(ingredients_text),
  risk_tags = VALUES(risk_tags),
  diet_meta_json = VALUES(diet_meta_json),
  enabled = 1,
  sort_no = VALUES(sort_no);