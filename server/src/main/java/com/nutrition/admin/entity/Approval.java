package com.nutrition.admin.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("approval")
public class Approval extends BaseEntity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String approvalType;
    private String title;
    private String content;
    private String applicant;
    private String status;
    private String remark;
}