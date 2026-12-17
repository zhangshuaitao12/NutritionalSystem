package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("clinic_delivery_work_order")
public class ClinicDeliveryWorkOrder {
    @TableId
    private String id;
    private String woNo;
    private String status;
    private String creatorName;
    private LocalDate execDateFrom;
    private LocalDate execDateTo;
    private Integer orderCount;
    private Integer qtyTotal;
    private Boolean hasException;
    private LocalDateTime createdAt;
}
