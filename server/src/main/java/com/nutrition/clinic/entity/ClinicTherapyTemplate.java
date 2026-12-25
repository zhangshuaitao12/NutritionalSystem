package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("clinic_therapy_template")
public class ClinicTherapyTemplate {
    @TableId
    private String id;
    private String scope;
    private String ownerUserId;
    private String orderCategory;
    private String category;
    private String name;
    private String description;
    @TableField("payload_json")
    private String payloadJson;
    private LocalDateTime createdAt;
}