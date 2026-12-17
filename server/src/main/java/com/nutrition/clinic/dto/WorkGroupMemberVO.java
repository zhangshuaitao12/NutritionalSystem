package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class WorkGroupMemberVO {
    private String id;
    private String userId;
    private String loginId;
    private String displayName;
    /** 为空表示沿用组级全部负责范围 */
    private List<WorkGroupScopeVO> scopes = new ArrayList<WorkGroupScopeVO>();
}
