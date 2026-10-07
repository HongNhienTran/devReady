import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  StudySession: { setId: string; title: string };
  StudySummary: { summary: any; setTitle: string };
  DailyChallengeStudy: { challengeId: string };
  QuizDetail: { quizId: string; title: string };
  QuizTake: { quizId: number | string; title: string; mode?: 'PRACTICE' | 'EXAM' };
  QuizResult: { attemptId: number | string; result?: any };
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  FlashcardsTab: undefined;
  QuizzesTab: undefined;
  ProfileTab: undefined;
};
