import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { FlashcardDeckCard } from '../../components/flashcard';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { flashcardApi } from '../../api/flashcardApi';
import { progressApi } from '../../api/progressApi';
import { LearningProgress, FlashcardSet } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

export const HomeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [recentSets, setRecentSets] = useState<FlashcardSet[]>([]);

  const loadData = useCallback(async () => {
    try {
      if (!user) return;

      try {
        const progressData = await progressApi.getLearningProgress(user.id);
        setProgress(progressData);
      } catch (e) {
        console.log('Error loading progress:', e);
      }

      try {
        const setsData = await flashcardApi.getFlashcardSets({ page: 0, size: 8 });
        setRecentSets(setsData.content || []);
      } catch (e) {
        console.log('Error loading recent sets:', e);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  const continueSet = useMemo(() => {
    return (
      recentSets.find(
        (s) =>
          s.status === 'IN_PROGRESS' ||
          (s.totalCards > 0 && s.masteredCards > 0 && s.masteredCards < s.totalCards)
      ) ||
      recentSets[0] ||
      null
    );
  }, [recentSets]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };



  return (
    <ScreenContainer
      scrollable
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />
      }
      contentContainerStyle={{ paddingBottom: SPACING.xxl }}
    >
      {/* 1. Candidate Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingName}>{user?.fullName || 'Ứng viên'}</Text>
        </View>
      </View>

      {/* 2. Thống kê hoạt động học tập (Chỉ tính số Flashcard và Quiz đã luyện tập) */}
      <Card elevated style={styles.learningCard}>
        <View style={styles.learningGrid}>
          <TouchableOpacity
            style={styles.learningCol}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('FlashcardsTab')}
          >
            <View style={[styles.learningIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="albums" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.learningNumber}>{progress?.totalCardsStudied || 0}</Text>
            <Text style={styles.learningLabel}>Flashcard đã luyện tập</Text>
          </TouchableOpacity>

          <View style={styles.learningDivider} />

          <TouchableOpacity
            style={styles.learningCol}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('QuizzesTab')}
          >
            <View style={[styles.learningIconBox, { backgroundColor: '#F0FDF4' }]}>
              <Ionicons name="help-circle" size={20} color="#16A34A" />
            </View>
            <Text style={[styles.learningNumber, { color: '#16A34A' }]}>
              {progress?.totalQuizzesTaken || 0}
            </Text>
            <Text style={styles.learningLabel}>Quiz đã luyện tập</Text>
          </TouchableOpacity>
        </View>
      </Card>



      {/* 4. Continue Learning (Tiếp tục học) */}
      <View style={[styles.sectionHeader, { marginTop: SPACING.xl }]}>
        <Text style={styles.sectionTitle}>Tiếp tục học</Text>
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('FlashcardsTab')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.viewAllText}>Tất cả →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: SPACING.md }} />
      ) : continueSet ? (
        <FlashcardDeckCard
          set={continueSet}
          variant="continue"
          onPress={() =>
            navigation.navigate('StudySession', { setId: continueSet.id, title: continueSet.title })
          }
        />
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Chưa có bộ flashcard nào được tải.</Text>
        </Card>
      )}

      {/* 5. Luyện đề trắc nghiệm */}
      <View style={[styles.sectionHeader, { marginTop: SPACING.xl }]}>
        <Text style={styles.sectionTitle}>Luyện đề trắc nghiệm</Text>
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('QuizzesTab')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.viewAllText}>Khám phá →</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => (navigation as any).navigate('QuizzesTab')}
      >
        <Card elevated style={styles.quizBannerCard}>
          <View style={styles.quizBannerRow}>
            <View style={styles.quizBannerIcon}>
              <Ionicons name="help-circle" size={24} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.quizBannerHeader}>
                <Text style={styles.quizBannerTitle}>Trắc Nghiệm Kiến Thức</Text>
                <Badge label="Thi Thử & Luyện Tập" variant="blue" />
              </View>
              <Text style={styles.quizBannerDesc}>
                Kiểm tra kiến thức Frontend, React, TypeScript với chấm điểm tự động và giải thích chi tiết.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
          </View>
        </Card>
      </TouchableOpacity>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  greetingSub: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  greetingName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  streakNumber: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '800',
    color: '#D97706',
  },
  streakLabel: {
    fontSize: FONT_SIZES.xs,
    color: '#B45309',
    fontWeight: '600',
  },
  learningCard: {
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  learningGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  learningCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  learningIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  learningNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  learningLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  learningDivider: {
    width: 1,
    height: 48,
    backgroundColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  viewAllText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },


  emptyCard: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  quizBannerCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quizBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  quizBannerIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  quizBannerTitle: {
    fontSize: FONT_SIZES.sm + 1,
    fontWeight: '800',
    color: COLORS.text,
  },
  quizBannerDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
