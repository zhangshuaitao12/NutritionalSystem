package com.nutrition.clinic.config;

import com.nutrition.clinic.common.BusinessException;
import com.nutrition.clinic.util.ClinicJwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    public static final String ATTR_USER_ID = "hyyyUserId";
    public static final String ATTR_DISPLAY_NAME = "hyyyDisplayName";

    private final ClinicJwtUtil jwtUtil;

    public AuthInterceptor(ClinicJwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String auth = request.getHeader("Authorization");
        if (!StringUtils.hasText(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "未登录");
        }
        try {
            Claims claims = jwtUtil.parse(auth.substring(7));
            request.setAttribute(ATTR_USER_ID, claims.get("uid", String.class));
            request.setAttribute(ATTR_DISPLAY_NAME, claims.get("displayName", String.class));
            return true;
        } catch (Exception e) {
            throw new BusinessException(401, "登录已失效，请重新登录");
        }
    }
}
