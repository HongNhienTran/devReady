package com.devready.interview;

import com.devready.interview.enums.InterviewStage;
import com.devready.interview.enums.QuestionType;
import com.devready.interview.service.InterviewStateMachine;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class InterviewStateMachineTest {

    private InterviewStateMachine stateMachine;

    @BeforeEach
    void setUp() {
        stateMachine = new InterviewStateMachine();
    }

    @Test
    @DisplayName("Should transition smoothly through normal interview lifecycle")
    void testNormalLifecycleTransitions() {
        // 1. Initial / null -> GREETING
        assertEquals(InterviewStage.GREETING, stateMachine.determineNextStage(null, 0, 5, false));

        // 2. GREETING -> WARM_UP
        assertEquals(InterviewStage.WARM_UP, stateMachine.determineNextStage(InterviewStage.GREETING, 0, 5, false));

        // 3. WARM_UP -> TECHNICAL_CORE
        assertEquals(InterviewStage.TECHNICAL_CORE, stateMachine.determineNextStage(InterviewStage.WARM_UP, 1, 5, false));

        // 4. TECHNICAL_CORE -> TECHNICAL_CORE (when question index is 1)
        assertEquals(InterviewStage.TECHNICAL_CORE, stateMachine.determineNextStage(InterviewStage.TECHNICAL_CORE, 1, 5, false));

        // 5. TECHNICAL_CORE -> SYSTEM_SCENARIO (when question index >= 2 in 5-question mode)
        assertEquals(InterviewStage.SYSTEM_SCENARIO, stateMachine.determineNextStage(InterviewStage.TECHNICAL_CORE, 2, 5, false));

        // 6. SYSTEM_SCENARIO -> BEHAVIORAL_STAR
        assertEquals(InterviewStage.BEHAVIORAL_STAR, stateMachine.determineNextStage(InterviewStage.SYSTEM_SCENARIO, 3, 5, false));

        // 7. BEHAVIORAL_STAR -> WRAP_UP
        assertEquals(InterviewStage.WRAP_UP, stateMachine.determineNextStage(InterviewStage.BEHAVIORAL_STAR, 4, 5, false));

        // 8. WRAP_UP -> COMPLETED
        assertEquals(InterviewStage.COMPLETED, stateMachine.determineNextStage(InterviewStage.WRAP_UP, 5, 5, false));
    }

    @Test
    @DisplayName("Should transition to FOLLOW_UP_DEEP_DIVE when dynamic follow-up is triggered")
    void testFollowUpTransition() {
        // When AI detects deep technical keyword and hasFollowUp = true
        InterviewStage nextStage = stateMachine.determineNextStage(InterviewStage.TECHNICAL_CORE, 1, 5, true);
        assertEquals(InterviewStage.FOLLOW_UP_DEEP_DIVE, nextStage);

        // After completing follow-up at index 1, should return to TECHNICAL_CORE
        InterviewStage afterFollowUp = stateMachine.determineNextStage(InterviewStage.FOLLOW_UP_DEEP_DIVE, 1, 5, false);
        assertEquals(InterviewStage.TECHNICAL_CORE, afterFollowUp);

        // If follow-up happened later at index 3, should return to SYSTEM_SCENARIO
        InterviewStage afterLateFollowUp = stateMachine.determineNextStage(InterviewStage.FOLLOW_UP_DEEP_DIVE, 3, 5, false);
        assertEquals(InterviewStage.SYSTEM_SCENARIO, afterLateFollowUp);
    }

    @Test
    @DisplayName("Should correctly determine stage directly by QuestionType")
    void testDetermineStageByQuestionType() {
        assertEquals(InterviewStage.GREETING, stateMachine.determineStageByQuestionType(QuestionType.GREETING));
        assertEquals(InterviewStage.WARM_UP, stateMachine.determineStageByQuestionType(QuestionType.WARM_UP));
        assertEquals(InterviewStage.TECHNICAL_CORE, stateMachine.determineStageByQuestionType(QuestionType.TECHNICAL));
        assertEquals(InterviewStage.FOLLOW_UP_DEEP_DIVE, stateMachine.determineStageByQuestionType(QuestionType.FOLLOW_UP));
        assertEquals(InterviewStage.SYSTEM_SCENARIO, stateMachine.determineStageByQuestionType(QuestionType.SITUATIONAL));
        assertEquals(InterviewStage.BEHAVIORAL_STAR, stateMachine.determineStageByQuestionType(QuestionType.BEHAVIORAL));
        assertEquals(InterviewStage.WRAP_UP, stateMachine.determineStageByQuestionType(QuestionType.WRAP_UP));
        assertNotEquals(stateMachine.getStageTitle(InterviewStage.GREETING),
                stateMachine.getStageTitle(InterviewStage.WARM_UP));
    }

    @Test
    @DisplayName("Should correctly identify session completion and calculate progress")
    void testProgressAndCompletion() {
        assertTrue(stateMachine.isSessionCompleted(InterviewStage.COMPLETED));
        assertFalse(stateMachine.isSessionCompleted(InterviewStage.TECHNICAL_CORE));

        assertEquals(0, stateMachine.calculateProgressPercentage(InterviewStage.GREETING, 0, 8));
        assertEquals(100, stateMachine.calculateProgressPercentage(InterviewStage.COMPLETED, 8, 8));
        assertTrue(stateMachine.calculateProgressPercentage(InterviewStage.TECHNICAL_CORE, 2, 8) > 0);

        assertNotNull(stateMachine.getStageTitle(InterviewStage.TECHNICAL_CORE));
    }
}
