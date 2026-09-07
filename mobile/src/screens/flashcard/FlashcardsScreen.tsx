import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardSet } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

export const FlashcardsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string>('ALL');

  const technologies = ['ALL', 'JavaScript', 'React', 'Java', 'Spring Boot', 'SQL', 'Docker'];

  const loadSets = useCallback(async () => {
    try {
      const params: any = { page: 0, size: 30 };
      if (selectedTech !== 'ALL') {
        params.technology = [selectedTech];
      }
      const res = await flashcardApi.getFlashcardSets(params);
      setSets(res.content || []);
    } catch (e) {
      console.log('Error loading sets:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedTech]);

  useEffect(() => {
    loadSets();
  }, [loadSets]);

  const filteredSets = sets.filter((s) => {
    if (!searchQuery.trim()) return true;
    return (
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.topic && s.topic.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      {/* Title & Filter Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Bộ Thẻ Flashcard</Text>
        <Text style={styles.subtitle}>Chọn chủ đề và bắt đầu phản xạ kiến thức</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm bộ thẻ, công nghệ..."
          placeholderTextColor={COLORS.textSubtle}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tech Filter Pills */}
      <View style={styles.filterListContainer}>
        <FlatList
          horizontal
          data={technologies}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterPills}
          renderItem={({ item }) => {
            const isSelected = selectedTech === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedTech(item)}
                style={[styles.pill, isSelected && styles.pillActive]}
              >
                <Text style={[styles.pillText, isSelected && styles.pillTextActive]}>
                  {item === 'ALL' ? 'Tất cả' : item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Sets List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang tải danh sách bộ thẻ...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredSets}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadSets();
              }}
              tintColor={COLORS.primary}
            />
          }
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('StudySession', { setId: item.id, title: item.title })
              }
            >
              <Card style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardTopic}>{item.topic || 'Kiến thức cốt lõi'}</Text>
                  </View>
                  <Badge
                    label={
                      item.status === 'COMPLETED'
                        ? 'Hoàn thành'
                        : item.status === 'IN_PROGRESS'
                        ? 'Đang học'
                        : 'Mới'
                    }
                    variant={
                      item.status === 'COMPLETED'
                        ? 'emerald'
                        : item.status === 'IN_PROGRESS'
                        ? 'amber'
                        : 'cyan'
                    }
                  />
                </View>

                {/* Progress Stats */}
                <View style={styles.cardStats}>
                  <View style={styles.statCol}>
                    <Text style={styles.statNumber}>{item.totalCards}</Text>
                    <Text style={styles.statLabel}>Tổng thẻ</Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={[styles.statNumber, { color: COLORS.success }]}>
                      {item.masteredCards}
                    </Text>
                    <Text style={styles.statLabel}>Đã thuộc</Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={[styles.statNumber, { color: COLORS.danger }]}>
                      {item.difficultCards}
                    </Text>
                    <Text style={styles.statLabel}>Cần ôn</Text>
                  </View>
                </View>

                {/* Action button row */}
                <View style={styles.actionRow}>
                  <Text style={styles.startStudyText}>
                    {item.attemptStatus === 'IN_PROGRESS' ? 'Tiếp tục học →' : 'Bắt đầu học →'}
                  </Text>
                </View>
              </Card>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Card style={styles.emptyContainer}>
              <Ionicons name="layers-outline" size={40} color={COLORS.textSubtle} />
              <Text style={styles.emptyTitle}>Không tìm thấy bộ thẻ phù hợp</Text>
              <Text style={styles.emptySub}>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</Text>
            </Card>
          }
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    marginLeft: SPACING.sm,
  },
  filterListContainer: {
    marginBottom: SPACING.md,
  },
  filterPills: {
    gap: SPACING.xs,
  },
  pill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: {
    backgroundColor: COLORS.primaryMuted,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  pillTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: SPACING.xxl,
    gap: SPACING.sm,
  },
  card: {
    padding: SPACING.md,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardTopic: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  cardStats: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    justifyContent: 'space-around',
    marginBottom: SPACING.sm,
  },
  statCol: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs - 2,
    color: COLORS.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  actionRow: {
    alignItems: 'flex-end',
    paddingTop: SPACING.xs,
  },
  startStudyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.xs,
    marginTop: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  emptySub: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
