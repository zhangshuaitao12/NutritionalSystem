package com.nutrition.admin.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.Date;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("nutrition_diagnosis")
public class NutritionDiagnosis extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String patientName;
    private String patientNo;
    private String diagnosisCode;
    private String diagnosisName;
    private String description;
    @JsonFormat(pattern = "yyyy-MM-dd", timezone = "Asia/Shanghai")
    private Date diagnosisDate;
    private String remark;
}