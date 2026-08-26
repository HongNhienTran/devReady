package com.devready.ai.interview;

import com.devready.ai.interview.dto.AnswerEvaluationResult;
import com.devready.ai.interview.dto.GeneratedQuestionDto;
import com.devready.ai.interview.dto.InterviewLogEntry;
import com.devready.ai.interview.dto.InterviewReportResult;

import java.util.List;

public interface InterviewAiEngine extends InterviewQuestionGenerator, InterviewAnswerEvaluator {
}
