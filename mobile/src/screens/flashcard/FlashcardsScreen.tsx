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
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardSet } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

export const FlashcardsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [positions, setPositions] = useState<string[]>(['ALL']);

  // Lấy danh sách vị trí nghề nghiệp thực tế từ database
  const loadPositions = useCallback(async () => {
    try {
      const res = await flashcardApi.getFilterOptions();
      if (res?.positions && Array.isArray(res.positions)) {
        const uniquePositions = Array.from(
          new Set(res.positions.map((p) => p?.trim()).filter(Boolean))
        );
        setPositions(['ALL', ...uniquePositions]);
      }
    } catch (err) {
      console.log('Error loading positions filter options:', err);
    }
  }, []);

  useEffect(() => {
    loadPositions();
  }, [loadPositions]);

  const loadSets = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const params: any = { page: 0, size: 30 };
      if (selectedPosition !== 'ALL') {
        params.position = [selectedPosition];
      }
      const res = await flashcardApi.getFlashcardSets(params);
      setSets(res?.content || []);
    } catch (e) {
      console.log('Error loading sets:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedPosition]);

  // Tự động cập nhật lại tiến độ khi người dùng quay lại từ phiên học
  useFocusEffect(
    useCallback(() => {
      loadSets(true);
    }, [loadSets])
  );

  const filteredSets = sets.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      (s.targetPosition && s.targetPosition.toLowerCase().includes(q)) ||
      (s.topic && s.topic.toLowerCase().includes(q))
    );
  });

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      {/* Title & Filter Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Bộ Thẻ Flashcard</Text>
        <Text style={styles.subtitle}>Chọn vị trí nghề nghiệp và bắt đầu phản xạ kiến thức</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm bộ thẻ, vị trí ứng tuyển..."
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

      {/* Position Filter Pills */}
      <View style={styles.filterListContainer}>
        <FlatList
          horizontal
          data={positions}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterPills}
          renderItem={({ item }) => {
            const isSelected = selectedPosition === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedPosition(item)}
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
                loadPositions();
                loadSets();
              }}
              tintColor={COLORS.primary}
            />
          }
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isCompleted = item.status === 'COMPLETED';
            const isInProgress = item.status === 'IN_PROGRESS';
            const progress =
              item.totalCards > 0
                ? Math.min(100, (item.masteredCards / item.totalCards) * 100)
                : 0;

            const borderColor = isCompleted
              ? '#10B981'
              : isInProgress
              ? '#2563EB'
              : '#E2E8F0';

            return (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('StudySession', { setId: item.id, title: item.title })
                }
              >
                <View style={[styles.cleanCard, { borderColor }]}>
                  <View style={styles.cardHeaderRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      {item.targetPosition ? (
                        <Text style={styles.cardTopic} numberOfLines={1}>
                          {item.targetPosition}
                        </Text>
                      ) : item.topic ? (
                        <Text style={styles.cardTopic} numberOfLines={1}>
                          {item.topic}
                        </Text>
                      ) : null}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                  </View>

                  {/* Progress bar */}
                  <View style={styles.cardProgressTrack}>
                    <View
                      style={[
                        styles.cardProgressFill,
                        {
                          width: `${progress}%`,
                          backgroundColor: isCompleted ? '#10B981' : '#2563EB',
                        },
                      ]}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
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
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
    ...COLORS.shadow,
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
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.shadow,
  },
  pillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: SPACING.xxl,
    gap: SPACING.sm,
  },
  cleanCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  cardTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardTopic: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cardProgressTrack: {
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginTop: SPACING.xs,
  },
  cardProgressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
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
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
