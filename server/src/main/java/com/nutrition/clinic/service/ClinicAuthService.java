package com.nutrition.clinic.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.dto.LoginRequest;
import com.nutrition.clinic.dto.LoginResponse;
import com.nutrition.clinic.entity.AppUser;
import com.nutrition.clinic.mapper.AppUserMapper;
import com.nutrition.clinic.util.ClinicJwtUtil;
import org.springframework.stereotype.Service;

@Service
public class ClinicAuthService {

    private final AppUserMapper appUserMapper;
    private final ClinicJwtUtil jwtUtil;

    public ClinicAuthService(AppUserMapper appUserMapper, ClinicJwtUtil jwtUtil) {
        this.appUserMapper = appUserMapper;
        this.jwtUtil = jwtUtil;
    }

    public LoginResponse login(LoginRequest req) {
        AppUser user = appUserMapper.selectOne(new LambdaQueryWrapper<AppUser>()
                .eq(AppUser::getLoginId, req.getUsername())
                .eq(AppUser::getEnabled, true)
                .last("limit 1"));
        if (user == null) {
            throw new BusinessException(401, "用户不存在或已停用");
        }
        // M1 stub：password_stub 明文比对（演示账号均为 demo）
        if (!user.getPasswordStub().equals(req.getPassword())) {
            throw new BusinessException(401, "用户名或密码错误");
        }
        LoginResponse resp = new LoginResponse();
        resp.setToken(jwtUtil.createToken(user.getId(), user.getLoginId(), user.getDisplayName()));
        LoginResponse.UserInfo info = new LoginResponse.UserInfo();
        info.setId(user.getId());
        info.setLoginId(user.getLoginId());
        info.setDisplayName(user.getDisplayName());
        info.setRole(user.getRole());
        info.setDeptId(user.getDeptId());
        resp.setUser(info);
        return resp;
    }

    public LoginResponse.UserInfo me(String userId) {
        AppUser user = appUserMapper.selectById(userId);
        if (user == null || Boolean.FALSE.equals(user.getEnabled())) {
            throw new BusinessException(401, "未登录或会话失效");
        }
        LoginResponse.UserInfo info = new LoginResponse.UserInfo();
        info.setId(user.getId());
        info.setLoginId(user.getLoginId());
        info.setDisplayName(user.getDisplayName());
        info.setRole(user.getRole());
        info.setDeptId(user.getDeptId());
        return info;
    }
}
