package com.nutrition.clinic.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class WorkGroupVO {
    private String id;
    private String name;
    private String remark;
    private Boolean enabled;
    private List<WorkGroupScopeVO> scopes = new ArrayList<WorkGroupScopeVO>();
    private List<WorkGroupMemberVO> members = new ArrayList<WorkGroupMemberVO>();
}
