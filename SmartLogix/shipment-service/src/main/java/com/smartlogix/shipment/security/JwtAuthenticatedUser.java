package com.smartlogix.shipment.security;

public record JwtAuthenticatedUser(
        Long userId,
        String username,
        String role
) {
    public boolean isAdmin() {
        return "ROLE_ADMIN".equals(role);
    }
}
