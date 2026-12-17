package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;

@Data
@TableName("clinic_product")
public class ClinicProduct {
    @TableId
    private String id;
    private String name;
    private String category;
    private String unit;
    private BigDecimal price;
    private String usageText;
    private String dose;
    private String doseUnit;
    private String freq;
    private BigDecimal energyKcal;
    private BigDecimal proteinG;
    private BigDecimal fatG;
    private BigDecimal carbG;
    private Boolean enabled;
    private Integer sortNo;
}
