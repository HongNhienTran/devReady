import { Career, Position } from './index';

export type ProfileTab = 'info' | 'cv' | 'history' | 'security';

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  major: string;
}

export interface ExperienceItem {
  id: string;
  position: string;
  level: string;
  durationNumber: number;
  durationUnit: 'MONTH' | 'YEAR';
  company?: string;
}

export const DEGREE_OPTIONS = [
  { value: '', label: '-- Chọn bằng cấp / học vị --' },
  { value: 'Kỹ sư', label: 'Kỹ sư' },
  { value: 'Đại học / Cử nhân', label: 'Đại học / Cử nhân' },
  { value: 'Cao đẳng', label: 'Cao đẳng' },
  { value: 'Sinh viên (Đang theo học)', label: 'Sinh viên (Đang theo học)' },
  { value: 'Trung cấp / Nghề', label: 'Trung cấp / Chứng chỉ nghề' },
  { value: 'Tự học / Trái ngành (Bootcamp, Khóa học)', label: 'Tự học / Trái ngành (Bootcamp, Khóa học)' },
];

export const EXPERIENCE_LEVEL_OPTIONS = [
  { value: 'INTERN', label: 'Intern (Thực tập sinh)' },
  { value: 'FRESHER', label: 'Fresher (Mới tốt nghiệp / Người mới)' },
];

export const TARGET_LEVEL_OPTIONS = [
  { value: 'INTERN', label: 'Intern (Thực tập sinh)' },
  { value: 'FRESHER', label: 'Fresher (Mới tốt nghiệp)' },
];

export const POSITION_OPTIONS: { value: Position; label: string }[] = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps / Cloud Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI / Machine Learning Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA / Automation Tester' },
];

export const POSITION_TO_CAREER_MAP: Record<string, Career> = {
  FRONTEND_DEVELOPER: 'SOFTWARE_ENGINEERING',
  BACKEND_DEVELOPER: 'SOFTWARE_ENGINEERING',
  FULLSTACK_DEVELOPER: 'SOFTWARE_ENGINEERING',
  MOBILE_DEVELOPER: 'SOFTWARE_ENGINEERING',
  QA_AUTOMATION: 'SOFTWARE_ENGINEERING',
  DEVOPS_ENGINEER: 'CLOUD_DEVOPS',
  DATA_ENGINEER: 'DATA_AI',
  AI_ENGINEER: 'DATA_AI',
};

export const VIETNAM_PROVINCES = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Hải Phòng',
  'Bình Dương',
  'Đồng Nai',
  'Bà Rịa - Vũng Tàu',
  'An Giang',
  'Bắc Giang',
  'Bắc Kạn',
  'Bạc Liêu',
  'Bắc Ninh',
  'Bến Tre',
  'Bình Định',
  'Bình Phước',
  'Bình Thuận',
  'Cà Mau',
  'Cao Bằng',
  'Đắk Lắk',
  'Đắk Nông',
  'Điện Biên',
  'Đồng Tháp',
  'Gia Lai',
  'Hà Giang',
  'Hà Nam',
  'Hà Tĩnh',
  'Hải Dương',
  'Hậu Giang',
  'Hòa Bình',
  'Hưng Yên',
  'Khánh Hòa',
  'Kiên Giang',
  'Kon Tum',
  'Lai Châu',
  'Lâm Đồng',
  'Lạng Sơn',
  'Lào Cai',
  'Long An',
  'Nam Định',
  'Nghệ An',
  'Ninh Bình',
  'Ninh Thuận',
  'Phú Thọ',
  'Phú Yên',
  'Quảng Bình',
  'Quảng Nam',
  'Quảng Ngãi',
  'Quảng Ninh',
  'Quảng Trị',
  'Sóc Trăng',
  'Sơn La',
  'Tây Ninh',
  'Thái Bình',
  'Thái Nguyên',
  'Thanh Hóa',
  'Thừa Thiên Huế',
  'Tiền Giang',
  'Trà Vinh',
  'Tuyên Quang',
  'Vĩnh Long',
  'Vĩnh Phúc',
  'Yên Bái',
  'Tỉnh / Thành khác',
];
