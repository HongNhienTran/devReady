package com.devready.interview.repository;

import com.devready.interview.entity.InterviewAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewAnswerRepository extends JpaRepository<InterviewAnswer, UUID> {

    List<InterviewAnswer> findByQuestionSessionIdOrderByAnsweredAtAsc(UUID sessionId);

    Optional<InterviewAnswer> findByQuestionId(UUID questionId);
}
