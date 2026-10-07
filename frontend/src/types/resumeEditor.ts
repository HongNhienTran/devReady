export interface CvProjectDto {
  name: string;
  role?: string;
  duration?: string;
  technologies?: string[];
  bulletPoints?: string[];
}

export interface CvExperienceDto {
  company: string;
  position: string;
  duration?: string;
  location?: string;
  descriptions?: string[];
}

export interface CvEducationDto {
  school: string;
  degree?: string;
  fieldOfStudy?: string;
  duration?: string;
  gpa?: string;
}

export interface CvStructuredContentDto {
  fullName?: string;
  email?: string;
  phone?: string;
  title?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  summary?: string;
  skills?: string[];
  categorizedSkills?: Record<string, string[]>;
  softSkills?: string[];
  projects?: CvProjectDto[];
  experience?: CvExperienceDto[];
  education?: CvEducationDto[];
  certifications?: string[];
  awards?: string[];
}

export interface ReEvaluateCvRequest {
  position: string;
  level?: string;
  techStack?: string[];
  jobDescription?: string;
  structuredContent?: CvStructuredContentDto;
}
