import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export const StudySummaryScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'StudySummary'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { summary, setTitle } = route.params;

  return (
    <ScreenContainer scrollable safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.trophyCircle}>
          <Ionicons name="sparkles" size={32} color="#D97706" />
        </View>
        <Text style={styles.title}>Hoàn Thành Phiên Học!</Text>
        <Text style={styles.subtitle}>{setTitle}</Text>
      </View>

      <Card elevated style={styles.summaryCard}>
        <Text style={styles.cardHeader}>Kết quả học tập</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{summary?.totalStudied || 0}</Text>
            <Text style={styles.statLabel}>Tổng thẻ đã học</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
            <Text style={[styles.statValue, { color: COLORS.successDark }]}>
              {summary?.masteredCount || 0}
            </Text>
            <Text style={[styles.statLabel, { color: COLORS.successDark }]}>Đã thuộc</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
            <Text style={[styles.statValue, { color: COLORS.dangerDark }]}>
              {summary?.difficultCount || 0}
            </Text>
            <Text style={[styles.statLabel, { color: COLORS.dangerDark }]}>Cần ôn lại</Text>
          </View>
        </View>

        {summary?.isStreakUpdated && (
          <View style={styles.streakAlert}>
            <Ionicons name="flame" size={24} color="#D97706" />
            <View style={{ flex: 1 }}>
              <Text style={styles.streakTitle}>Chuỗi ngày học tăng lên! 🎉</Text>
              <Text style={styles.streakDesc}>
                Bạn hiện đang giữ chuỗi {summary?.streakCount || 1} ngày học liên tiếp.
              </Text>
            </View>
          </View>
        )}
      </Card>

      <View style={styles.actionsContainer}>
        <Button
          title="Về Trang Chủ"
          variant="primary"
          size="lg"
          onPress={() => navigation.navigate('Main', { screen: 'HomeTab' } as any)}
        />
        <Button
          title="Chọn Bộ Thẻ Khác"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('Main', { screen: 'FlashcardsTab' } as any)}
          style={{ marginTop: SPACING.sm }}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginVertical: SPACING.xl,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...COLORS.shadow,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  summaryCard: {
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  cardHeader: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs - 2,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
  streakAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  streakTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#D97706',
  },
  streakDesc: {
    fontSize: FONT_SIZES.xs,
    color: '#B45309',
    marginTop: 2,
  },
  actionsContainer: {
    gap: SPACING.xs,
  },
});
