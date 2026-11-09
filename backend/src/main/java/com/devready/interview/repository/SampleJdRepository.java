package com.devready.interview.repository;

import com.devready.interview.entity.SampleJd;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SampleJdRepository extends JpaRepository<SampleJd, UUID> {

    List<SampleJd> findByIsActiveTrueOrderByCreatedAtAsc();

    List<SampleJd> findAllByOrderByUpdatedAtDesc();
}

