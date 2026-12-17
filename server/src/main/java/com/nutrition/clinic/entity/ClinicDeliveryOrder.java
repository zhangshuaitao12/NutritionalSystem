package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("clinic_delivery_order")
public class ClinicDeliveryOrder {
    @TableId
    private String id;
    private String encounterId;
    private String patientId;
    private String orderType;
    private String campus;
    private LocalDate execDate;
    private String deliverReq;
    private String deliverTime;
    private String execMeal;
    private String productName;
    private String formType;
    private String volumeText;
    private String hospNo;
    private String patientName;
    private String sex;
    private Integer ageYears;
    private String deptName;
    private String wardName;
    private String bedNo;
    private String status;
    private Integer qty;
    private String unit;
    private String workOrderId;
    private LocalDateTime createdAt;
}

