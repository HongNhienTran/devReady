package com.devready.resume.service;

import com.devready.ai.cv.dto.CvStructuredContentDto;
import com.devready.resume.dto.request.EvaluateCvRequest;
import com.devready.resume.dto.request.OptimizeBulletRequest;
import com.devready.resume.dto.request.ReEvaluateCvRequest;
import com.devready.resume.dto.response.CvAnalysisResponse;
import com.devready.resume.dto.response.CvDataResponse;
import com.devready.resume.dto.response.CvResponse;
import com.devready.resume.dto.response.OptimizeBulletResponse;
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

    CvStructuredContentDto getStructuredCv(UUID candidateId, UUID cvId);

    CvStructuredContentDto updateStructuredCv(UUID candidateId, UUID cvId, CvStructuredContentDto structuredContent);

    CvAnalysisResponse reEvaluateStructuredCv(UUID candidateId, UUID cvId, ReEvaluateCvRequest request);

    OptimizeBulletResponse optimizeBullet(OptimizeBulletRequest request);
}
