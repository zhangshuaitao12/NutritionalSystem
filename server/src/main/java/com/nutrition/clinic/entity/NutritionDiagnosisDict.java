package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("nutrition_diagnosis_dict")
public class NutritionDiagnosisDict {
    @TableId
    private String icdCode;
    private String name;
    private String category;
    private Boolean builtin;
    private Boolean enabled;
    private Integer sortNo;
}
