package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("scale_template")
public class ScaleTemplate {
    @TableId
    private String id;
    private String code;
    private String name;
    private String fullName;
    private String category;
    private String version;
    private String refSource;
    private String description;
    private String bizType;
    private String scoreUnit;
    private Boolean enabled;
    private Boolean needAnthropometry;
    private String contentTier;
}
