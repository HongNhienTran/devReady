package com.devready.interview.repository;

import com.devready.interview.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, UUID> {

    List<InterviewQuestion> findBySessionIdOrderByOrderIndexAsc(UUID sessionId);

    Optional<InterviewQuestion> findFirstBySessionIdOrderByOrderIndexDesc(UUID sessionId);
}
