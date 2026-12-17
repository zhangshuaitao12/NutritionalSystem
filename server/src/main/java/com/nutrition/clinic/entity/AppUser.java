package com.nutrition.clinic.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("app_user")
public class AppUser {
    @TableId
    private String id;
    private String loginId;
    private String displayName;
    private String deptId;
    private String role;
    private String passwordStub;
    private Boolean enabled;
}
