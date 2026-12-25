-- 医嘱营养素快照与膳食方案（对齐 1216 §5.5）
USE nutritional_system;

ALTER TABLE clinic_order
  ADD COLUMN nutrient_snapshot_json JSON NULL COMMENT '提交时明细汇总营养素快照' AFTER items_json,
  ADD COLUMN meal_energy_json JSON NULL COMMENT '膳食：有菜日餐次能量日均' AFTER nutrient_snapshot_json,
  ADD COLUMN diet_plan_json JSON NULL COMMENT '膳食：多日方案' AFTER meal_energy_json;