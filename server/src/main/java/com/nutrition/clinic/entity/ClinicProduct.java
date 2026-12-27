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
    private String liquid;
    private BigDecimal density;
    private BigDecimal packContent;
    private String riskTags;
    private String ingredientsText;
    /** 膳食高级筛选元数据 JSON：dishCategory、mealTags、nutritionTraits 等 */
    private String dietMetaJson;
    private String code;
    private Integer stockQty;
    private BigDecimal energyKcal;
    private BigDecimal proteinG;
    private BigDecimal fatG;
    private BigDecimal carbG;
    private Boolean enabled;
    private Integer sortNo;
}
