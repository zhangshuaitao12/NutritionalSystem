package com.nutrition.clinic.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class ClinicJwtUtil {

    @Value("${nutrition.clinic.jwt.secret}")
    private String secret;

    @Value("${nutrition.clinic.jwt.expire-hours}")
    private int expireHours;

    public String createToken(String userId, String loginId, String displayName) {
        Map<String, Object> claims = new HashMap<String, Object>();
        claims.put("uid", userId);
        claims.put("loginId", loginId);
        claims.put("displayName", displayName);
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(loginId)
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + expireHours * 3600_000L))
                .signWith(SignatureAlgorithm.HS256, secret)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser().setSigningKey(secret).parseClaimsJws(token).getBody();
    }
}
