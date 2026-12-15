package com.devready.interview;

import com.devready.common.exception.BusinessException;
import com.devready.common.exception.ErrorCode;
import com.devready.common.exception.GlobalExceptionHandler;
import com.devready.common.security.UserPrincipal;
import com.devready.interview.controller.InterviewController;
import com.devready.interview.service.InterviewService;
import com.devready.interview.service.InterviewStreamingService;
import com.devready.interview.service.SampleJdService;
import com.devready.interview.service.TextToSpeechService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Khi dịch vụ AI không khả dụng, API phỏng vấn trả HTTP 503 kèm thông báo, không phải lỗi 500 chung chung. */
@ExtendWith(MockitoExtension.class)
class InterviewControllerAiUnavailableTest {

    private static final String AI_DOWN_MESSAGE = "Dịch vụ AI tổng hợp báo cáo hiện không khả dụng, vui lòng thử lại sau.";

    @Mock
    private InterviewService interviewService;
    @Mock
    private InterviewStreamingService streamingService;
    @Mock
    private TextToSpeechService textToSpeechService;
    @Mock
    private SampleJdService sampleJdService;

    @InjectMocks
    private InterviewController controller;

    private MockMvc mockMvc;
    private UUID candidateId;

    @BeforeEach
    void setUp() {
        candidateId = UUID.randomUUID();
        UserPrincipal principal = UserPrincipal.builder().id(candidateId).email("candidate@test.local").build();
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, List.of()));
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Kết thúc phiên khi AI không khả dụng: HTTP 503, mã lỗi AI_SERVICE_UNAVAILABLE và thông báo tiếng Việt")
    void finishInterview_AiUnavailable_Returns503() throws Exception {
        UUID sessionId = UUID.randomUUID();
        when(interviewService.finishInterview(eq(candidateId), eq(sessionId), any()))
                .thenThrow(new BusinessException(ErrorCode.AI_SERVICE_UNAVAILABLE, AI_DOWN_MESSAGE));

        mockMvc.perform(post("/interviews/{id}/finish", sessionId))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(ErrorCode.AI_SERVICE_UNAVAILABLE.getCode()))
                .andExpect(jsonPath("$.message").value(AI_DOWN_MESSAGE));
    }
}
