package com.devready.resume.repository;

import com.devready.resume.entity.CvData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CvDataRepository extends JpaRepository<CvData, UUID> {

    Optional<CvData> findByCvId(UUID cvId);
}
