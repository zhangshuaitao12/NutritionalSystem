-- 补齐 1216 mock-therapy 最后一道菜品：牛腩炖土豆
USE nutritional_system;

INSERT INTO clinic_product (
  id, name, category, unit, price, usage_text, dose, dose_unit, freq,
  energy_kcal, protein_g, fat_g, carb_g, enabled, sort_no,
  ingredients_text, risk_tags, diet_meta_json
) VALUES
('prod-dish-beef-potato', '牛腩炖土豆', '膳食', '份', 12.00, '口服', '1', '份', '一日三次',
  268, 18.2, 12.4, 22.1, 1, 44,
  '牛肉80g、马铃薯100g、胡萝卜30g', '高盐',
  JSON_OBJECT(
    'dishCategory', '荤菜', 'dishType', '荤菜',
    'mealTags', JSON_ARRAY('午餐', '晚餐'),
    'nutritionTraits', JSON_ARRAY('高蛋白'),
    'dietCrowd', JSON_ARRAY('普通人群', '术后', '老年'),
    'taste', '咸鲜', 'cuisine', '家常', 'dietType', '普食', 'cookMethod', '炖'
  ))
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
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