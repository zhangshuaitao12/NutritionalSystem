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
    private String remark;
    private String status;
    private String operatorId;
    private String operatorName;
    private LocalDateTime createdAt;
}
