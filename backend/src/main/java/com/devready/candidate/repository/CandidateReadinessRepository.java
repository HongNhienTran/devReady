package com.devready.candidate.repository;

import com.devready.candidate.entity.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CandidateReadinessRepository extends JpaRepository<Candidate, UUID> {

    @Query(value = """
        SELECT COUNT(*)
        FROM cv_analyses ca
        JOIN cvs c ON ca.cv_id = c.id
        WHERE c.candidate_id = :candidateId
        """, nativeQuery = true)
    long countCvAnalysesByCandidate(@Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT ca.score
        FROM cv_analyses ca
        JOIN cvs c ON ca.cv_id = c.id
        WHERE c.candidate_id = :candidateId
        ORDER BY ca.analyzed_at DESC
        LIMIT 1
        """, nativeQuery = true)
    Float findLatestCvScoreAll(@Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT ca.missing_skills
        FROM cv_analyses ca
        JOIN cvs c ON ca.cv_id = c.id
        WHERE c.candidate_id = :candidateId
        ORDER BY ca.analyzed_at DESC
        LIMIT 1
        """, nativeQuery = true)
    String findLatestCvMissingSkillsByCandidate(@Param("candidateId") UUID candidateId);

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
        SELECT ir.overall_score
        FROM interview_reports ir
        JOIN interview_sessions ises ON ir.session_id = ises.id
        WHERE ises.candidate_id = :candidateId
          AND ises.status = 'COMPLETED'
          AND ir.overall_score IS NOT NULL
          AND ir.overall_score > 0
          AND EXISTS (
            SELECT 1 FROM interview_questions iq
            JOIN interview_answers ia ON ia.question_id = iq.id
            WHERE iq.session_id = ises.id
          )
          AND ises.position IS NOT NULL
          AND (
            REPLACE(UPPER(TRIM(ises.position)), ' ', '_') = :positionName
            OR REPLACE(UPPER(TRIM(ises.position)), '_', ' ') = REPLACE(:positionName, '_', ' ')
            OR (:positionPattern IS NOT NULL AND ises.position ILIKE :positionPattern)
          )
        ORDER BY ir.evaluated_at ASC
        """, nativeQuery = true)
    java.util.List<Double> findChronologicalInterviewScoresByPosition(@Param("candidateId") UUID candidateId,
                                                                      @Param("positionName") String positionName,
                                                                      @Param("positionPattern") String positionPattern);

    @Query(value = """
        SELECT ir.overall_score
        FROM interview_reports ir
        JOIN interview_sessions ises ON ir.session_id = ises.id
        WHERE ises.candidate_id = :candidateId
          AND ises.status = 'COMPLETED'
          AND ir.overall_score IS NOT NULL
          AND ir.overall_score > 0
          AND EXISTS (
            SELECT 1 FROM interview_questions iq
            JOIN interview_answers ia ON ia.question_id = iq.id
            WHERE iq.session_id = ises.id
          )
        ORDER BY ir.evaluated_at ASC
        """, nativeQuery = true)
    java.util.List<Double> findChronologicalInterviewScoresAll(@Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT AVG(ir.overall_score)
        FROM interview_reports ir
        JOIN interview_sessions ises ON ir.session_id = ises.id
        WHERE ises.candidate_id = :candidateId
          AND ises.status = 'COMPLETED'
          AND ir.overall_score IS NOT NULL
          AND ir.overall_score > 0
          AND ises.position IS NOT NULL
          AND (
            REPLACE(UPPER(TRIM(ises.position)), ' ', '_') = :positionName
            OR REPLACE(UPPER(TRIM(ises.position)), '_', ' ') = REPLACE(:positionName, '_', ' ')
            OR (:positionPattern IS NOT NULL AND ises.position ILIKE :positionPattern)
          )
        """, nativeQuery = true)
    Double findAverageInterviewScoreByPosition(@Param("candidateId") UUID candidateId,
                                                 @Param("positionName") String positionName,
                                                 @Param("positionPattern") String positionPattern);

    @Query(value = """
        SELECT AVG(ir.overall_score)
        FROM interview_reports ir
        JOIN interview_sessions ises ON ir.session_id = ises.id
        WHERE ises.candidate_id = :candidateId
          AND ises.status = 'COMPLETED'
          AND ir.overall_score IS NOT NULL
          AND ir.overall_score > 0
        """, nativeQuery = true)
    Double findAverageInterviewScoreAll(@Param("candidateId") UUID candidateId);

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

    @Query(value = """
        SELECT c.file_name, cd.extracted_text
        FROM cvs c
        LEFT JOIN cv_data cd ON cd.cv_id = c.id
        WHERE c.id = :cvId AND c.candidate_id = :candidateId
        LIMIT 1
        """, nativeQuery = true)
    List<Object[]> findCvFileNameAndRawText(@Param("cvId") UUID cvId, @Param("candidateId") UUID candidateId);

    @Query(value = """
        SELECT fs.id, fs.title, fs.topic, fs.target_position
        FROM flashcard_sets fs
        ORDER BY fs.id ASC
        LIMIT 30
        """, nativeQuery = true)
    List<Object[]> findAvailableFlashcardSets();

    @Query(value = """
        SELECT q.id, q.title, q.topic, q.target_position
        FROM quizzes q
        ORDER BY q.id ASC
        LIMIT 30
        """, nativeQuery = true)
    List<Object[]> findAvailableQuizzes();
}
