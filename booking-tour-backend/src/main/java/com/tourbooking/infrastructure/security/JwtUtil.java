package com.tourbooking.infrastructure.security;

import com.tourbooking.domain.refreshtoken.TokenType;
import com.tourbooking.domain.role.RoleType;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Objects;

@Component
public class JwtUtil {
    @Value("${spring.app.jwt.secret}")
    private String secretKey;

    @Value("${spring.app.jwt.access-token-expiration}")
    private Long expiration;

    @Value("${spring.app.jwt.refresh-token-expiration}")
    private Long expirationRefresh;

    private SecretKey getKey(){
        byte[] bytes = this.secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(bytes);
    }

    private String createToken(String username, RoleType roleType, TokenType tokenType,Long expiration ){
        return Jwts.builder()
                .signWith(this.getKey())
                .claim("role",roleType)
                .claim("type",tokenType) //
                .subject(username)
                .expiration(new Date(System.currentTimeMillis()+expiration))
                .issuedAt(new Date())
                .compact();
    }

    public String createAccessToken(String username, RoleType roleType){
        return this.createToken(username,roleType,TokenType.ACCESS,this.expiration);
    }

    public String createRefreshToken(String username, RoleType roleType){
        return this.createToken(username,roleType,TokenType.REFRESH,this.expirationRefresh);
    }

    public String extractUsername(String token){
        return Jwts.parser()
                .verifyWith(this.getKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    public String extractRole(String token){
        return Jwts.parser()
                .verifyWith(this.getKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get("role",String.class);
    }

    private String extractTokenType(String token){
        return Jwts.parser()
                .verifyWith(this.getKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get("type",String.class);
    }

    public boolean isAccessToken(String token){
        return Objects.equals(TokenType.ACCESS.toString(),this.extractTokenType(token));
    }

    public boolean isRefreshToken(String token){
        return Objects.equals(TokenType.REFRESH.toString(),this.extractTokenType(token));
    }

}
