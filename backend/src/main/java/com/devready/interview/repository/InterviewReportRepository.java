package com.devready.interview.repository;

import com.devready.interview.entity.InterviewReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface InterviewReportRepository extends JpaRepository<InterviewReport, UUID> {

    Optional<InterviewReport> findBySessionId(UUID sessionId);
}
