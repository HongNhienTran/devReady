package com.devready.admin.service;

import com.devready.admin.dto.response.AdminDashboardStatsResponse;

public interface AdminDashboardService {
    AdminDashboardStatsResponse getDashboardStats();
    int cleanupZombieSessions();
}
