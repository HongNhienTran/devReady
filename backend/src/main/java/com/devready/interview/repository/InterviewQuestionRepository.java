package com.devready.interview.repository;

import com.devready.interview.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, UUID> {

    List<InterviewQuestion> findBySessionIdOrderByOrderIndexAsc(UUID sessionId);

    Optional<InterviewQuestion> findFirstBySessionIdOrderByOrderIndexDesc(UUID sessionId);

    @Query("SELECT q.session.id, COUNT(q) FROM InterviewQuestion q WHERE q.session.id IN :sessionIds GROUP BY q.session.id")
    List<Object[]> countQuestionsBySessionIds(@Param("sessionIds") Collection<UUID> sessionIds);
}
