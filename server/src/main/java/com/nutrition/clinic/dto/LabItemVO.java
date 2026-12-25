package com.nutrition.clinic.dto;

import lombok.Data;

@Data
public class LabItemVO {
    private String id;
    private String itemCode;
    private String itemName;
    private String resultValue;
    private String unit;
    private String refRange;
    private String flag;
    private Boolean starred;
}
