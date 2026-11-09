package com.devready.interview.service;

import com.devready.interview.dto.response.SampleJdResponse;

import java.util.List;

public interface SampleJdService {

    List<SampleJdResponse> getActiveSampleJds(String position, String level);
}

