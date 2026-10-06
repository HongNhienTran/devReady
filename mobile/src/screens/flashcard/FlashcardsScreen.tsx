import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenContainer } from '../../components/common/ScreenContainer';
import {
  FlashcardDeckCard,
  FlashcardSearchBar,
  FlashcardFilterTabs,
} from '../../components/flashcard';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardSet } from '../../types';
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

  const filteredSets = useMemo(() => {
    if (!searchQuery.trim()) return sets;
    const q = searchQuery.toLowerCase();
    return sets.filter((s) => {
      return (
        s.title.toLowerCase().includes(q) ||
        (s.targetPosition && s.targetPosition.toLowerCase().includes(q)) ||
        (s.topic && s.topic.toLowerCase().includes(q))
      );
    });
  }, [sets, searchQuery]);

  // Tìm bộ thẻ đang học dở để hiển thị ở mục "Tiếp tục học"
  const continueSet = useMemo(() => {
    // Chỉ hiển thị mục Tiếp tục học khi không tìm kiếm từ khóa
    if (searchQuery.trim().length > 0) return null;

    return sets.find((s) => {
      const isProgress = s.status === 'IN_PROGRESS';
      const hasPartial =
        s.totalCards > 0 && s.masteredCards > 0 && s.masteredCards < s.totalCards;
      return isProgress || hasPartial;
    }) || null;
  }, [sets, searchQuery]);

  // Danh sách các bộ thẻ hiển thị ở phần "Tất cả bộ flashcard"
  const listSets = useMemo(() => {
    if (continueSet && !searchQuery.trim()) {
      const remaining = filteredSets.filter((s) => s.id !== continueSet.id);
      return remaining.length > 0 ? remaining : filteredSets;
    }
    return filteredSets;
  }, [filteredSets, continueSet, searchQuery]);

  const handleOpenSet = (item: FlashcardSet) => {
    navigation.navigate('StudySession', { setId: item.id, title: item.title });
  };

  const renderHeader = () => (
    <View>
      {/* Header Panel */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Flashcard</Text>
        </View>
        <Text style={styles.subtitle}>Ôn luyện kiến thức CNTT</Text>

        {/* Search Bar */}
        <FlashcardSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
          style={styles.searchBar}
        />

        {/* Filters Tabs */}
        <FlashcardFilterTabs
          positions={positions}
          selectedPosition={selectedPosition}
          onSelectPosition={setSelectedPosition}
          style={styles.filterTabs}
        />
      </View>

      {/* Continue Section (nếu có thẻ đang học dở) */}
      {continueSet && (
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Tiếp tục học</Text>
          <FlashcardDeckCard
            set={continueSet}
            variant="continue"
            onPress={() => handleOpenSet(continueSet)}
          />
        </View>
      )}

      {/* All Decks Section Title */}
      <View style={[styles.sectionBlock, { marginBottom: SPACING.sm + 4 }]}>
        <Text style={styles.sectionTitle}>Tất cả bộ flashcard</Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer
      safeAreaEdges={['top', 'left', 'right']}
      contentContainerStyle={styles.screenContent}
    >
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang tải danh sách bộ thẻ...</Text>
        </View>
      ) : (
        <FlatList
          data={listSets}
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
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <FlashcardDeckCard
              set={item}
              variant="default"
              onPress={() => handleOpenSet(item)}
              style={styles.deckCardItem}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={36} color={COLORS.textSubtle} />
              <Text style={styles.emptyTitle}>
                Không tìm thấy bộ flashcard phù hợp.
              </Text>
              <Text style={styles.emptySubtitle}>
                Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
              </Text>
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  screenContent: {
    padding: 0,
    backgroundColor: COLORS.surface,
  },
  header: {
    paddingHorizontal: SPACING.md + 4,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZES.xl + 2,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm + 1,
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  searchBar: {
    marginTop: SPACING.md + 2,
  },
  filterTabs: {
    marginTop: SPACING.xs,
  },
  sectionBlock: {
    paddingHorizontal: SPACING.md + 4,
    marginTop: SPACING.md + 4,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm + 4,
  },
  deckCardItem: {
    marginHorizontal: SPACING.md + 4,
    marginBottom: SPACING.sm + 4,
  },
  listContent: {
    paddingBottom: SPACING.xxl,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm + 1,
    marginTop: SPACING.sm + 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.md + 4,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.sm + 1,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm + 4,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: FONT_SIZES.xs + 1,
    color: COLORS.textSubtle,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});
