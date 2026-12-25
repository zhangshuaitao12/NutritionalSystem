-- 膳食食材说明（对齐 1216 mock 膳食表「食材说明」列）
USE nutritional_system;

ALTER TABLE clinic_product
  ADD COLUMN ingredients_text VARCHAR(512) NULL COMMENT '膳食食材说明，顿号分隔' AFTER risk_tags;

UPDATE clinic_product SET
  ingredients_text = '大米80g、瘦肉糜30g、蔬菜50g',
  risk_tags = '低盐,限钠'
WHERE id = 'prod-d1';

UPDATE clinic_product SET
  ingredients_text = '软米饭100g、煮蛋1个、去皮鸡肉40g',
  risk_tags = NULL
WHERE id = 'prod-d2';

UPDATE clinic_product SET
  ingredients_text = '燕麦40g、鸡胸肉50g、西兰花80g',
  risk_tags = '糖尿病饮食,低GI'
WHERE id = 'prod-d3';

UPDATE clinic_product SET
  ingredients_text = '米饭90g、鲈鱼60g、豆腐50g',
  risk_tags = '高蛋白'
WHERE id = 'prod-d4';

UPDATE clinic_product SET
  ingredients_text = '米汤200ml、清汤100ml',
  risk_tags = NULL
WHERE id = 'prod-d5';

UPDATE clinic_product SET
  ingredients_text = '小米40g、南瓜80g、山药50g',
  risk_tags = NULL
WHERE id = 'prod-d6';

UPDATE clinic_product SET
  ingredients_text = '脱脂牛奶150g、乳酸菌',
  risk_tags = NULL
WHERE id = 'prod-f1';

UPDATE clinic_product SET
  ingredients_text = '香蕉200g',
  risk_tags = NULL
WHERE id = 'prod-f2';

UPDATE clinic_product SET
  ingredients_text = '全麦粉80g、水40g',
  risk_tags = NULL
WHERE id = 'prod-f3';

UPDATE clinic_product SET
  ingredients_text = '鸡蛋60g',
  risk_tags = NULL
WHERE id = 'prod-f4';

UPDATE clinic_product SET
  ingredients_text = '牛乳250g',
  risk_tags = NULL
WHERE id = 'prod-f5';