package com.nutrition.clinic.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import java.util.ArrayList;
import java.util.List;

@Data
public class SaveWorkGroupRequest {
    @NotBlank
    private String name;
    private String remark;
    private Boolean enabled = true;
    private List<WorkGroupScopeVO> scopes = new ArrayList<WorkGroupScopeVO>();
    private List<WorkGroupMemberVO> members = new ArrayList<WorkGroupMemberVO>();
}
