package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("clinic_work_group_member_scope")
public class ClinicWorkGroupMemberScope {
    @TableId
    private String id;
    private String memberId;
    private String deptName;
    private String wardName;
}
