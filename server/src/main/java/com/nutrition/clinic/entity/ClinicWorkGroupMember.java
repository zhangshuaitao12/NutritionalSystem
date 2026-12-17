package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("clinic_work_group_member")
public class ClinicWorkGroupMember {
    @TableId
    private String id;
    private String groupId;
    private String userId;
}
