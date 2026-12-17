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
@TableName("nutrition_screening")
public class NutritionScreening extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String patientName;
    private String patientNo;
    private String ward;
    private String scaleName;
    private BigDecimal score;
    private String riskLevel;
    @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Shanghai")
    private Date screeningDate;
    private String result;
    private String remark;
}