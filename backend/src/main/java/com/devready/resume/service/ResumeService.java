package com.devready.resume.service;

import com.devready.resume.dto.request.EvaluateCvRequest;
import com.devready.resume.dto.response.CvAnalysisResponse;
import com.devready.resume.dto.response.CvDataResponse;
import com.devready.resume.dto.response.CvResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface ResumeService {

    CvResponse uploadResume(UUID candidateId, MultipartFile file);

    CvAnalysisResponse evaluateResume(UUID candidateId, UUID cvId, EvaluateCvRequest request);

    List<CvResponse> getCandidateResumes(UUID candidateId);

    CvDataResponse getCvData(UUID candidateId, UUID cvId);

    List<CvAnalysisResponse> getCvAnalyses(UUID candidateId, UUID cvId);

    List<CvAnalysisResponse> getCandidateAnalysisHistory(UUID candidateId);

    CvResponse setDefaultCv(UUID candidateId, UUID cvId);

    void deleteCv(UUID candidateId, UUID cvId);

    com.devready.resume.dto.response.CvStructuredContentDto getStructuredCv(UUID candidateId, UUID cvId);

    com.devready.resume.dto.response.CvStructuredContentDto updateStructuredCv(UUID candidateId, UUID cvId, com.devready.resume.dto.response.CvStructuredContentDto structuredContent);

    CvAnalysisResponse reEvaluateStructuredCv(UUID candidateId, UUID cvId, com.devready.resume.dto.request.ReEvaluateCvRequest request);
}
