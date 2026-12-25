-- 医嘱执行单（对齐 1216 详情 Tab · 只读进度演示）
USE nutritional_system;

CREATE TABLE IF NOT EXISTS clinic_order_execution (
  id               VARCHAR(36)   NOT NULL PRIMARY KEY,
  order_id         VARCHAR(36)   NOT NULL,
  line_no          INT           NOT NULL DEFAULT 1,
  exec_no          VARCHAR(32)   NOT NULL,
  product_name     VARCHAR(128)  NULL,
  exec_at          DATETIME      NULL,
  step             VARCHAR(32)   NULL COMMENT '开单/已收费/已配制/已配送等',
  ordered_qty      INT           NOT NULL DEFAULT 0,
  charged_qty      INT           NOT NULL DEFAULT 0,
  prepared_qty     INT           NOT NULL DEFAULT 0,
  delivered_qty    INT           NOT NULL DEFAULT 0,
  refund_apply_qty INT           NOT NULL DEFAULT 0,
  refunded_qty     INT           NOT NULL DEFAULT 0,
  unit             VARCHAR(16)   NULL,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_coe_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;