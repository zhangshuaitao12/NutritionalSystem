package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class DeliveryWoItemVO {
    private String id;
    private String deliveryOrderId;
    private String orderType;
    private String productName;
    private String formType;
    private String volumeText;
    private String productKey;
    private String productLabel;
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
