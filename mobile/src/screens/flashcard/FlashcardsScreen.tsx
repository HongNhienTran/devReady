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

  const handleOpenSet = (item: FlashcardSet) => {
    navigation.navigate('StudySession', { setId: item.id, title: item.title });
  };
  const sectionTitle =
    selectedPosition === 'ALL'
      ? 'Tất cả bộ thẻ'
      : `Bộ thẻ ${selectedPosition}`;
  const renderHeader = () => (
    <View>
      {/* Header Panel */}
      <View style={styles.header}>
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

      {/* Dynamic Section Title */}
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionTitle}>{sectionTitle}</Text>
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
  searchBar: {
    marginTop: 0,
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
