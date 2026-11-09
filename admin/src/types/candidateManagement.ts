// ============================================================================
// TYPES & INTERFACES CHO QUẢN LÝ ỨNG VIÊN (CANDIDATE MANAGEMENT)
// ============================================================================

export type TargetPositionCode =
  | 'UNSET'
  | 'BACKEND_DEVELOPER'
  | 'FRONTEND_DEVELOPER'
  | 'FULLSTACK_DEVELOPER'
  | 'MOBILE_DEVELOPER'
  | 'DEVOPS_ENGINEER'
  | 'DATA_ENGINEER'
  | 'AI_ENGINEER'
  | 'QA_AUTOMATION';

export type AccountStatus = 'active' | 'locked';

export type CandidateFilterSegment =
  | 'all'
  | 'activated'
  | 'active_7d'
  | 'inactive_over_7d';

export interface Candidate {
  id: string;
  initials: string;
  name: string;
  email: string;
  phone?: string;
  targetPosition: TargetPositionCode | string;
  targetPositionLabel: string;
  interviewsCount: number;
  cvAtsCount: number;
  registeredAt: string;
  daysSinceSignup: number;
  lastActiveDaysAgo: number | null;
  lastActiveLabel: string;
  accountStatus: AccountStatus;
  reengagementSentAt: string | null;
}

export interface CandidateMetrics {
  total: number;
  totalAccounts: number;
  activated: Candidate[];
  active7d: Candidate[];
  inactiveOver7d: Candidate[];
  pendingReengage: Candidate[];
  activationRate: number;
  active7dRate: number;
  unsetCount: number;
  backendCount: number;
  positionsCountMap: Record<string, number>;
}

// ============================================================================
// DỮ LIỆU MOCK KHỞI TẠO (XEM TRƯỚC TRÊN GIAO DIỆN)
// ============================================================================
export const SYSTEM_TOTAL_ACCOUNTS = 5; // 4 Ứng viên + 1 Admin

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'cand-1',
    initials: 'M',
    name: 'minh 2',
    email: 'use2@gmail.com',
    targetPosition: 'UNSET',
    targetPositionLabel: 'Chưa thiết lập',
    interviewsCount: 2,
    cvAtsCount: 1,
    registeredAt: '29/10/2026',
    daysSinceSignup: 5,
    lastActiveDaysAgo: 1,
    lastActiveLabel: '1 ngày trước',
    accountStatus: 'active',
    reengagementSentAt: null,
  },
  {
    id: 'cand-2',
    initials: 'G',
    name: 'Google Candidate',
    email: 'google.user@gmail.com',
    targetPosition: 'UNSET',
    targetPositionLabel: 'Chưa thiết lập',
    interviewsCount: 0,
    cvAtsCount: 0,
    registeredAt: '21/10/2026',
    daysSinceSignup: 13,
    lastActiveDaysAgo: null,
    lastActiveLabel: 'Chưa hoạt động',
    accountStatus: 'active',
    reengagementSentAt: null,
  },
  {
    id: 'cand-3',
    initials: 'N',
    name: 'Người dùng 1',
    email: '0user1@gmail.com',
    targetPosition: 'UNSET',
    targetPositionLabel: 'Chưa thiết lập',
    interviewsCount: 2,
    cvAtsCount: 2,
    registeredAt: '27/10/2026',
    daysSinceSignup: 7,
    lastActiveDaysAgo: 2,
    lastActiveLabel: '2 ngày trước',
    accountStatus: 'active',
    reengagementSentAt: null,
  },
  {
    id: 'cand-4',
    initials: 'N',
    name: 'Nguyễn Văn Ứng Viên',
    email: 'candidate@devready.com',
    phone: '0901234567',
    targetPosition: 'BACKEND_DEVELOPER',
    targetPositionLabel: 'BACKEND_DEVELOPER',
    interviewsCount: 0,
    cvAtsCount: 0,
    registeredAt: '24/10/2026',
    daysSinceSignup: 10,
    lastActiveDaysAgo: null,
    lastActiveLabel: 'Chưa hoạt động',
    accountStatus: 'active',
    reengagementSentAt: null,
  },
];

