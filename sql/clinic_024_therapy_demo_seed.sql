-- 营养医嘱 + 执行单演示种子（对齐 mock-therapy.js · p1/e1，只读、不写回 M10~M12）
USE nutritional_system;

DELETE FROM clinic_order_execution WHERE order_id IN ('ord-demo-p1-1', 'ord-demo-p1-2', 'ord-demo-p1-pn', 'ord-demo-p1-draft');
DELETE FROM clinic_order WHERE id IN ('ord-demo-p1-1', 'ord-demo-p1-2', 'ord-demo-p1-pn', 'ord-demo-p1-draft');

INSERT INTO clinic_order (
  id, encounter_id, patient_id, order_type, category, prep, order_dept, deliver_meal,
  content_summary, usage_summary, amount, urgent, signed, status, items_json,
  nutrient_snapshot_json, ordered_at, created_at
) VALUES
('ord-demo-p1-1', 'e1', 'p1', '临嘱', '肠内', '液', '营养科', '早餐',
 '优博启瑞', '优博启瑞 口服 22g 一日两次（早餐/晚餐）', 138.00, 0, 1, 'active',
 '[{"productId":"prod-1","productName":"优博启瑞","category":"肠内","unit":"盒","price":138,"qty":1,"dose":"22","doseUnit":"g","freq":"一日两次","usageText":"口服","days":3,"liquid":"80","meals":["早餐","晚餐"],"energyKcal":195.58,"proteinG":7.92,"fatG":6.16,"carbG":26.76,"lineAmount":138}]',
 '{"energyKcal":195.58,"proteinG":7.92,"fatG":6.16,"carbG":26.76}',
 '2026-11-09 09:20:00', '2026-11-09 09:20:00'),
('ord-demo-p1-2', 'e1', 'p1', '长嘱', '肠内', '粉', '营养科', '午餐',
 '蛋白粉（香草味）、瑞代', '蛋白粉（香草味） 口服 10g 一日两次；瑞代 500ml 一日一次', 256.00, 1, 1, 'active',
 '[{"productId":"prod-2","productName":"蛋白粉（香草味）","category":"肠内","unit":"罐","price":168,"qty":1,"dose":"10","doseUnit":"g","freq":"一日两次","usageText":"口服","days":3,"liquid":"50","meals":["早餐","午餐"],"energyKcal":80,"proteinG":16,"fatG":0.5,"carbG":2,"lineAmount":168},{"productId":"prod-5","productName":"瑞代","category":"肠内","unit":"瓶","price":88,"qty":1,"dose":"500","doseUnit":"ml","freq":"一日一次","usageText":"管饲","days":3,"liquid":"200","meals":["晚餐"],"label":"避光保存","energyKcal":500,"proteinG":20,"fatG":15,"carbG":60,"lineAmount":88}]',
 '{"energyKcal":580,"proteinG":36,"fatG":15.5,"carbG":62}',
 '2026-11-08 14:05:00', '2026-11-08 14:05:00'),
('ord-demo-p1-pn', 'e1', 'p1', '临嘱', '肠外', '-', '营养科', '-',
 '氨基酸脂肪乳组合', '肠外 静脉 一日一次', 320.00, 0, 1, 'active',
 '[{"productId":"prod-pn-1","productName":"氨基酸脂肪乳组合","category":"肠外","unit":"套","price":320,"qty":1,"dose":"1","doseUnit":"套","freq":"一日一次","usageText":"静脉","days":3,"meals":["随医嘱"],"energyKcal":200,"proteinG":12,"fatG":8,"carbG":10,"lineAmount":320}]',
 '{"energyKcal":200,"proteinG":12,"fatG":8,"carbG":10}',
 '2026-11-09 10:15:00', '2026-11-09 10:15:00'),
('ord-demo-p1-draft', 'e1', 'p1', '临嘱', '肠内', '粉', '营养科', '早餐',
 '优博启瑞', '暂存草稿', 138.00, 0, 0, 'draft',
 '[{"productId":"prod-1","productName":"优博启瑞","category":"肠内","unit":"盒","price":138,"qty":1,"dose":"22","doseUnit":"g","freq":"一日两次","usageText":"口服","days":2,"liquid":"200","meals":["早餐","午餐","晚餐"],"lineAmount":138}]',
 NULL,
 '2026-12-08 18:20:00', '2026-12-08 18:20:00');

INSERT INTO clinic_order_execution (
  id, order_id, line_no, exec_no, product_name, exec_at, step,
  ordered_qty, charged_qty, prepared_qty, delivered_qty, refund_apply_qty, refunded_qty, unit
) VALUES
('ex-demo-11', 'ord-demo-p1-1', 1, 'ZX20261109001', '优博启瑞', '2026-11-09 09:40:00', '已配送',
 1, 1, 1, 1, 0, 0, '盒'),
('ex-demo-12', 'ord-demo-p1-1', 1, 'ZX20261110001', '优博启瑞', '2026-11-10 09:35:00', '已配制',
 1, 1, 1, 0, 0, 0, '盒'),
('ex-demo-21', 'ord-demo-p1-2', 1, 'ZX20261108011', '蛋白粉（香草味）', '2026-11-08 14:30:00', '已配送',
 1, 1, 1, 1, 0, 0, '罐'),
('ex-demo-22', 'ord-demo-p1-2', 2, 'ZX20261108012', '瑞代', '2026-11-08 14:32:00', '已收费',
 1, 1, 0, 0, 0, 0, '瓶');

UPDATE encounter SET treat_summary = '肠内临嘱 · 优博启瑞 等' WHERE id = 'e1';