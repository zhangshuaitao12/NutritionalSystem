-- 张三 e1：五种宣教类型演示数据（对齐 1216 列表角标与详情结构）
USE nutritional_system;

DELETE FROM clinic_edu_record WHERE id IN ('edu-ex1','edu-rc1','edu-xc1','edu-pg1');

INSERT INTO clinic_edu_record
  (id, encounter_id, patient_id, edu_type, title, description, content, dept_name, status,
   operator_id, operator_name, edu_time)
VALUES
(
  'edu-ex1', 'e1', 'p1', 'exercise', '运动指导方案', NULL,
  '{"__eduStruct":1,"kind":"exercise","weightKg":60,"items":[{"exerciseId":"ex-walk-7","name":"慢走","met":3,"freqPeriod":"day","freqCount":1,"durationMin":30,"kcal":63},{"exerciseId":"ex-sport-2","name":"太极拳","met":3,"freqPeriod":"week","freqCount":3,"durationMin":30,"kcal":63}],"text":"体重：60 kg"}',
  '营养科', 'submitted', 'u1', '李营养', DATE_SUB(NOW(), INTERVAL 1 DAY)
),
(
  'edu-rc1', 'e1', 'p1', 'recipe', '糖尿病周食谱1500kcal', NULL,
  '{"__eduStruct":1,"kind":"recipe","plan":[{"day":1,"dateKey":"2026-12-26","dateLabel":"26-12-26","items":[{"meal":"早餐","kind":"膳食","productName":"杂粮粥","qty":1,"unit":"份","energy":146,"protein":5.4,"fat":2.8,"carb":24,"food":"40g"},{"meal":"午餐","kind":"膳食","productName":"清蒸鱼","qty":1,"unit":"份","energy":105,"protein":18.6,"fat":3.4,"carb":0,"food":"100g"}]}],"text":"【第1天】"}',
  '营养科', 'submitted', 'u1', '李营养', DATE_SUB(NOW(), INTERVAL 3 DAY)
),
(
  'edu-xc1', 'e1', 'p1', 'exchange', '食物交换份食谱1800kcal', NULL,
  '{"__eduStruct":1,"kind":"exchange","exchKcal":1800,"portions":{"targetKcal":1800,"ratios":{"protein":15,"fat":25,"carb":60},"totals":{"energy":1800,"protein":68,"fat":50,"carb":225}},"meals":{"mealSlots":["早餐","早点","午餐","午点","晚餐","晚点"],"rows":[{"typeKey":"cereal","typeName":"谷薯类","daily":5,"meals":{"早餐":1,"午餐":2,"晚餐":2}},{"typeKey":"veg","typeName":"蔬菜类","daily":1,"meals":{"午餐":1}}],"guides":[]},"text":"【食物交换份方案】"}',
  '营养科', 'submitted', 'u1', '李营养', DATE_SUB(NOW(), INTERVAL 4 DAY)
),
(
  'edu-pg1', 'e1', 'p1', 'pagoda', '中国居民平衡膳食宝塔', NULL,
  '{"__eduStruct":1,"kind":"pagoda","pagodaId":"pg-resident","name":"中国居民平衡膳食宝塔","crowd":"一般人群","levels":[{"key":"grain","label":"谷薯","color":"#6b8f71","items":[{"name":"谷薯类","suggest":250,"rangeLabel":"200-300 克","exchange":25,"note":"","unit":"克"}]},{"key":"produce","label":"蔬果","color":"#3db892","items":[{"name":"蔬菜类","suggest":300,"rangeLabel":"300-500 克","exchange":500,"note":"","unit":"克"}]}],"text":"【中国居民平衡膳食宝塔】"}',
  '营养科', 'submitted', 'u1', '李营养', DATE_SUB(NOW(), INTERVAL 5 DAY)
);