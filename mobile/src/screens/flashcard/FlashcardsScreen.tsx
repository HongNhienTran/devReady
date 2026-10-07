import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ScreenContainer } from '../../components/common/ScreenContainer';
import {
  FlashcardDeckCard,
  FlashcardSearchBar,
} from '../../components/flashcard';
import { FilterModal, FilterSortOption, FilterOptionItem } from '../../components/common/FilterModal';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardSet } from '../../types';
import { RootStackParamList } from '../../navigation/types';

const FLASHCARD_SORT_OPTIONS: FilterSortOption[] = [
  { value: 'DEFAULT', label: 'Mặc định' },
  { value: 'TITLE_ASC', label: 'Tên A → Z' },
  { value: 'TITLE_DESC', label: 'Tên Z → A' },
  { value: 'TOTAL_DESC', label: 'Nhiều thẻ nhất' },
  { value: 'TOTAL_ASC', label: 'Ít thẻ nhất' },
  { value: 'PROGRESS_DESC', label: 'Tiến độ học cao nhất' },
];

const FLASHCARD_LEVEL_OPTIONS: FilterOptionItem[] = [
  { value: 'ALL', label: 'Tất cả mức độ' },
  { value: 'BEGINNER', label: 'Cơ bản' },
  { value: 'INTERMEDIATE', label: 'Nâng cao' },
];

const STANDARD_POSITION_LABELS: Record<string, string> = {
  FRONTEND_DEVELOPER: 'Frontend Developer',
  BACKEND_DEVELOPER: 'Backend Developer',
  FULLSTACK_DEVELOPER: 'Fullstack Developer',
  MOBILE_DEVELOPER: 'Mobile Developer',
  DEVOPS_ENGINEER: 'DevOps / Cloud Engineer',
  DATA_ENGINEER: 'Data Engineer',
  AI_ENGINEER: 'AI / Machine Learning Engineer',
  QA_AUTOMATION: 'QA / Automation Tester',
};

