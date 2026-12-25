package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("clinic_nutrition_setting")
public class ClinicNutritionSetting {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private BigDecimal energyKcal;
    private BigDecimal proteinG;
    private BigDecimal fatG;
    private BigDecimal carbG;
    private String formula;
    private String weightMode;
    private Integer dietRatio;
    private Integer enteralRatio;
    private Integer parenteralRatio;
    private BigDecimal deviationPct;
    private String remark;
    @com.baomidou.mybatisplus.annotation.TableField("params_json")
    private String paramsJson;
    @com.baomidou.mybatisplus.annotation.TableField("targets_json")
    private String targetsJson;
    private java.time.LocalDateTime startAt;
    private java.time.LocalDateTime endAt;
    private String status;
    private String operatorId;
    private String operatorName;
    private LocalDateTime createdAt;
}
