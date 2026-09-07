import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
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
          <Ionicons name="sparkles" size={36} color={COLORS.primary} />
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

          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: COLORS.success }]}>
              {summary?.masteredCount || 0}
            </Text>
            <Text style={styles.statLabel}>Đã thuộc</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: COLORS.danger }]}>
              {summary?.difficultCount || 0}
            </Text>
            <Text style={styles.statLabel}>Cần ôn lại</Text>
          </View>
        </View>

        {summary?.isStreakUpdated && (
          <View style={styles.streakAlert}>
            <Ionicons name="flame" size={24} color="#F97316" />
            <View style={{ flex: 1 }}>
              <Text style={styles.streakTitle}>Chuỗi ngày học tăng lên!</Text>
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
          variant="outline"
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
    width: 72,
    height: 72,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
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
    backgroundColor: COLORS.background,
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
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  streakAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.3)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  streakTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#F97316',
  },
  streakDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  actionsContainer: {
    gap: SPACING.xs,
  },
});
