package com.devready.interview.repository;

import com.devready.interview.entity.InterviewSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewSessionRepository extends JpaRepository<InterviewSession, UUID> {

    List<InterviewSession> findByCandidateIdOrderByCreatedAtDesc(UUID candidateId);

    Optional<InterviewSession> findByIdAndCandidateId(UUID id, UUID candidateId);

    @Query("SELECT s FROM InterviewSession s LEFT JOIN FETCH s.questions q WHERE s.id = :id AND s.candidateId = :candidateId")
    Optional<InterviewSession> findByIdAndCandidateIdWithQuestions(@Param("id") UUID id, @Param("candidateId") UUID candidateId);
}
