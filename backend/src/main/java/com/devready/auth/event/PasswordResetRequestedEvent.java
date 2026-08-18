package com.devready.auth.event;

import java.util.UUID;

public record PasswordResetRequestedEvent(
        UUID userId,
        String email,
        String fullName,
        String resetToken
) {
}
