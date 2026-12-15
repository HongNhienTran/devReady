package com.devready.resume.repository;

import com.devready.resume.entity.Cv;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvRepository extends JpaRepository<Cv, UUID> {

    List<Cv> findByCandidateIdOrderByUploadedAtDesc(UUID candidateId);

    Optional<Cv> findByIdAndCandidateId(UUID id, UUID candidateId);

    long countByCandidateId(UUID candidateId);

    @Query("SELECT c.candidateId, COUNT(c) FROM Cv c WHERE c.candidateId IN :candidateIds GROUP BY c.candidateId")
    List<Object[]> countByCandidateIds(@Param("candidateIds") Collection<UUID> candidateIds);

    @Modifying
    @Query("UPDATE Cv c SET c.isDefault = false WHERE c.candidateId = :candidateId")
    void resetDefaultCvForCandidate(@Param("candidateId") UUID candidateId);
}
