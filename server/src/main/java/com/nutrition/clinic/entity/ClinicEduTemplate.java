package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_edu_template")
public class ClinicEduTemplate {
    @TableId
    private String id;
    private String scope;
    /** edu / exercise / recipe / exchange / pagoda */
    private String eduType;
    private String category;
    private String name;
    private String description;
    private String content;
    private Boolean enabled;
    private LocalDateTime createdAt;
}
