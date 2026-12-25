package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_order_execution")
public class ClinicOrderExecution {
    @TableId
    private String id;
    private String orderId;
    private Integer lineNo;
    private String execNo;
    private String productName;
    private LocalDateTime execAt;
    private String step;
    private Integer orderedQty;
    private Integer chargedQty;
    private Integer preparedQty;
    private Integer deliveredQty;
    private Integer refundApplyQty;
    private Integer refundedQty;
    private String unit;
    private LocalDateTime createdAt;
}