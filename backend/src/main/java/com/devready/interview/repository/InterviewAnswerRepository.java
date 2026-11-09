package com.devready.interview.repository;

import com.devready.interview.entity.InterviewAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewAnswerRepository extends JpaRepository<InterviewAnswer, UUID> {

    List<InterviewAnswer> findByQuestionSessionIdOrderByAnsweredAtAsc(UUID sessionId);

    Optional<InterviewAnswer> findByQuestionId(UUID questionId);

    @Query("SELECT a FROM InterviewAnswer a JOIN FETCH a.question q JOIN FETCH q.session s " +
           "WHERE s.id IN :sessionIds AND q.isReserve = false AND a.score IS NOT NULL")
    List<InterviewAnswer> findActiveWithQuestionBySessionIds(@Param("sessionIds") Collection<UUID> sessionIds);
}