export const FlashcardsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Bộ lọc
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState<string>('DEFAULT');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);

  // Tùy chọn nạp từ Backend
  const [positions, setPositions] = useState<string[]>(['ALL']);
  const [techOptions, setTechOptions] = useState<string[]>([]);
  const [showFilterModal, setShowFilterModal] = useState<boolean>(false);

  // Lấy danh sách vị trí nghề nghiệp và công nghệ thực tế từ database
  const loadFilterOptions = useCallback(async () => {
    try {
      const res = await flashcardApi.getFilterOptions();
      if (res?.positions && Array.isArray(res.positions)) {
        const uniquePositions = Array.from(
          new Set(res.positions.map((p) => p?.trim()).filter(Boolean))
        );
        setPositions(['ALL', ...uniquePositions]);
      }
      if (res?.technologies && Array.isArray(res.technologies)) {
        const uniqueTechs = Array.from(
          new Set(res.technologies.map((t) => t?.trim()).filter(Boolean))
        );
        setTechOptions(uniqueTechs);
      }
    } catch (err) {
      console.log('Error loading filter options:', err);
    }
  }, []);

  useEffect(() => {
    loadFilterOptions();
  }, [loadFilterOptions]);

  const loadSets = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      const params: any = { page: 0, size: 50 };
      const res = await flashcardApi.getFlashcardSets(params);
      setSets(res?.content || []);
    } catch (e) {
      console.log('Error loading sets:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSets();
  }, [loadSets]);

  // Tự động cập nhật lại tiến độ khi người dùng quay lại từ phiên học
  useFocusEffect(
    useCallback(() => {
      loadSets(true);
    }, [loadSets])
  );

  // Danh sách career dạng FilterOptionItem cho modal
  const careerFilterOptions: FilterOptionItem[] = useMemo(() => {
    return positions.map((p) => ({
      value: p,
      label: p === 'ALL' ? 'Tất cả vị trí' : STANDARD_POSITION_LABELS[p] || p.replace(/_/g, ' '),
    }));
  }, [positions]);

  // Đếm số lượng bộ lọc đang active (ngoại trừ search query)
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedSort !== 'DEFAULT') count++;
    if (selectedLevel !== 'ALL') count++;
    if (selectedPosition !== 'ALL') count++;
    if (selectedTechs.length > 0) count += selectedTechs.length;
    return count;
  }, [selectedSort, selectedLevel, selectedPosition, selectedTechs]);

  // Xóa toàn bộ bộ lọc
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSort('DEFAULT');
    setSelectedLevel('ALL');
    setSelectedPosition('ALL');
    setSelectedTechs([]);
  };

  const toggleTech = (tech: string) => {
    if (selectedTechs.includes(tech)) {
      setSelectedTechs(selectedTechs.filter((t) => t !== tech));
    } else {
      setSelectedTechs([...selectedTechs, tech]);
    }
  };

  // Lọc và sắp xếp bộ thẻ
  const filteredSets = useMemo(() => {
    let result = [...sets];

    // 1. Tìm kiếm theo từ khóa
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((s) => {
        return (
          s.title.toLowerCase().includes(q) ||
          (s.targetPosition && s.targetPosition.toLowerCase().includes(q)) ||
          (s.topic && s.topic.toLowerCase().includes(q))
        );
      });
    }

    // 2. Lọc theo vị trí ứng tuyển
    if (selectedPosition !== 'ALL') {
      result = result.filter((s) => {
        const pos = (s.targetPosition || '').toUpperCase();
        const sel = selectedPosition.toUpperCase();
        return pos.includes(sel) || (s.title || '').toUpperCase().includes(sel);
      });
    }

    // 3. Lọc theo mức độ (Cơ bản / Nâng cao)
    if (selectedLevel !== 'ALL') {
      result = result.filter((s) => {
        const rawLevel = (s.level || '').toUpperCase();
        const titleLower = (s.title || '').toLowerCase();
        const isAdvanced =
          rawLevel === 'INTERMEDIATE' ||
          rawLevel === 'ADVANCED' ||
          titleLower.includes('async') ||
          titleLower.includes('nâng cao');
        const derivedLevel = isAdvanced ? 'INTERMEDIATE' : 'BEGINNER';
        return derivedLevel === selectedLevel;
      });
    }

    // 4. Lọc theo công nghệ / kỹ năng
    if (selectedTechs.length > 0) {
      result = result.filter((s) => {
        const title = (s.title || '').toLowerCase();
        const topic = (s.topic || '').toLowerCase();
        return selectedTechs.some((tech) => {
          const t = tech.toLowerCase();
          return title.includes(t) || topic.includes(t);
        });
      });
    }

    // 5. Sắp xếp theo lựa chọn
    if (selectedSort === 'TITLE_ASC') {
      result.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    } else if (selectedSort === 'TITLE_DESC') {
      result.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
    } else if (selectedSort === 'TOTAL_DESC') {
      result.sort((a, b) => (b.totalCards || 0) - (a.totalCards || 0));
    } else if (selectedSort === 'TOTAL_ASC') {
      result.sort((a, b) => (a.totalCards || 0) - (b.totalCards || 0));
    } else if (selectedSort === 'PROGRESS_DESC') {
      result.sort((a, b) => {
        const progA = a.totalCards ? (a.masteredCards || 0) / a.totalCards : 0;
        const progB = b.totalCards ? (b.masteredCards || 0) / b.totalCards : 0;
        return progB - progA;
      });
    }

    return result;
  }, [sets, searchQuery, selectedPosition, selectedLevel, selectedTechs, selectedSort]);

  const handleOpenSet = (item: FlashcardSet) => {
    navigation.navigate('StudySession', { setId: item.id, title: item.title });
  };

  const sectionTitle =
    selectedPosition === 'ALL'
      ? `Tất cả bộ thẻ (${filteredSets.length})`
      : `Bộ thẻ ${STANDARD_POSITION_LABELS[selectedPosition] || selectedPosition} (${filteredSets.length})`;

  const renderHeader = () => (
    <View>
      {/* Header Panel */}
      <View style={styles.header}>
        {/* Search Bar + Filter Button */}
        <View style={styles.searchRow}>
          <FlashcardSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder="Tìm theo tên thẻ, công nghệ, vị trí..."
            style={styles.searchBar}
          />
          <TouchableOpacity
            style={[
              styles.filterButton,
              activeFiltersCount > 0 && styles.filterButtonActive,
            ]}
            activeOpacity={0.75}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons
              name="filter"
              size={18}
              color={activeFiltersCount > 0 ? '#FFFFFF' : COLORS.text}
            />
            {activeFiltersCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Active Filters Summary Bar (nếu có bộ lọc được kích hoạt) */}
        {(activeFiltersCount > 0 || searchQuery.trim().length > 0) && (
          <View style={styles.activeFiltersRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activePillsScroll}>
              <TouchableOpacity
                style={styles.resetAllChip}
                onPress={handleResetFilters}
                activeOpacity={0.7}
              >
                <Ionicons name="refresh" size={13} color="#DC2626" />
                <Text style={styles.resetAllChipText}>Đặt lại</Text>
              </TouchableOpacity>

              {searchQuery.trim().length > 0 && (
                <View style={styles.activeChip}>
                  <Text style={styles.activeChipText}>Từ khóa: "{searchQuery}"</Text>
                  <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                    <Ionicons name="close" size={13} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              )}

              {selectedSort !== 'DEFAULT' && (
                <View style={styles.activeChip}>
                  <Text style={styles.activeChipText}>
                    {FLASHCARD_SORT_OPTIONS.find((s) => s.value === selectedSort)?.label}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedSort('DEFAULT')}>
                    <Ionicons name="close" size={13} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              )}

              {selectedLevel !== 'ALL' && (
                <View style={styles.activeChip}>
                  <Text style={styles.activeChipText}>
                    {selectedLevel === 'BEGINNER' ? 'Cơ bản' : 'Nâng cao'}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedLevel('ALL')}>
                    <Ionicons name="close" size={13} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              )}

              {selectedPosition !== 'ALL' && (
                <View style={styles.activeChip}>
                  <Text style={styles.activeChipText}>
                    {STANDARD_POSITION_LABELS[selectedPosition] || selectedPosition}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedPosition('ALL')}>
                    <Ionicons name="close" size={13} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              )}

              {selectedTechs.map((t) => (
                <View key={t} style={styles.activeChip}>
                  <Text style={styles.activeChipText}>{t}</Text>
                  <TouchableOpacity onPress={() => toggleTech(t)}>
                    <Ionicons name="close" size={13} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );

  const renderListHeader = () => (
    <View style={styles.sectionBlock}>
      <Text style={styles.sectionTitle}>{sectionTitle}</Text>
    </View>
  );

  return (
    <ScreenContainer
      safeAreaEdges={['top', 'left', 'right']}
      contentContainerStyle={styles.screenContent}
    >
      {/* 1. Header cố định ở trên cùng */}
      {renderHeader()}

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
                loadFilterOptions();
                loadSets();
              }}
              tintColor={COLORS.primary}
            />
          }
          ListHeaderComponent={renderListHeader}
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
              <Ionicons name="search-outline" size={42} color={COLORS.textSubtle} />
              <Text style={styles.emptyTitle}>
                Không tìm thấy bộ flashcard phù hợp.
              </Text>
              <Text style={styles.emptySubtitle}>
                Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
              </Text>
              {(activeFiltersCount > 0 || searchQuery.length > 0) && (
                <TouchableOpacity
                  style={styles.emptyResetBtn}
                  onPress={handleResetFilters}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emptyResetBtnText}>Xóa tất cả bộ lọc</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Bottom Sheet Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        title="Bộ Lọc Flashcard"
        sortOptions={FLASHCARD_SORT_OPTIONS}
        selectedSort={selectedSort}
        onSelectSort={setSelectedSort}
        levelOptions={FLASHCARD_LEVEL_OPTIONS}
        selectedLevel={selectedLevel}
        onSelectLevel={setSelectedLevel}
        careerOptions={careerFilterOptions}
        selectedCareer={selectedPosition}
        onSelectCareer={setSelectedPosition}
        techOptions={techOptions}
        selectedTechs={selectedTechs}
        onToggleTech={toggleTech}
        onReset={handleResetFilters}
        totalResultsCount={filteredSets.length}
        activeCount={activeFiltersCount}
      />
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
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBar: {
    flex: 1,
    marginTop: 0,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#DC2626',
    borderRadius: RADIUS.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  filterTabs: {
    marginTop: SPACING.sm,
  },
  activeFiltersRow: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.xs,
  },
  activePillsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resetAllChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  resetAllChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  activeChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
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
  emptyResetBtn: {
    marginTop: SPACING.md,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
  },
  emptyResetBtnText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '700',
  },
});
