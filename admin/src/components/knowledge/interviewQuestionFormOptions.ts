import { SelectOption } from '@/components/ui/Select';

export const INTERVIEW_POSITION_OPTIONS: SelectOption[] = [
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer' },
  { value: 'AI_ENGINEER', label: 'AI Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA Automation' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
];

export const INTERVIEW_CATEGORY_OPTIONS: SelectOption[] = [
  { value: 'Java Core', label: 'Java Core' },
  { value: 'Spring Boot', label: 'Spring Boot' },
  { value: 'C#', label: 'C# / .NET' },
  { value: 'Node.js', label: 'Node.js' },
  { value: 'NestJS', label: 'NestJS' },
  { value: 'Python', label: 'Python' },
  { value: 'Django', label: 'Django' },
  { value: 'FastAPI', label: 'FastAPI' },
  { value: 'Golang', label: 'Golang' },
  { value: 'C++', label: 'C++' },
  { value: 'PHP', label: 'PHP' },
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'TypeScript', label: 'TypeScript' },
  { value: 'React', label: 'React' },
  { value: 'Next.js', label: 'Next.js' },
  { value: 'HTML', label: 'HTML' },
  { value: 'CSS', label: 'CSS' },
  { value: 'Flutter', label: 'Flutter' },
  { value: 'React Native', label: 'React Native' },
  { value: 'Android', label: 'Android' },
  { value: 'GraphQL', label: 'GraphQL' },
  { value: 'SQL & Database', label: 'SQL & Database' },
  { value: 'System Design', label: 'System Design' },
  { value: 'Design Patterns', label: 'Design Patterns' },
  { value: 'State Management', label: 'State Management' },
  { value: 'Performance', label: 'Performance' },
  { value: 'SEO', label: 'SEO' },
];

export const INTERVIEW_TARGET_LEVEL_OPTIONS: SelectOption[] = [
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
];

export const INTERVIEW_DIFFICULTY_OPTIONS: SelectOption[] = [
  { value: 'BASIC', label: 'Cơ bản' },
  { value: 'INTERMEDIATE', label: 'Trung bình' },
  { value: 'ADVANCED', label: 'Nâng cao' },
];

export function formatTargetLevelLabel(rawLevel?: string): string {
  if (!rawLevel || !rawLevel.trim()) return 'Intern';
  const upper = rawLevel.trim().toUpperCase();
  if (upper === 'INTERN' || upper === 'CƠ BẢN' || upper === 'CO BAN' || upper === 'BASIC') {
    return 'Intern';
  }
  if (
    upper === 'FRESHER' ||
    upper === 'TRUNG BÌNH' ||
    upper === 'TRUNG BINH' ||
    upper === 'INTERMEDIATE' ||
    upper === 'NÂNG CAO' ||
    upper === 'NANG CAO' ||
    upper === 'ADVANCED' ||
    upper === 'JUNIOR'
  ) {
    return 'Fresher';
  }
  return 'Intern';
}

export function formatDifficultyLabel(rawDifficulty?: string): string {
  if (!rawDifficulty || !rawDifficulty.trim()) return 'Cơ bản';
  const upper = rawDifficulty.trim().toUpperCase();
  if (upper === 'ADVANCED' || upper === 'NÂNG CAO' || upper === 'NANG CAO') {
    return 'Nâng cao';
  }
  if (upper === 'INTERMEDIATE' || upper === 'TRUNG BÌNH' || upper === 'TRUNG BINH') {
    return 'Trung bình';
  }
  return 'Cơ bản';
}

export function normalizeTargetLevelValue(raw?: string): 'INTERN' | 'FRESHER' | '' {
  if (!raw || !raw.trim()) return '';
  const upper = raw.trim().toUpperCase();
  if (upper === 'INTERN' || upper === 'CƠ BẢN' || upper === 'CO BAN' || upper === 'BASIC') {
    return 'INTERN';
  }
  if (
    upper === 'FRESHER' ||
    upper === 'TRUNG BÌNH' ||
    upper === 'TRUNG BINH' ||
    upper === 'INTERMEDIATE' ||
    upper === 'NÂNG CAO' ||
    upper === 'NANG CAO' ||
    upper === 'ADVANCED' ||
    upper === 'JUNIOR'
  ) {
    return 'FRESHER';
  }
  return '';
}

export function normalizeDifficultyValue(
  raw?: string
): 'BASIC' | 'INTERMEDIATE' | 'ADVANCED' | '' {
  if (!raw || !raw.trim()) return '';
  const upper = raw.trim().toUpperCase();
  if (upper === 'BASIC' || upper === 'CƠ BẢN' || upper === 'CO BAN') {
    return 'BASIC';
  }
  if (upper === 'INTERMEDIATE' || upper === 'TRUNG BÌNH' || upper === 'TRUNG BINH') {
    return 'INTERMEDIATE';
  }
  if (upper === 'ADVANCED' || upper === 'NÂNG CAO' || upper === 'NANG CAO') {
    return 'ADVANCED';
  }
  return '';
}

export const INTERVIEW_QUESTION_TYPE_OPTIONS: SelectOption[] = [
  { value: 'TECHNICAL', label: 'Chuyên môn Kỹ thuật (Technical Core)' },
  { value: 'CODING', label: 'Lập trình / Live Code (Coding)' },
  { value: 'SITUATIONAL', label: 'Tình huống Sự cố (Scenario / RCA)' },
  { value: 'BEHAVIORAL', label: 'Hành vi STAR (Behavioral)' },
  { value: 'WARM_UP', label: 'Khởi động / Giới thiệu (Warm-up)' },
];

export const INTERVIEW_MODULE_HINT_OPTIONS: SelectOption[] = [
  { value: 'CORE_FUNDAMENTALS', label: 'Kiến thức nền tảng (Core Fundamentals)' },
  { value: 'DATA_STRUCTURES', label: 'Cấu trúc dữ liệu & Giải thuật' },
  { value: 'DATABASE_ORM', label: 'Cơ sở dữ liệu & ORM' },
  { value: 'API_MICROSERVICES', label: 'API & Microservices' },
  { value: 'CONCURRENCY_ASYNC', label: 'Xử lý bất đồng bộ & Concurrency' },
  { value: 'SECURITY_AUTH', label: 'Bảo mật & Xác thực' },
  { value: 'TESTING_DEBUGGING', label: 'Kiểm thử & Gỡ lỗi' },
  { value: 'ARCHITECTURE_DESIGN', label: 'Kiến trúc & Design Patterns' },
  { value: 'PERFORMANCE_SCALING', label: 'Tối ưu hiệu năng & Scaling' },
];

export const INTERVIEW_CODE_LANGUAGE_OPTIONS: SelectOption[] = [
  { value: 'JAVA', label: 'Java' },
  { value: 'CSHARP', label: 'C#' },
  { value: 'JAVASCRIPT', label: 'JavaScript' },
  { value: 'TYPESCRIPT', label: 'TypeScript' },
  { value: 'PYTHON', label: 'Python' },
  { value: 'GO', label: 'Go (Golang)' },
  { value: 'CPP', label: 'C++' },
  { value: 'PHP', label: 'PHP' },
  { value: 'DART', label: 'Dart' },
  { value: 'KOTLIN', label: 'Kotlin' },
  { value: 'SQL', label: 'SQL' },
  { value: 'BASH', label: 'Bash / Shell' },
];

