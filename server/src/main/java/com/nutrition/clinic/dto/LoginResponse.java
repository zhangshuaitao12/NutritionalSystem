package com.nutrition.clinic.dto;

import lombok.Data;

@Data
public class LoginResponse {
    private String token;
    private UserInfo user;

    @Data
    public static class UserInfo {
        private String id;
        private String loginId;
        private String displayName;
        private String role;
        private String deptId;
    }
}
