package com.nutrition.admin.controller;

import com.nutrition.admin.common.Result;
import com.nutrition.admin.dto.LoginRequest;
import com.nutrition.admin.dto.LoginResponse;
import com.nutrition.admin.security.LoginUser;
import com.nutrition.admin.service.AuthService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public Result<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return Result.ok(authService.login(request));
    }

    @GetMapping("/info")
    public Result<Map<String, Object>> info(Authentication authentication) {
        LoginUser loginUser = (LoginUser) authentication.getPrincipal();
        Map<String, Object> map = new HashMap<String, Object>();
        map.put("userId", loginUser.getUser().getId());
        map.put("username", loginUser.getUsername());
        map.put("realName", loginUser.getUser().getRealName());
        map.put("roles", loginUser.getRoles());
        return Result.ok(map);
    }
}