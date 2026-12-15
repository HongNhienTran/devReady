package com.devready.interview.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/** Tách tên dự án trong CV để LLM đặt câu hỏi tình huống gắn với dự án ứng viên đã làm. */
class CvProjectExtractorTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    @DisplayName("Tiêu đề dạng 'Tên | Vai trò' kèm dòng thời gian riêng: lấy đúng tên, bỏ qua mốc thời gian")
    void pipeTitlesWithDateLines() {
        String cv = """
                LE HOANG NAM
                Mobile Developer Intern
                PROFESSIONAL SUMMARY
                Hands-on experience through academic and personal projects. Familiar with React Native.
                TECHNICAL SKILLS
                 React Native, Expo
                PROJECTS
                 FitTrack - Workout & Habit Tracker App | Mobile Developer, Team Project
                 Mar 2026 - Jun 2026

                • Built responsive workout logging screens using React Native.
                • GitHub: github.com/hoangnam-demo/fittrack-app
                 QuickNote - Offline Notes & Reminder App | Mobile Developer, Personal Project
                 Jan 2026 - Feb 2026

                • Organized source code with Git and maintained project history on GitHub.
                 ExpenseLite - Personal Expense Manager | Mobile Developer, Personal Project
                 Oct 2025 - Nov 2025
                """;

        assertEquals(List.of(
                "FitTrack - Workout & Habit Tracker App",
                "QuickNote - Offline Notes & Reminder App",
                "ExpenseLite - Personal Expense Manager"), CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("Mô tả không có gạch đầu dòng và footer in hoa không bị nhận nhầm là dự án")
    void unbulletedDescriptionsAndUppercaseFooter() {
        String cv = """
                SELECTED PROJECTS
                 devReady - Intelligent Interview Practice Platform | Frontend Developer | Team Project
                 Aug 2026 - Nov 2026

                A web platform for technical interview preparation through flashcards, quizzes, and AI-assisted interview practice.
                Integrated REST APIs for flashcard sets, quizzes, attempts, and candidate learning progress.
                 Hotel Booking & Payment Web Application | Web Developer | Academic Project

                A hotel reservation application covering room booking, wallet, and online payment workflows.
                GitHub: Frontend | Backend
                NGUYEN VAN A | FRONTEND DEVELOPER INTERN
                """;

        assertEquals(List.of(
                "devReady - Intelligent Interview Practice Platform",
                "Hotel Booking & Payment Web Application"), CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("Tiêu đề đứng riêng một dòng, dòng sau là vai trò kèm thời gian (CV xuất từ PDF)")
    void standaloneTitleFollowedByRoleAndDate() {
        String cv = """
                PROJECTS\s

                Online cosmetics website\s

                Fullstack Developer Sept 2025 – Dec 2025\s

                • Description: Building an online cosmetics e-commerce platform.
                • Backend:\s
                ◦ Implemented RESTful APIs using Spring Boot 3.
                • Github:\s
                https://github.com/demo-user/cosmetics-ecommerce-fe
                https://zalo.me/0900000000
                mailto:candidate@example.com
                """;

        assertEquals(List.of("Online cosmetics website"), CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("CV tiếng Việt: mục DỰ ÁN, dòng vai trò không có ngày bị bỏ qua, dừng khi sang mục khác")
    void vietnameseSectionStopsAtNextSection() {
        String cv = """
                DỰ ÁN CÁ NHÂN
                1. Website bán hàng thời trang
                Thành viên nhóm
                - Xây dựng API bằng Spring Boot.
                2. Ứng dụng đặt lịch khám bệnh (09/2025 - nay)
                HỌC VẤN
                Đại học Công nghiệp TP.HCM
                """;

        assertEquals(List.of("Website bán hàng thời trang", "Ứng dụng đặt lịch khám bệnh"),
                CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("Tên dự án viết in hoa không bị nhận nhầm là tiêu đề mục khác")
    void uppercaseProjectTitles() {
        String cv = """
                DỰ ÁN
                E-COMMERCE WEBSITE
                FULLSTACK DEVELOPER SEPT 2025 – DEC 2025
                - Xây dựng giỏ hàng và thanh toán.
                LIBRARY MANAGEMENT SYSTEM | BACKEND DEVELOPER
                SEPT 2024 - DEC 2024
                - Thiết kế REST API.
                HỌC VẤN
                ĐẠI HỌC CÔNG NGHIỆP
                """;

        assertEquals(List.of("E-COMMERCE WEBSITE", "LIBRARY MANAGEMENT SYSTEM"), CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("Dòng in hoa chỉ ghi ngày hoặc vai trò sau tên viết thường không cắt ngang mục dự án")
    void uppercaseDateAndRoleLinesKeepSection() {
        String cv = """
                PROJECTS
                Chat App
                SEPT 2025 - DEC 2025
                FRONTEND DEVELOPER
                - Built realtime chat with Socket.IO.
                Task Manager
                Frontend Developer | Team Project
                PUBLICATIONS
                Some Paper Title
                """;

        assertEquals(List.of("Chat App", "Task Manager"), CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("Không có mục dự án riêng: dùng nhãn 'Dự án: X', bỏ học bổng")
    void labeledProjectsFallback() {
        String cv = """
                Kinh nghiệm
                Dự án: Hệ thống quản lý thư viện
                Dự án: Học bổng khuyến khích học tập
                Project: Chat app realtime với Socket.IO
                """;

        assertEquals(List.of("Hệ thống quản lý thư viện", "Chat app realtime với Socket.IO"),
                CvProjectExtractor.fromText(cv));
    }

    @Test
    @DisplayName("Câu 'academic and personal projects.' trong phần tóm tắt không mở mục dự án")
    void summaryMentionIsNotASection() {
        String cv = """
                Built mobile apps through academic and personal projects.
                Project managers praised my work.
                Jan 2026 - Feb 2026
                """;

        assertTrue(CvProjectExtractor.fromText(cv).isEmpty());
    }

    @Test
    @DisplayName("structuredContent: lấy tên dự án, bỏ dự án mẫu cũ, tối đa 3 dự án")
    void structuredContent() {
        String json = """
                {"projects":[
                  {"name":"Hệ Thống Phần Mềm Chính"},
                  {"name":"FitTrack - Workout & Habit Tracker App"},
                  {"name":"QuickNote"},
                  {"name":"ExpenseLite"},
                  {"name":"Fourth"}
                ]}
                """;

        assertEquals(List.of("FitTrack - Workout & Habit Tracker App", "QuickNote", "ExpenseLite"),
                CvProjectExtractor.fromStructuredContent(json, objectMapper));
        assertTrue(CvProjectExtractor.fromStructuredContent("not json", objectMapper).isEmpty());
        assertTrue(CvProjectExtractor.fromStructuredContent(null, objectMapper).isEmpty());
    }
}
