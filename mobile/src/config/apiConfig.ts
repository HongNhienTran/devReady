import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Automatically detect host IP from Expo Go connection
const getDefaultHost = () => {
  // 1. Detect computer IP dynamically from Expo packager URL
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:8080`;
    }
  }

  // 2. Hardcoded fallback to current PC Wi-Fi LAN IP
  return 'http://192.168.1.7:8080';
};

export const API_CONFIG = {
  defaultBaseUrl: `${getDefaultHost()}/api/v1`,
  timeout: 15000,
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      refresh: '/auth/refresh-token',
      me: '/auth/me',
    },
    flashcards: {
      sets: '/flashcards/sets',
      filterOptions: '/flashcards/filter-options',
      setDetail: (id: string) => `/flashcards/sets/${id}`,
      startStudy: '/flashcards/study/start',
      rateCard: '/flashcards/study/rate-card',
      saveProgress: '/flashcards/study/progress',
      finishStudy: '/flashcards/study/finish',
      progress: (id: string) => `/flashcards/sets/${id}/progress`,
      cardsForAttempt: (attemptId: number) => `/flashcards/attempts/${attemptId}/cards`,
      todayChallenge: '/flashcards/challenges/today',
      startChallenge: (id: string) => `/flashcards/challenges/${id}/start`,
      reviewChallengeItem: (itemId: number) => `/flashcards/attempt-items/${itemId}`,
      completeChallenge: (id: string) => `/flashcards/challenges/${id}/complete`,
    },
    learningProgress: {
      get: (candidateId: string) => `/learning/progress/${candidateId}`,
      create: (candidateId: string) => `/learning/progress/${candidateId}`,
      update: (candidateId: string) => `/learning/progress/${candidateId}`,
    },
    quizzes: {
      list: '/quizzes',
      topics: '/quizzes/topics',
      detail: (id: number | string) => `/quizzes/${id}`,
    },
    quizAttempts: {
      start: (quizId: number | string) => `/quiz-attempts/${quizId}/start`,
      saveAnswer: (attemptId: number | string) => `/quiz-attempts/${attemptId}/answers`,
      submit: (attemptId: number | string) => `/quiz-attempts/${attemptId}/submit`,
      result: (attemptId: number | string) => `/quiz-attempts/${attemptId}/result`,
      myHistory: '/quiz-attempts/my-history',
    },
  },
};
