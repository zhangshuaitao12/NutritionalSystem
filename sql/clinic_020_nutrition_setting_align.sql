-- 营养设定扩展（对齐 1216 《营养设定.md》）
USE nutritional_system;

ALTER TABLE clinic_nutrition_setting
  ADD COLUMN formula VARCHAR(32) NULL COMMENT 'BEE/DRIs/拇指法则/烧伤公式' AFTER carb_g,
  ADD COLUMN weight_mode VARCHAR(16) NULL DEFAULT 'actual' AFTER formula,
  ADD COLUMN diet_ratio INT NULL DEFAULT 0 AFTER weight_mode,
  ADD COLUMN enteral_ratio INT NULL DEFAULT 100 AFTER diet_ratio,
  ADD COLUMN parenteral_ratio INT NULL DEFAULT 0 AFTER enteral_ratio,
  ADD COLUMN deviation_pct DECIMAL(5,2) NULL DEFAULT 10 AFTER parenteral_ratio,
  ADD COLUMN params_json JSON NULL COMMENT '公式入参快照' AFTER remark,
  ADD COLUMN targets_json JSON NULL COMMENT '含微量营养素目标' AFTER params_json,
  ADD COLUMN start_at DATETIME NULL AFTER targets_json,
  ADD COLUMN end_at DATETIME NULL AFTER start_at;

UPDATE clinic_nutrition_setting
SET start_at = created_at
WHERE start_at IS NULL;