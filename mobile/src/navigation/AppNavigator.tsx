import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { AuthNavigator } from './AuthNavigator';
import { TabNavigator } from './TabNavigator';
import { StudySessionScreen } from '../screens/flashcard/StudySessionScreen';
import { StudySummaryScreen } from '../screens/flashcard/StudySummaryScreen';
import { DailyChallengeStudyScreen } from '../screens/flashcard/DailyChallengeStudyScreen';
import { QuizTakeScreen } from '../screens/quiz/QuizTakeScreen';
import { QuizResultScreen } from '../screens/quiz/QuizResultScreen';
import { useAuthStore } from '../store/authStore';
import { COLORS, FONT_SIZES, RADIUS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, checkAuthStatus } = useAuthStore();

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  if (isLoading) {
    return (
      <View style={styles.splashContainer}>
        <View style={styles.splashBadge}>
          <Ionicons name="sparkles" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.splashTitle}>
          dev<Text style={{ color: COLORS.primary }}>Ready</Text>
        </Text>
        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: 'slide_from_right',
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen
              name="StudySession"
              component={StudySessionScreen}
              options={{ animation: 'fade_from_bottom', gestureEnabled: false }}
            />
            <Stack.Screen
              name="StudySummary"
              component={StudySummaryScreen}
              options={{ animation: 'fade', gestureEnabled: false }}
            />
            <Stack.Screen
              name="DailyChallengeStudy"
              component={DailyChallengeStudyScreen}
              options={{ animation: 'fade_from_bottom', gestureEnabled: false }}
            />
            <Stack.Screen
              name="QuizTake"
              component={QuizTakeScreen}
              options={{ animation: 'fade_from_bottom', gestureEnabled: false }}
            />
            <Stack.Screen
              name="QuizResult"
              component={QuizResultScreen}
              options={{ animation: 'fade', gestureEnabled: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashBadge: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.xl,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...COLORS.shadow,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
});
