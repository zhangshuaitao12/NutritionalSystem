package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;

@Data
@TableName("clinic_delivery_wo_item")
public class ClinicDeliveryWoItem {
    @TableId
    private String id;
    private String workOrderId;
    private String deliveryOrderId;
    private String orderType;
    private String productName;
    private String formType;
    private String volumeText;
    private LocalDate execDate;
    private String deliverReq;
    private String deliverTime;
    private String execMeal;
    private String hospNo;
    private String patientName;
    private String sex;
    private Integer ageYears;
    private String deptName;
    private String wardName;
    private String bedNo;
    private Integer qty;
    private String unit;
    private String lineStatus;
    private String exceptionNote;
}
