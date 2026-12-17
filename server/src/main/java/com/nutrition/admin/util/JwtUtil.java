package com.nutrition.admin.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    @Value("${nutrition.jwt.secret}")
    private String secret;

    @Value("${nutrition.jwt.expire-hours}")
    private int expireHours;

    public String generateToken(Long userId, String username) {
        Map<String, Object> claims = new HashMap<String, Object>();
        claims.put("userId", userId);
        claims.put("username", username);
        Date now = new Date();
        Date exp = new Date(now.getTime() + expireHours * 3600L * 1000L);
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(now)
                .setExpiration(exp)
                .signWith(SignatureAlgorithm.HS256, secret)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser().setSigningKey(secret).parseClaimsJws(token).getBody();
    }

    public Long getUserId(String token) {
        Object v = parse(token).get("userId");
        return Long.valueOf(String.valueOf(v));
    }

    public String getUsername(String token) {
        return parse(token).getSubject();
    }
}