import {
  BookOpen,
  Lightbulb,
  FileCode,
  Bug,
  Terminal,
  ShieldCheck,
  Briefcase,
  Compass,
} from 'lucide-react';
import { InterviewModuleType } from '@/types';

export interface InterviewModuleConfig {
  key: InterviewModuleType;
  label: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
  icon: any;
  defaultEnabled: boolean;
  isCodingRequired: boolean;
  estimatedMinutesPerQuestion: {
    intern: number;
    fresher: number;
  };
}

export const INTERVIEW_MODULE_CONFIGS: InterviewModuleConfig[] = [
  {
    key: 'FUNDAMENTALS',
    label: 'Cơ sở lý thuyết & Nền tảng cốt lõi',
    shortLabel: 'Nền tảng',
    description: 'Kiến thức cốt lõi về ngôn ngữ lập trình, hệ điều hành, mạng, cơ sở dữ liệu và OOP.',
    badgeColor: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: BookOpen,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 2, fresher: 3 },
  },
  {
    key: 'PROBLEM_SOLVING',
    label: 'Tư duy giải quyết vấn đề & Thuật toán',
    shortLabel: 'Giải quyết vấn đề',
    description: 'Độ phức tạp thời gian/không gian, cấu trúc dữ liệu và phương pháp tiếp cận bài toán.',
    badgeColor: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: Lightbulb,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 3, fresher: 4 },
  },
  {
    key: 'CODE_READING',
    label: 'Đọc hiểu & Phân tích cấu trúc mã nguồn',
    shortLabel: 'Đọc hiểu mã',
    description: 'Đọc hiểu đoạn mã có sẵn, giải thích luồng thực thi và đánh giá code smells.',
    badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: FileCode,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 3, fresher: 4 },
  },
  {
    key: 'DEBUGGING',
    label: 'Gỡ lỗi & Tối ưu hóa hiệu năng',
    shortLabel: 'Gỡ lỗi & Tối ưu',
    description: 'Xác định bug tiềm ẩn, xử lý ngoại lệ, chống memory leak và tối ưu tốc độ xử lý.',
    badgeColor: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    icon: Bug,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 3, fresher: 4 },
  },
  {
    key: 'CODING',
    label: 'Lập trình thực hành (Viết mã trực tiếp)',
    shortLabel: 'Lập trình',
    description: 'Viết hàm logic, xử lý dữ liệu thực tế. (Nếu tắt: Cam kết AI tuyệt đối không yêu cầu viết code).',
    badgeColor: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    icon: Terminal,
    defaultEnabled: false, // Mặc định tắt để ưu tiên phỏng vấn phản xạ/giao tiếp; người dùng có thể bật
    isCodingRequired: true,
    estimatedMinutesPerQuestion: { intern: 5, fresher: 6 },
  },
  {
    key: 'TESTING',
    label: 'Kiểm thử phần mềm & Đảm bảo chất lượng',
    shortLabel: 'Kiểm thử',
    description: 'Viết Unit Test, thiết kế test case biên (Edge cases), mock dữ liệu và integration test.',
    badgeColor: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
    icon: ShieldCheck,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 2, fresher: 3 },
  },
  {
    key: 'PROJECT_EXPERIENCE',
    label: 'Kinh nghiệm dự án & Kiến trúc thực tế',
    shortLabel: 'Dự án & Kiến trúc',
    description: 'Kinh nghiệm triển khai dự án trong CV, mô hình kiến trúc, thiết kế REST API và Git workflow.',
    badgeColor: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    icon: Briefcase,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 3, fresher: 4 },
  },
  {
    key: 'LEARNING_OWNERSHIP',
    label: 'Tinh thần học hỏi & Trách nhiệm nghề nghiệp',
    shortLabel: 'Học hỏi & Trách nhiệm',
    description: 'Khả năng tự nghiên cứu công nghệ mới, tiếp nhận feedback, tinh thần làm việc nhóm và ownership.',
    badgeColor: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    icon: Compass,
    defaultEnabled: true,
    isCodingRequired: false,
    estimatedMinutesPerQuestion: { intern: 2, fresher: 3 },
  },
];

export interface DurationOption {
  minutes: number;
  label: string;
  badge: string;
  questionEstimate: string;
  recommendedFor: string;
}

export const INTERVIEW_DURATION_OPTIONS: DurationOption[] = [
  {
    minutes: 15,
    label: '15 phút',
    badge: 'Sơ loại cấp tốc',
    questionEstimate: '4 - 6 câu hỏi',
    recommendedFor: 'Phù hợp kiểm tra nhanh nền tảng kiến thức cơ bản & phản xạ',
  },
  {
    minutes: 30,
    label: '30 phút',
    badge: 'Tiêu chuẩn (Khuyên dùng)',
    questionEstimate: '6 - 8 câu hỏi',
    recommendedFor: 'Cân bằng hoàn hảo giữa lý thuyết, xử lý tình huống & dự án',
  },
  {
    minutes: 45,
    label: '45 phút',
    badge: 'Đánh giá chuyên sâu',
    questionEstimate: '8 - 10 câu hỏi',
    recommendedFor: 'Khảo sát sâu rộng năng lực kỹ thuật, debug và kiến trúc',
  },
  {
    minutes: 60,
    label: '60 phút',
    badge: 'Toàn diện thực chiến',
    questionEstimate: '10 - 12 câu hỏi',
    recommendedFor: 'Mô phỏng 1:1 buổi phỏng vấn chính thức tại doanh nghiệp',
  },
];

export const getModuleConfig = (moduleKey?: string): InterviewModuleConfig | undefined => {
  if (!moduleKey) return undefined;
  return INTERVIEW_MODULE_CONFIGS.find((m) => m.key === moduleKey.toUpperCase());
};

export const STANDARD_INTERVIEW_MODULES: InterviewModuleType[] = [
  'FUNDAMENTALS',
  'PROBLEM_SOLVING',
  'CODE_READING',
  'DEBUGGING',
  'TESTING',
  'PROJECT_EXPERIENCE',
  'LEARNING_OWNERSHIP',
];

export const ALL_INTERVIEW_MODULES: InterviewModuleType[] = [
  ...STANDARD_INTERVIEW_MODULES,
  'CODING',
];
