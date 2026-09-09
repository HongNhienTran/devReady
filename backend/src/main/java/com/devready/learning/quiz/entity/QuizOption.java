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
@Table(name = "quiz_options")
@NoArgsConstructor
public class QuizOption {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "question_id", nullable = false)
    private UUID questionId;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "is_correct", nullable = false)
    private Boolean isCorrect;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex;

    public QuizOption(UUID id, UUID questionId, String content, Boolean isCorrect, Integer orderIndex) {
        this.id = id;
        setQuestionId(questionId);
        setContent(content);
        setIsCorrect(isCorrect);
        setOrderIndex(orderIndex);
    }

    public void setQuestionId(UUID questionId) {
        if (questionId == null) {
            throw new IllegalArgumentException("Câu hỏi không tồn tại");
        }
        this.questionId = questionId;
    }

    public void setContent(String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Nội dung lựa chọn không được rỗng");
        }
        this.content = content;
    }

    public void setIsCorrect(Boolean isCorrect) {
        if (isCorrect == null) {
            throw new IllegalArgumentException("Trạng thái đáp án không hợp lệ");
        }
        this.isCorrect = isCorrect;
    }

    public void setOrderIndex(Integer orderIndex) {
        if (orderIndex == null || orderIndex < 1) {
            throw new IllegalArgumentException("Thứ tự lựa chọn không hợp lệ");
        }
        this.orderIndex = orderIndex;
    }

    @Override
    public String toString() {
        return "QuizOption{" +
                "id=" + id +
                ", questionId=" + questionId +
                ", content='" + content + '\'' +
                ", isCorrect=" + isCorrect +
                ", orderIndex=" + orderIndex +
                '}';
    }
}