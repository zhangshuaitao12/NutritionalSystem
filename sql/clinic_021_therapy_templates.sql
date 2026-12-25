-- 医嘱个人/公共模板（对齐 1216 S7）
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_therapy_template (
  id              VARCHAR(36)   NOT NULL PRIMARY KEY,
  scope           VARCHAR(16)   NOT NULL COMMENT 'public | personal',
  owner_user_id   VARCHAR(36)   NULL COMMENT 'personal 时登录用户 id',
  order_category  VARCHAR(16)   NOT NULL COMMENT '肠内/肠外/膳食',
  category        VARCHAR(32)   NULL COMMENT '模板分组',
  name            VARCHAR(128)  NOT NULL,
  description     VARCHAR(256)  NULL,
  payload_json    JSON          NOT NULL COMMENT 'items / days 等',
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_ctt_scope (scope),
  KEY idx_ctt_owner (owner_user_id),
  KEY idx_ctt_ocat (order_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO clinic_therapy_template (id, scope, owner_user_id, order_category, category, name, description, payload_json) VALUES
('tpl-dm-1', 'public', NULL, '肠内', '糖尿病', '糖尿病方案1', '',
  '{"items":[{"productId":"prod-2","qty":1,"usageText":"口服，每次10g，一日两次","days":3,"liquidNote":"50ml","label":"-","meals":["早餐","晚餐"]},{"productId":"prod-3","qty":1,"usageText":"口服，每次50g，一日一次","days":3,"liquidNote":"200ml","label":"-","meals":["午餐"]}]}'),
('tpl-default-1', 'public', NULL, '肠内', '默认分类', '常规肠内补充', '通用预包装补充方案',
  '{"items":[{"productId":"prod-1","qty":1,"usageText":"口服，每次22g，一日两次","days":3,"liquidNote":"80ml","label":"-","meals":["早餐","晚餐"]}]}'),
('tpl-pn-1', 'public', NULL, '肠外', 'ICU', 'ICU 基础 PN', '氨基酸+脂肪乳+葡萄糖',
  '{"items":[{"productId":"prod-p2","qty":1,"usageText":"静脉滴注，每次250ml，一日一次","days":3,"liquidNote":"250ml","label":"中心静脉","meals":[]},{"productId":"prod-p1","qty":1,"usageText":"静脉滴注，每次250ml，一日一次","days":3,"liquidNote":"250ml","label":"避光","meals":[]}]}'),
('tpl-diet-1', 'public', NULL, '膳食', '普食', '低盐半流一日', '',
  '{"days":[{"day":1,"label":"第1天","items":[{"productId":"prod-d1","meal":"午餐","qty":1,"unit":"份"}]}],"items":[{"productId":"prod-d1","meal":"午餐","qty":1,"unit":"份"}]}')
ON DUPLICATE KEY UPDATE name = VALUES(name);