package com.nutrition.admin.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("warehouse")
public class Warehouse extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String campusName;
    private String warehouseName;
    private String address;
    private String manager;
    private String phone;
    private Integer status;
    private String remark;
}