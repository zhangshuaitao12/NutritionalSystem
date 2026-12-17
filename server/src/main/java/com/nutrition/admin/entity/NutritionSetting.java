package com.nutrition.admin.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.util.Date;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("nutrition_setting")
public class NutritionSetting extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String patientName;
    private String patientNo;
    private String formulaType;
    private BigDecimal calorie;
    private BigDecimal protein;
    private String suggestion;
    @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Shanghai")
    private Date settingDate;
    private String remark;
}