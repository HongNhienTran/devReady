package com.devready.learning.quiz.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "quiz_questions")
@NoArgsConstructor
public class QuizQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    @Column(name = "quiz_id", nullable = false)
    private Long quizId;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "code_snippet", columnDefinition = "TEXT")
    private String codeSnippet;

    @Column(name = "short_answer", columnDefinition = "TEXT")
    private String shortAnswer;

    @Column(name = "references_url", columnDefinition = "TEXT")
    private String referencesUrl;

    @Column(name = "explanation", columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex = 1;

    public QuizQuestion(Long id, Long quizId, String content, String codeSnippet,
                        String shortAnswer, String referencesUrl, String explanation, Integer orderIndex) {
        this.id = id;
        this.quizId = quizId;
        this.content = content;
        this.codeSnippet = codeSnippet;
        this.shortAnswer = shortAnswer;
        this.referencesUrl = referencesUrl;
        this.explanation = explanation;
        this.orderIndex = orderIndex != null ? orderIndex : 1;
    }
}