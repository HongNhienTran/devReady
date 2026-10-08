package com.devready.candidate.repository;

import com.devready.candidate.entity.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CandidateReadinessRepository extends JpaRepository<Candidate, UUID> {

    @Query(value = """
        SELECT ca.score 
        FROM cv_analyses ca
        JOIN cvs c ON ca.cv_id = c.id
        WHERE c.candidate_id = :candidateId
          AND ca.target_position IS NOT NULL
          AND (
            REPLACE(UPPER(TRIM(ca.target_position)), ' ', '_') = :positionName
            OR REPLACE(UPPER(TRIM(ca.target_position)), '_', ' ') = REPLACE(:positionName, '_', ' ')
            OR (:positionPattern IS NOT NULL AND ca.target_position ILIKE :positionPattern)
          )
        ORDER BY ca.analyzed_at DESC
        LIMIT 1
        """, nativeQuery = true)
    Float findLatestCvScoreByPosition(@Param("candidateId") UUID candidateId,
                                      @Param("positionName") String positionName,
                                      @Param("positionPattern") String positionPattern);

    @Query(value = """
        SELECT ca.score 
        FROM cv_analyses ca
        JOIN cvs c ON ca.cv_id = c.id
        WHERE c.candidate_id = :candidateId
        ORDER BY ca.analyzed_at DESC
        LIMIT 1
        """, nativeQuery = true)
    Float findLatestCvScore(@Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT ir.overall_score
        FROM interview_reports ir
        JOIN interview_sessions ises ON ir.session_id = ises.id
        WHERE ises.candidate_id = :candidateId
          AND ises.status = 'COMPLETED'
          AND ises.position IS NOT NULL
          AND (
            REPLACE(UPPER(TRIM(ises.position)), ' ', '_') = :positionName
            OR REPLACE(UPPER(TRIM(ises.position)), '_', ' ') = REPLACE(:positionName, '_', ' ')
            OR (:positionPattern IS NOT NULL AND ises.position ILIKE :positionPattern)
          )
        ORDER BY ir.evaluated_at DESC
        LIMIT 1
        """, nativeQuery = true)
    Double findLatestInterviewScoreByPosition(@Param("candidateId") UUID candidateId,
                                              @Param("positionName") String positionName,
                                              @Param("positionPattern") String positionPattern);

    @Query(value = """
        SELECT AVG(ir.overall_score)
        FROM interview_reports ir
        JOIN interview_sessions ises ON ir.session_id = ises.id
        WHERE ises.candidate_id = :candidateId
          AND ises.status = 'COMPLETED'
        """, nativeQuery = true)
    Double findAverageInterviewScore(@Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT AVG(qa.score)
        FROM quiz_attempts qa
        WHERE qa.candidate_id = :candidateId
          AND qa.submitted_at IS NOT NULL
        """, nativeQuery = true)
    Double findAverageQuizScore(@Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT 
            CASE 
                WHEN COUNT(fai.id) = 0 THEN NULL
                ELSE (COUNT(CASE WHEN fai.is_difficult = false THEN 1 END) * 100.0) / COUNT(fai.id)
            END
        FROM flashcard_attempt_items fai
        JOIN flashcard_attempts fa ON fai.attempt_id = fa.id
        WHERE fa.candidate_id = :candidateId
        """, nativeQuery = true)
    Double findFlashcardMasteryRate(@Param("candidateId") UUID candidateId);
}
