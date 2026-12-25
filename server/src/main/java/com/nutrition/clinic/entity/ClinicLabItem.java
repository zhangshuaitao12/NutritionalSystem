package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("clinic_lab_item")
public class ClinicLabItem {
    @TableId
    private String id;
    private String reportId;
    private String itemCode;
    private String itemName;
    private String resultValue;
    private String unit;
    private String refRange;
    private String flag;
    private Integer sortNo;
    private Boolean starred;
}
