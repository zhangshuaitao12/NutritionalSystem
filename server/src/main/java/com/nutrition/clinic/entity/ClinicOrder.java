package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("clinic_order")
public class ClinicOrder {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String orderType;
    private String category;
    /** 肠内：粉/液；其它为 - */
    private String prep;
    private String orderDept;
    private String deliverMeal;
    private String contentSummary;
    private String usageSummary;
    private BigDecimal amount;
    private Boolean urgent;
    private Boolean signed;
    private String status;
    @TableField("items_json")
    private String itemsJson;
    @TableField("nutrient_snapshot_json")
    private String nutrientSnapshotJson;
    @TableField("meal_energy_json")
    private String mealEnergyJson;
    @TableField("diet_plan_json")
    private String dietPlanJson;
    private String operatorId;
    private String operatorName;
    private LocalDateTime orderedAt;
    private LocalDateTime stoppedAt;
    private LocalDateTime createdAt;
}
