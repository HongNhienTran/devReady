package com.devready.learning.quiz.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Getter
@Entity
@Table(name = "quiz_questions")
@NoArgsConstructor
public class QuizQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "quiz_id", nullable = false)
    private UUID quizId;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "explanation", columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;

    public QuizQuestion(UUID id, UUID quizId, String content, String explanation, Integer orderIndex) {
        this.id = id;
        setQuizId(quizId);
        setContent(content);
        setExplanation(explanation);
        setOrderIndex(orderIndex);
    }

    public void setQuizId(UUID quizId) {
        if (quizId == null) {
            throw new IllegalArgumentException("Quiz không tồn tại");
        }
        this.quizId = quizId;
    }

    public void setContent(String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung câu hỏi không được rỗng");
        }
        this.content = content;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public void setOrderIndex(Integer orderIndex) {
        if (orderIndex == null || orderIndex < 1) {
            throw new IllegalArgumentException("Thứ tự câu hỏi không hợp lệ");
        }
        this.orderIndex = orderIndex;
    }

    @Override
    public String toString() {
        return "QuizQuestion{" +
                "id=" + id +
                ", quizId=" + quizId +
                ", content='" + content + '\'' +
                ", explanation='" + explanation + '\'' +
                ", orderIndex=" + orderIndex +
                '}';
    }
}