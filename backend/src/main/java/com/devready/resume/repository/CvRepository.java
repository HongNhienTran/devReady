package com.devready.resume.repository;

import com.devready.resume.entity.Cv;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvRepository extends JpaRepository<Cv, UUID> {

    List<Cv> findByCandidateIdOrderByUploadedAtDesc(UUID candidateId);

    Optional<Cv> findByIdAndCandidateId(UUID id, UUID candidateId);

    Optional<Cv> findByCandidateIdAndIsDefaultTrue(UUID candidateId);

    long countByCandidateId(UUID candidateId);

    @Modifying
    @Query("UPDATE Cv c SET c.isDefault = false WHERE c.candidateId = :candidateId")
    void resetDefaultCvForCandidate(@Param("candidateId") UUID candidateId);
}
