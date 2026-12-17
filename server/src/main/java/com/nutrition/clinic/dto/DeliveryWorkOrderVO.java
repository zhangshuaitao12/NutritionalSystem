package com.nutrition.clinic.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class DeliveryWorkOrderVO {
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
    private List<DeliveryWoItemVO> items = new ArrayList<DeliveryWoItemVO>();
}
