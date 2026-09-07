import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface QuizMockItem {
  id: string;
  logo: string;
  title: string;
  topic: string;
  totalQuestions: number;
  durationMinutes: number;
  hasTaken: boolean;
  lastScore?: number;
}

const MOCK_QUIZZES: QuizMockItem[] = [
  { id: 'q1', logo: 'JS', topic: 'JavaScript', title: 'Cú pháp & Phương thức JavaScript Cốt Lõi', totalQuestions: 20, durationMinutes: 20, hasTaken: true, lastScore: 18 },
  { id: 'q2', logo: 'JS', topic: 'JavaScript', title: 'ES6+, Promises & Async/Await Programming', totalQuestions: 25, durationMinutes: 25, hasTaken: false },
  { id: 'q3', logo: 'JS', topic: 'JavaScript', title: 'Event Loop, Scope & Closures Assessment', totalQuestions: 20, durationMinutes: 20, hasTaken: false },
  { id: 'q4', logo: '⚛️', topic: 'React', title: 'React Hooks, Lifecycle & Performance', totalQuestions: 20, durationMinutes: 20, hasTaken: true, lastScore: 15 },
  { id: 'q5', logo: 'TS', topic: 'TypeScript', title: 'TypeScript Types, Generics & Type Guards', totalQuestions: 20, durationMinutes: 20, hasTaken: false },
  { id: 'q6', logo: '☕', topic: 'Java', title: 'Java Core, Collections & Concurrency Exam', totalQuestions: 30, durationMinutes: 30, hasTaken: false },
  { id: 'q7', logo: '🍃', topic: 'Spring', title: 'Spring Boot, JPA & REST Architecture', totalQuestions: 25, durationMinutes: 25, hasTaken: false },
  { id: 'q8', logo: '🐳', topic: 'DevOps', title: 'Docker, Containers & CI/CD Pipeline', totalQuestions: 20, durationMinutes: 20, hasTaken: false },
];

export const QuizzesScreen: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState('ALL');
  const topics = ['ALL', 'JavaScript', 'React', 'TypeScript', 'Java', 'Spring', 'DevOps'];

  const filtered = MOCK_QUIZZES.filter(
    (q) => selectedTopic === 'ALL' || q.topic === selectedTopic
  );

  const handleStart = (quiz: QuizMockItem) => {
    Alert.alert(
      quiz.title,
      `Đề thi gồm ${quiz.totalQuestions} câu hỏi trắc nghiệm trong ${quiz.durationMinutes} phút. Bạn có muốn bắt đầu làm bài?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Bắt đầu ngay',
          onPress: () => Alert.alert('Thông báo', 'Tính năng bài thi trắc nghiệm chi tiết sẽ được kết nối trong bản cập nhật kế tiếp!'),
        },
      ]
    );
  };

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Trắc Nghiệm Kiến Thức</Text>
        <Text style={styles.subtitle}>Kiểm tra trình độ phỏng vấn với các bộ đề thực chiến</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.topicTabs}>
        <FlatList
          horizontal
          data={topics}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: SPACING.xs }}
          renderItem={({ item }) => {
            const isSelected = selectedTopic === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedTopic(item)}
                style={[styles.tab, isSelected && styles.tabActive]}
              >
                <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                  {item === 'ALL' ? 'Tất cả' : item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity activeOpacity={0.8} onPress={() => handleStart(item)}>
            <Card style={styles.quizCard}>
              <View style={styles.cardHeader}>
                <View style={styles.quizIcon}>
                  <Text style={styles.quizIconText}>{item.logo}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.quizTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <View style={styles.metaRow}>
                    <Badge label={item.topic} variant="blue" />
                    <View style={styles.timeInfo}>
                      <Ionicons name="time-outline" size={13} color={COLORS.textSecondary} />
                      <Text style={styles.timeText}>{item.durationMinutes} phút</Text>
                    </View>
                    <View style={styles.timeInfo}>
                      <Ionicons name="help-circle-outline" size={13} color={COLORS.textSecondary} />
                      <Text style={styles.timeText}>{item.totalQuestions} câu</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.cardFooter}>
                {item.hasTaken ? (
                  <View style={styles.scoreRow}>
                    <Ionicons name="checkmark-circle" size={15} color={COLORS.successDark} />
                    <Text style={styles.scoreText}>
                      Điểm gần nhất: {item.lastScore}/{item.totalQuestions}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.notTakenText}>Chưa làm bài thi này</Text>
                )}
                <View style={styles.startRow}>
                  <Text style={styles.startText}>Làm bài</Text>
                  <Ionicons name="arrow-forward" size={13} color={COLORS.primary} />
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  topicTabs: {
    marginBottom: SPACING.md,
  },
  tab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.shadow,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: SPACING.xxl,
    gap: SPACING.sm,
  },
  quizCard: {
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'flex-start',
  },
  quizIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizIconText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primary,
  },
  quizTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  timeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scoreText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.successDark,
    fontWeight: '600',
  },
  notTakenText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSubtle,
  },
  startRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  startText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '700',
  },
});
