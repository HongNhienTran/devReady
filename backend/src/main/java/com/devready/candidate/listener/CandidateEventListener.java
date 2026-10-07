package com.devready.candidate.listener;

import com.devready.auth.event.UserRegisteredEvent;
import com.devready.candidate.entity.Candidate;
import com.devready.candidate.repository.CandidateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class CandidateEventListener {

    private final CandidateRepository candidateRepository;

    @ApplicationModuleListener
    public void onUserRegistered(UserRegisteredEvent event) {
        if (!candidateRepository.existsById(event.userId())) {
            Candidate candidate = Candidate.builder()
                    .id(event.userId())
                    .avatar("/devie.svg")
                    .build();
            candidateRepository.save(candidate);
            log.info("Candidate profile initialized with default avatar /devie.svg for user ID: {}", event.userId());
        }
    }
}
