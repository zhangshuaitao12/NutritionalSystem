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
    private String contentSummary;
    private String usageSummary;
    private BigDecimal amount;
    private Boolean urgent;
    private Boolean signed;
    private String status;
    @TableField("items_json")
    private String itemsJson;
    private String operatorId;
    private String operatorName;
    private LocalDateTime orderedAt;
    private LocalDateTime stoppedAt;
    private LocalDateTime createdAt;
}
