package com.example.studentapi.controller;

import com.example.studentapi.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// Simple DTO classes for auth request/response
class AuthRequest {
    private String username;
    private String password;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}

class AuthResponse {
    private String token;
    public AuthResponse(String token) { this.token = token; }
    public String getToken() { return token; }
}

@RestController
public class AuthController {

    // For simplicity, using hardcoded username/password
    private final String ADMIN_USER = "admin";
    private final String ADMIN_PASS = "admin123";

    @Autowired
    private JwtUtil jwtUtil;

    // Login endpoints: POST /auth/login and POST /login
    @PostMapping({"/auth/login", "/login"})
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        // Check credentials (very simple for lab)
        if (ADMIN_USER.equals(request.getUsername()) && ADMIN_PASS.equals(request.getPassword())) {
            String token = jwtUtil.generateToken(request.getUsername());
            return ResponseEntity.ok(new AuthResponse(token));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
    }
}
