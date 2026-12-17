package com.nutrition.admin.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.Date;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("nutrition_order")
public class NutritionOrder extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String patientName;
    private String patientNo;
    private String orderType;
    private String productName;
    private String dosage;
    private String frequency;
    private String status;
    @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Shanghai")
    private Date orderDate;
    private String remark;
}