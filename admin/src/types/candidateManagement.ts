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

