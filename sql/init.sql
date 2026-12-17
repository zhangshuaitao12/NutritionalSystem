CREATE DATABASE IF NOT EXISTS nutritional_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE nutritional_system;

DROP TABLE IF EXISTS sys_user_role;
DROP TABLE IF EXISTS sys_dict_data;
DROP TABLE IF EXISTS sys_dict_type;
DROP TABLE IF EXISTS sys_user;
DROP TABLE IF EXISTS sys_role;
DROP TABLE IF EXISTS sys_org;
DROP TABLE IF EXISTS warehouse;
DROP TABLE IF EXISTS approval;
DROP TABLE IF EXISTS nutrition_screening;
DROP TABLE IF EXISTS nutrition_diagnosis;
DROP TABLE IF EXISTS nutrition_setting;
DROP TABLE IF EXISTS nutrition_order;

CREATE TABLE sys_org (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  parent_id BIGINT DEFAULT 0,
  org_name VARCHAR(100) NOT NULL,
  org_code VARCHAR(64) DEFAULT NULL,
  org_type VARCHAR(32) DEFAULT 'DEPT',
  sort INT DEFAULT 0,
  status TINYINT DEFAULT 1,
  sync_flag TINYINT DEFAULT 0,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sys_role (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  role_code VARCHAR(64) NOT NULL,
  role_name VARCHAR(64) NOT NULL,
  remark VARCHAR(255) DEFAULT NULL,
  status TINYINT DEFAULT 1,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  UNIQUE KEY uk_role_code (role_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sys_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL,
  password VARCHAR(128) NOT NULL,
  real_name VARCHAR(64) DEFAULT NULL,
  phone VARCHAR(32) DEFAULT NULL,
  email VARCHAR(128) DEFAULT NULL,
  org_id BIGINT DEFAULT NULL,
  status TINYINT DEFAULT 1,
  sync_flag TINYINT DEFAULT 0,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sys_user_role (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sys_dict_type (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  dict_type VARCHAR(64) NOT NULL,
  dict_name VARCHAR(100) NOT NULL,
  status TINYINT DEFAULT 1,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  UNIQUE KEY uk_dict_type (dict_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sys_dict_data (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  dict_type VARCHAR(64) NOT NULL,
  dict_label VARCHAR(100) NOT NULL,
  dict_value VARCHAR(100) NOT NULL,
  sort INT DEFAULT 0,
  status TINYINT DEFAULT 1,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE warehouse (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  campus_name VARCHAR(100) NOT NULL,
  warehouse_name VARCHAR(100) NOT NULL,
  address VARCHAR(255) DEFAULT NULL,
  manager VARCHAR(64) DEFAULT NULL,
  phone VARCHAR(32) DEFAULT NULL,
  status TINYINT DEFAULT 1,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE approval (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  approval_type VARCHAR(32) NOT NULL COMMENT 'ORDER/PURCHASE/INVENTORY',
  title VARCHAR(200) NOT NULL,
  content TEXT,
  applicant VARCHAR(64) DEFAULT NULL,
  status VARCHAR(32) DEFAULT 'PENDING' COMMENT 'PENDING/APPROVED/REJECTED',
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE nutrition_screening (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  patient_name VARCHAR(64) NOT NULL,
  patient_no VARCHAR(64) DEFAULT NULL,
  ward VARCHAR(64) DEFAULT NULL,
  scale_name VARCHAR(100) DEFAULT NULL,
  score DECIMAL(10,2) DEFAULT NULL,
  risk_level VARCHAR(32) DEFAULT NULL,
  screening_date DATE DEFAULT NULL,
  result VARCHAR(255) DEFAULT NULL,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE nutrition_diagnosis (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  patient_name VARCHAR(64) NOT NULL,
  patient_no VARCHAR(64) DEFAULT NULL,
  diagnosis_code VARCHAR(64) DEFAULT NULL,
  diagnosis_name VARCHAR(200) DEFAULT NULL,
  description VARCHAR(500) DEFAULT NULL,
  diagnosis_date DATE DEFAULT NULL,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE nutrition_setting (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  patient_name VARCHAR(64) NOT NULL,
  patient_no VARCHAR(64) DEFAULT NULL,
  formula_type VARCHAR(64) DEFAULT NULL,
  calorie DECIMAL(10,2) DEFAULT NULL,
  protein DECIMAL(10,2) DEFAULT NULL,
  suggestion VARCHAR(500) DEFAULT NULL,
  setting_date DATE DEFAULT NULL,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE nutrition_order (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  patient_name VARCHAR(64) NOT NULL,
  patient_no VARCHAR(64) DEFAULT NULL,
  order_type VARCHAR(32) DEFAULT NULL COMMENT 'ENTERAL/PARENTERAL/DIET',
  product_name VARCHAR(200) DEFAULT NULL,
  dosage VARCHAR(64) DEFAULT NULL,
  frequency VARCHAR(64) DEFAULT NULL,
  status VARCHAR(32) DEFAULT 'ACTIVE',
  order_date DATE DEFAULT NULL,
  remark VARCHAR(255) DEFAULT NULL,
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO sys_org (id, parent_id, org_name, org_code, org_type, sort) VALUES
(1, 0, '营养科', 'NUTRI', 'DEPT', 1),
(2, 1, '临床营养组', 'NUTRI-CLINIC', 'DEPT', 1),
(3, 1, '配制中心', 'NUTRI-PREP', 'DEPT', 2);

INSERT INTO sys_role (id, role_code, role_name, remark) VALUES
(1, 'ADMIN', '安全管理员', '后台管理系统管理员'),
(2, 'OPERATOR', '业务操作员', '普通业务人员');

-- password: admin123 (BCrypt)
INSERT INTO sys_user (id, username, password, real_name, phone, org_id, status) VALUES
(1, 'admin', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE/sLt/GFqKqKi', '系统管理员', '13800000000', 1, 1);

INSERT INTO sys_user_role (user_id, role_id) VALUES (1, 1);

INSERT INTO sys_dict_type (dict_type, dict_name, remark) VALUES
('approval_type', '审批类型', '医嘱/采购/库存审批'),
('approval_status', '审批状态', NULL),
('risk_level', '营养风险等级', NULL),
('order_type', '医嘱类型', NULL),
('order_status', '医嘱状态', NULL);

INSERT INTO sys_dict_data (dict_type, dict_label, dict_value, sort) VALUES
('approval_type', '医嘱审批', 'ORDER', 1),
('approval_type', '采购审批', 'PURCHASE', 2),
('approval_type', '库存审批', 'INVENTORY', 3),
('approval_status', '待审批', 'PENDING', 1),
('approval_status', '已通过', 'APPROVED', 2),
('approval_status', '已驳回', 'REJECTED', 3),
('risk_level', '低风险', 'LOW', 1),
('risk_level', '中风险', 'MEDIUM', 2),
('risk_level', '高风险', 'HIGH', 3),
('order_type', '肠内医嘱', 'ENTERAL', 1),
('order_type', '肠外医嘱', 'PARENTERAL', 2),
('order_type', '膳食医嘱', 'DIET', 3),
('order_status', '生效', 'ACTIVE', 1),
('order_status', '停止', 'STOPPED', 2),
('order_status', '作废', 'CANCELLED', 3);

INSERT INTO warehouse (campus_name, warehouse_name, address, manager, phone) VALUES
('本院区', '营养主仓库', '住院部地下一层', '张仓管', '13900000001'),
('东院区', '东院营养库', '东院门诊楼2层', '李仓管', '13900000002');

INSERT INTO approval (approval_type, title, content, applicant, status) VALUES
('ORDER', '肠内营养医嘱审批', '患者张三肠内营养制剂申请', '王医生', 'PENDING'),
('PURCHASE', '营养制剂采购审批', '采购整蛋白制剂200盒', '赵采购', 'APPROVED');

INSERT INTO nutrition_screening (patient_name, patient_no, ward, scale_name, score, risk_level, screening_date, result) VALUES
('张三', 'P20260001', '消化内科一病区', 'NRS2002', 3.0, 'MEDIUM', '2026-11-01', '存在营养风险'),
('李四', 'P20260002', '普外科二病区', 'NRS2002', 1.0, 'LOW', '2026-11-02', '暂无营养风险');

INSERT INTO nutrition_diagnosis (patient_name, patient_no, diagnosis_code, diagnosis_name, description, diagnosis_date) VALUES
('张三', 'P20260001', 'E46', '蛋白质-能量营养不良', '中度营养不良，建议肠内营养支持', '2026-11-01');

INSERT INTO nutrition_setting (patient_name, patient_no, formula_type, calorie, protein, suggestion, setting_date) VALUES
('张三', 'P20260001', 'BEE', 1800.00, 70.00, '按BEE估算能量，适当提高蛋白供给', '2026-11-01');

INSERT INTO nutrition_order (patient_name, patient_no, order_type, product_name, dosage, frequency, status, order_date) VALUES
('张三', 'P20260001', 'ENTERAL', '整蛋白型肠内营养粉', '50g', 'tid', 'ACTIVE', '2026-11-01');
