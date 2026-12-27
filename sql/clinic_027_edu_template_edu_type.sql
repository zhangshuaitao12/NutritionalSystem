-- 宣教资料模板按类型拆分（edu / exercise …）+ 运动处方公共库
USE nutritional_system;

SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'nutritional_system' AND TABLE_NAME = 'clinic_edu_template' AND COLUMN_NAME = 'edu_type'
);
SET @sql = IF(@col_exists = 0,
  'ALTER TABLE clinic_edu_template ADD COLUMN edu_type VARCHAR(32) NOT NULL DEFAULT ''edu'' AFTER scope',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE clinic_edu_template SET edu_type = 'edu' WHERE edu_type IS NULL OR edu_type = '';

DELETE FROM clinic_edu_template WHERE id LIKE 'ext-%';

INSERT INTO clinic_edu_template (id, scope, edu_type, category, name, description, content) VALUES
('ext-chronic', 'public', 'exercise', '经典运动处方', '慢病人群运动处方', '散步、走跑结合、爬楼梯、慢速舞蹈', '{"crowd":"糖尿病","items":[{"exerciseId":"ex-walk-1","freqPeriod":"week","freqCount":3,"durationMin":40},{"exerciseId":"ex-run-2","freqPeriod":"week","freqCount":2,"durationMin":30},{"exerciseId":"ex-walk-2","freqPeriod":"week","freqCount":2,"durationMin":15},{"exerciseId":"ex-dance-2","freqPeriod":"week","freqCount":2,"durationMin":40}]}'),
('ext-dm', 'public', 'exercise', '经典运动处方', '糖尿病运动处方', '快走 + 轻抗阻，餐后活动优先', '{"crowd":"糖尿病","items":[{"exerciseId":"ex-walk-8"},{"exerciseId":"ex-core-1"}]}'),
('ext-elder', 'public', 'exercise', '经典运动处方', '老年人运动处方', '散步、太极拳、平衡训练', '{"crowd":"营养不良","items":[{"exerciseId":"ex-walk-1"},{"exerciseId":"ex-sport-2"},{"exerciseId":"ex-cond-3"}]}'),
('ext-preg', 'public', 'exercise', '经典运动处方', '妊娠期/哺乳期运动处方', '孕期慢走、拉伸与瑜伽', '{"crowd":"妊娠","items":[{"exerciseId":"ex-preg-1"},{"exerciseId":"ex-preg-3"},{"exerciseId":"ex-preg-2"}]}'),
('ext-tumor', 'public', 'exercise', '经典运动处方', '肿瘤康复期运动处方', '低强度慢走与太极拳', '{"crowd":"肿瘤","items":[{"exerciseId":"ex-walk-7","freqPeriod":"week","freqCount":5,"durationMin":20},{"exerciseId":"ex-sport-2","freqPeriod":"week","freqCount":3,"durationMin":15}]}'),
('ext-kidney', 'public', 'exercise', '经典运动处方', '肾脏疾病运动处方', '散步与拉伸，量力而行', '{"crowd":"肾病","items":[{"exerciseId":"ex-walk-1","freqPeriod":"week","freqCount":4,"durationMin":25},{"exerciseId":"ex-cond-1"}]}'),
('ext-obese', 'public', 'exercise', '经典运动处方', '超重和肥胖运动处方', '快走、游泳与有氧操', '{"crowd":"","items":[{"exerciseId":"ex-walk-8","durationMin":40},{"exerciseId":"ex-swim-2"},{"exerciseId":"ex-dance-4"}]}'),
('ext-htn', 'public', 'exercise', '经典运动处方', '高血压运动处方', '中低强度有氧，避免憋气用力', '{"crowd":"","items":[{"exerciseId":"ex-walk-8"},{"exerciseId":"ex-sport-1"}]}'),
('ext-child', 'public', 'exercise', '经典运动处方', '儿童青少年运动处方', '球类与跑步趣味活动', '{"crowd":"","items":[{"exerciseId":"ex-ball-1","freqCount":3},{"exerciseId":"ex-run-1","durationMin":20},{"exerciseId":"ex-ball-3"}]}'),
('ext-general', 'public', 'exercise', '经典运动处方', '普通健康人群运动处方', '快走、骑行与核心训练', '{"crowd":"","items":[{"exerciseId":"ex-walk-8"},{"exerciseId":"ex-sport-1","freqCount":2},{"exerciseId":"ex-core-1","freqCount":2}]}'),
('ext-osteo', 'public', 'exercise', '经典运动处方', '骨质疏松运动处方', '负重步行、太极与轻抗阻', '{"crowd":"","items":[{"exerciseId":"ex-walk-8","freqCount":4,"durationMin":30},{"exerciseId":"ex-sport-2"},{"exerciseId":"ex-core-1"}]}'),
('ext-arthritis', 'public', 'exercise', '经典运动处方', '关节炎运动处方', '水中行走、拉伸与慢速舞蹈', '{"crowd":"","items":[{"exerciseId":"ex-swim-4"},{"exerciseId":"ex-cond-1"},{"exerciseId":"ex-dance-2"}]}');