package com.nutrition.admin.service;

import com.nutrition.admin.dto.LoginRequest;
import com.nutrition.admin.dto.LoginResponse;
import com.nutrition.admin.security.LoginUser;
import com.nutrition.admin.util.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthService(AuthenticationManager authenticationManager, JwtUtil jwtUtil) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    public LoginResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));
        LoginUser loginUser = (LoginUser) authentication.getPrincipal();
        String token = jwtUtil.generateToken(loginUser.getUser().getId(), loginUser.getUsername());
        LoginResponse resp = new LoginResponse();
        resp.setToken(token);
        resp.setUserId(loginUser.getUser().getId());
        resp.setUsername(loginUser.getUsername());
        resp.setRealName(loginUser.getUser().getRealName());
        resp.setRoles(loginUser.getRoles());
        return resp;
    }
}