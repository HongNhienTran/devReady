import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { FlashcardSearchBar } from '../../components/flashcard';
import { FilterModal, FilterSortOption, FilterOptionItem } from '../../components/common/FilterModal';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { quizApi } from '../../api/quizApi';
import { flashcardApi } from '../../api/flashcardApi';
import { QuizItem, QuizAttemptHistoryItem, QuizMode } from '../../types';

const QUIZ_SORT_OPTIONS: FilterSortOption[] = [
  { value: 'NEWEST', label: 'Mới nhất' },
  { value: 'OLDEST', label: 'Cũ nhất' },
  { value: 'TITLE_ASC', label: 'Tên đề A → Z' },
  { value: 'TITLE_DESC', label: 'Tên đề Z → A' },
  { value: 'DURATION_ASC', label: 'Thời gian làm ngắn nhất' },
  { value: 'DURATION_DESC', label: 'Thời gian làm dài nhất' },
  { value: 'QUESTIONS_DESC', label: 'Nhiều câu hỏi nhất' },
  { value: 'QUESTIONS_ASC', label: 'Ít câu hỏi nhất' },
];

const QUIZ_LEVEL_OPTIONS: FilterOptionItem[] = [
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

export const QuizzesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [topics, setTopics] = useState<string[]>(['ALL']);
  const [positions, setPositions] = useState<string[]>(['ALL']);
  const [history, setHistory] = useState<QuizAttemptHistoryItem[]>([]);

  // Bộ lọc
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSort, setSelectedSort] = useState<string>('NEWEST');
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [selectedCareer, setSelectedCareer] = useState<string>('ALL');
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showFilterModal, setShowFilterModal] = useState<boolean>(false);

  // Modal chọn chế độ thi
  const [selectedQuiz, setSelectedQuiz] = useState<QuizItem | null>(null);
  const [selectedMode, setSelectedMode] = useState<QuizMode>('EXAM');
  const [showModeModal, setShowModeModal] = useState<boolean>(false);

  // 1. Tải danh sách chủ đề & lịch sử & positions
  const loadInitialData = useCallback(async () => {
    try {
      const [topicsRes, historyRes, filterOptsRes] = await Promise.all([
        quizApi.getTopics(),
        quizApi.getMyHistory(),
        flashcardApi.getFilterOptions().catch(() => null),
      ]);

      if (Array.isArray(topicsRes) && topicsRes.length > 0) {
        setTopics(['ALL', ...topicsRes]);
      }
      setHistory(historyRes || []);

      if (filterOptsRes?.positions && Array.isArray(filterOptsRes.positions)) {
        const uniquePos = Array.from(
          new Set(filterOptsRes.positions.map((p: string) => p?.trim()).filter(Boolean))
        );
        setPositions(['ALL', ...(uniquePos as string[])]);
      }
    } catch (err) {
      console.log('Error loading initial quiz data:', err);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // 2. Tải danh sách bài thi từ database
  const loadQuizzes = useCallback(
    async (isSilent = false) => {
      try {
        if (!isSilent) setLoading(true);
        const res = await quizApi.getQuizzes({
          page: 0,
          size: 50,
        });
        setQuizzes(res.content || []);
      } catch (err) {
        console.log('Error loading quizzes:', err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  // Tự động làm mới khi quay lại màn hình
  useFocusEffect(
    useCallback(() => {
      loadQuizzes(true);
      quizApi.getMyHistory().then((h) => setHistory(h || []));
    }, [loadQuizzes])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadInitialData();
    loadQuizzes();
  };

  // Map lịch sử thi gần nhất theo quizId
  const historyMap = useMemo(() => {
    const map: Record<number, QuizAttemptHistoryItem> = {};
    history.forEach((h) => {
      if (!map[h.quizId] || (h.score ?? 0) > (map[h.quizId].score ?? 0)) {
        map[h.quizId] = h;
      }
    });
    return map;
  }, [history]);

  // Đếm số lượng bộ lọc active
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedSort !== 'NEWEST') count++;
    if (selectedTopic !== 'ALL') count++;
    if (selectedLevel !== 'ALL') count++;
    if (selectedCareer !== 'ALL') count++;
    if (selectedTechs.length > 0) count += selectedTechs.length;
    return count;
  }, [selectedSort, selectedTopic, selectedLevel, selectedCareer, selectedTechs]);

  // Đặt lại tất cả bộ lọc
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSort('NEWEST');
    setSelectedTopic('ALL');
    setSelectedLevel('ALL');
    setSelectedCareer('ALL');
    setSelectedTechs([]);
  };

  const toggleTech = (tech: string) => {
    if (selectedTechs.includes(tech)) {
      setSelectedTechs(selectedTechs.filter((t) => t !== tech));
    } else {
      setSelectedTechs([...selectedTechs, tech]);
    }
  };

  // Lọc và sắp xếp danh sách đề thi
  const filteredQuizzes = useMemo(() => {
    let result = [...quizzes];

    // 1. Tìm kiếm theo từ khóa
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(q) ||
          (quiz.topic || '').toLowerCase().includes(q)
      );
    }

    // 2. Lọc theo Topic
    if (selectedTopic !== 'ALL') {
      result = result.filter(
        (quiz) => (quiz.topic || '').toLowerCase() === selectedTopic.toLowerCase()
      );
    }

    // 3. Lọc theo Career / Vị trí
    if (selectedCareer !== 'ALL') {
      result = result.filter((quiz) => {
        const title = quiz.title.toLowerCase();
        const topic = (quiz.topic || '').toLowerCase();
        const target = (quiz.targetPosition || '').toLowerCase();
        const pos = selectedCareer.toLowerCase();
        return title.includes(pos) || topic.includes(pos) || target.includes(pos);
      });
    }

    // 4. Lọc theo Level
    if (selectedLevel !== 'ALL') {
      result = result.filter(
        (quiz) => (quiz.level || '').toUpperCase() === selectedLevel.toUpperCase()
      );
    }

    // 5. Lọc theo danh sách công nghệ phụ
    if (selectedTechs.length > 0) {
      result = result.filter((quiz) => {
        const title = quiz.title.toLowerCase();
        const topic = (quiz.topic || '').toLowerCase();
        return selectedTechs.some((tech) => {
          const t = tech.toLowerCase();
          return title.includes(t) || topic.includes(t);
        });
      });
    }

    // 6. Sắp xếp
    if (selectedSort === 'TITLE_ASC') {
      result.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    } else if (selectedSort === 'TITLE_DESC') {
      result.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
    } else if (selectedSort === 'DURATION_ASC') {
      result.sort((a, b) => (a.durationMinutes || 0) - (b.durationMinutes || 0));
    } else if (selectedSort === 'DURATION_DESC') {
      result.sort((a, b) => (b.durationMinutes || 0) - (a.durationMinutes || 0));
    } else if (selectedSort === 'QUESTIONS_DESC') {
      result.sort((a, b) => (b.totalQuestions || 0) - (a.totalQuestions || 0));
    } else if (selectedSort === 'QUESTIONS_ASC') {
      result.sort((a, b) => (a.totalQuestions || 0) - (b.totalQuestions || 0));
    } else if (selectedSort === 'OLDEST') {
      result.sort((a, b) => new Date(a.createdAt || '').getTime() - new Date(b.createdAt || '').getTime());
    } else {
      // NEWEST
      result.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    }

    return result;
  }, [quizzes, searchQuery, selectedTopic, selectedCareer, selectedLevel, selectedTechs, selectedSort]);

  // Options vị trí ứng tuyển cho modal
  const careerFilterOptions: FilterOptionItem[] = useMemo(() => {
    return positions.map((p) => ({
      value: p,
      label: p === 'ALL' ? 'Tất cả vị trí' : STANDARD_POSITION_LABELS[p] || p.replace(/_/g, ' '),
    }));
  }, [positions]);

  // Topic options dạng string[] cho modal
  const modalTopicOptions = useMemo(() => {
    return topics.filter((t) => t !== 'ALL');
  }, [topics]);

  const handleOpenStartModal = (quiz: QuizItem) => {
    setSelectedQuiz(quiz);
    setSelectedMode('EXAM');
    setShowModeModal(true);
  };

  const handleConfirmStart = () => {
    if (!selectedQuiz) return;
    setShowModeModal(false);
    navigation.navigate('QuizTake', {
      quizId: selectedQuiz.id,
      title: selectedQuiz.title,
      mode: selectedMode,
    });
  };

  const getTopicColor = (topic?: string) => {
    const t = (topic || '').toLowerCase();
    if (t.includes('html') || t.includes('css')) return '#EA580C';
    if (t.includes('js') || t.includes('javascript')) return '#D97706';
    if (t.includes('react')) return '#0284C7';
    if (t.includes('next')) return '#0F172A';
    if (t.includes('typescript') || t.includes('ts')) return '#2563EB';
    if (t.includes('java')) return '#B45309';
    return COLORS.primary;
  };

  const sectionTitle =
    selectedTopic === 'ALL'
      ? `Tất cả đề thi (${filteredQuizzes.length})`
      : `Đề thi ${selectedTopic} (${filteredQuizzes.length})`;

  // Cố định thanh Header (Search bar + Filter button + Active Chips)
  const renderHeader = () => (
    <View style={styles.header}>
      {/* Search Bar + Filter Button */}
      <View style={styles.searchRow}>
        <FlashcardSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
          placeholder="Tìm đề thi theo chủ đề, từ khóa..."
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

      {/* Active Filters Summary Bar */}
      {(activeFiltersCount > 0 || searchQuery.trim().length > 0) && (
        <View style={styles.activeFiltersRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activePillsScroll}
          >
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

            {selectedSort !== 'NEWEST' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>
                  {QUIZ_SORT_OPTIONS.find((s) => s.value === selectedSort)?.label}
                </Text>
                <TouchableOpacity onPress={() => setSelectedSort('NEWEST')}>
                  <Ionicons name="close" size={13} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
            )}

            {selectedTopic !== 'ALL' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>Chủ đề: {selectedTopic}</Text>
                <TouchableOpacity onPress={() => setSelectedTopic('ALL')}>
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

            {selectedCareer !== 'ALL' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>
                  {STANDARD_POSITION_LABELS[selectedCareer] || selectedCareer}
                </Text>
                <TouchableOpacity onPress={() => setSelectedCareer('ALL')}>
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
          <Text style={styles.loadingText}>Đang tải danh sách bài trắc nghiệm...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredQuizzes}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
          ListHeaderComponent={renderListHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const topicColor = getTopicColor(item.topic);
            const isBeginner = (item.level || '').toUpperCase() === 'BEGINNER';
            const prevAttempt = historyMap[item.id];
            const hasPrevScore = prevAttempt?.score != null;
            const prevScore = hasPrevScore ? Math.round(prevAttempt.score!) : 0;

            return (
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => handleOpenStartModal(item)}
                style={[styles.card, styles.deckCardItem]}
              >
                {/* Header: Badges & Question Count */}
                <View style={styles.cardTop}>
                  <View style={styles.cardHeaderMain}>
                    <View style={styles.cardBadgeRow}>
                      <View style={[styles.badge, { backgroundColor: `${topicColor}15`, borderColor: `${topicColor}35` }]}>
                        <Text style={[styles.badgeText, { color: topicColor }]} numberOfLines={1}>
                          {item.topic || 'CÔNG NGHỆ'}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor: isBeginner ? '#ECFDF5' : '#FEF3C7',
                            borderColor: isBeginner ? '#A7F3D0' : '#FDE68A',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.badgeText,
                            { color: isBeginner ? '#047857' : '#B45309' },
                          ]}
                        >
                          {isBeginner ? 'Cơ bản' : 'Nâng cao'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                  </View>

                  <Text style={styles.countText}>{item.totalQuestions} câu hỏi</Text>
                </View>

                {/* Info row with Duration & Question count details */}
                <View style={styles.infoDetailsRow}>
                  <View style={styles.infoDetailPill}>
                    <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.infoDetailText}>
                      Thời gian: <Text style={styles.infoDetailBold}>{item.durationMinutes} phút</Text>
                    </Text>
                  </View>

                  <View style={styles.infoDetailPill}>
                    <Ionicons name="help-circle-outline" size={14} color="#059669" />
                    <Text style={styles.infoDetailText}>
                      Đề gồm: <Text style={styles.infoDetailBold}>{item.totalQuestions} câu</Text>
                    </Text>
                  </View>
                </View>

                {/* Progress / Score row if previously attempted */}
                {hasPrevScore && (
                  <View style={styles.scoreProgressContainer}>
                    <View style={styles.progressRow}>
                      <Text style={styles.progressStatus}>
                        {prevAttempt?.status === 'COMPLETED' ? 'Lượt thi gần nhất' : 'Đang làm dở'}
                      </Text>
                      <Text
                        style={[
                          styles.progressPercent,
                          prevScore >= 85
                            ? styles.progressPercentHigh
                            : prevScore >= 70
                              ? styles.progressPercentMed
                              : styles.progressPercentLow,
                        ]}
                      >
                        {prevScore}% ({prevAttempt?.totalCorrect ?? 0}/{item.totalQuestions} đúng)
                      </Text>
                    </View>

                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressBar,
                          {
                            width: `${Math.min(100, Math.max(5, prevScore))}%`,
                            backgroundColor:
                              prevScore >= 85
                                ? '#059669'
                                : prevScore >= 70
                                  ? COLORS.primary
                                  : '#D97706',
                          },
                        ]}
                      />
                    </View>
                  </View>
                )}

                {/* Bottom row: Summary label & Action Button */}
                <View style={styles.cardBottom}>
                  <View style={styles.bottomMeta}>
                    <Ionicons
                      name={hasPrevScore ? 'trophy' : 'sparkles'}
                      size={15}
                      color={hasPrevScore ? '#D97706' : COLORS.textMuted}
                    />
                    <Text style={styles.learnedText}>
                      {hasPrevScore
                        ? `Điểm cao nhất: ${prevScore}%`
                        : `Chưa làm bài • ${item.durationMinutes} phút`}
                    </Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => handleOpenStartModal(item)}
                    style={[
                      styles.actionButton,
                      hasPrevScore ? styles.secondaryButton : styles.primaryButton,
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionButtonText,
                        hasPrevScore
                          ? styles.secondaryButtonText
                          : styles.primaryButtonText,
                      ]}
                    >
                      {hasPrevScore ? 'Thi lại' : 'Bắt đầu'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={44} color={COLORS.textSubtle} />
              <Text style={styles.emptyTitle}>Không tìm thấy bài trắc nghiệm phù hợp.</Text>
              <Text style={styles.emptySubtitle}>
                Hãy thử chọn chủ đề khác hoặc thay đổi tiêu chí lọc.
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
        title="Bộ Lọc Trắc Nghiệm"
        sortOptions={QUIZ_SORT_OPTIONS}
        selectedSort={selectedSort}
        onSelectSort={setSelectedSort}
        levelOptions={QUIZ_LEVEL_OPTIONS}
        selectedLevel={selectedLevel}
        onSelectLevel={setSelectedLevel}
        careerOptions={careerFilterOptions}
        selectedCareer={selectedCareer}
        onSelectCareer={setSelectedCareer}
        techOptions={modalTopicOptions}
        selectedTechs={selectedTechs}
        onToggleTech={toggleTech}
        onReset={handleResetFilters}
        totalResultsCount={filteredQuizzes.length}
        activeCount={activeFiltersCount}
      />

      {/* Mode Selection Modal (EXAM vs PRACTICE) */}
      <Modal
        visible={showModeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconBox}>
                <Ionicons name="play-circle" size={26} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Chọn chế độ làm bài</Text>
                <Text style={styles.modalSubtitle} numberOfLines={1}>
                  {selectedQuiz?.title}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowModeModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Mode Option 1: EXAM */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedMode('EXAM')}
              style={[
                styles.modeOptionBox,
                selectedMode === 'EXAM' && styles.modeOptionBoxActive,
              ]}
            >
              <View style={styles.modeOptionRadio}>
                {selectedMode === 'EXAM' && <View style={styles.modeOptionRadioInner} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.modeOptionTitleRow}>
                  <Text style={styles.modeOptionTitle}>Thi Thử Thực Tế (Exam Mode)</Text>
                  <View style={[styles.badge, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                    <Text style={[styles.badgeText, { color: COLORS.primary }]}>Khuyên Dùng</Text>
                  </View>
                </View>
                <Text style={styles.modeOptionDesc}>
                  Có giới hạn thời gian ({selectedQuiz?.durationMinutes} phút). Nộp bài tính điểm cuối cùng, xem giải thích chi tiết sau khi hoàn thành.
                </Text>
              </View>
            </TouchableOpacity>

            {/* Mode Option 2: PRACTICE */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedMode('PRACTICE')}
              style={[
                styles.modeOptionBox,
                selectedMode === 'PRACTICE' && styles.modeOptionBoxActive,
              ]}
            >
              <View style={styles.modeOptionRadio}>
                {selectedMode === 'PRACTICE' && <View style={styles.modeOptionRadioInner} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.modeOptionTitleRow}>
                  <Text style={styles.modeOptionTitle}>Luyện Tập Từng Câu (Practice Mode)</Text>
                  <View style={[styles.badge, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                    <Text style={[styles.badgeText, { color: '#047857' }]}>Học Tập</Text>
                  </View>
                </View>
                <Text style={styles.modeOptionDesc}>
                  Thời gian tự do. Chọn đáp án là biết ngay đúng/sai và xem giải thích chi tiết tức thì cho từng câu hỏi.
                </Text>
              </View>
            </TouchableOpacity>

            {/* Modal Actions */}
            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                onPress={() => setShowModeModal(false)}
                style={[styles.actionButton, styles.secondaryButton, { flex: 1 }]}
              >
                <Text style={styles.secondaryButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleConfirmStart}
                style={[styles.actionButton, styles.primaryButton, { flex: 1.5 }]}
              >
                <Text style={styles.primaryButtonText}>Vào thi ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  listContent: {
    paddingBottom: SPACING.xxl,
  },
  deckCardItem: {
    marginHorizontal: SPACING.md + 4,
    marginBottom: SPACING.sm + 4,
  },
  // Card styles matching FlashcardDeckCard with rich info
  card: {
    borderRadius: RADIUS.lg + 2, // 16px
    padding: SPACING.md,
    borderWidth: 3,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm + 4,
  },
  cardHeaderMain: {
    flex: 1,
    alignItems: 'flex-start',
  },
  cardBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.xs + 2,
  },
  badge: {
    backgroundColor: COLORS.primaryMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm + 1,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  badgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cardTitle: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 22,
  },
  countText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  infoDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  infoDetailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.sm + 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoDetailText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  infoDetailBold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  scoreProgressContainer: {
    marginTop: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressStatus: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressPercentHigh: {
    color: '#059669',
  },
  progressPercentMed: {
    color: COLORS.primary,
  },
  progressPercentLow: {
    color: '#D97706',
  },
  progressTrack: {
    height: 7,
    width: '100%',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm + 4,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  bottomMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  learnedText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  actionButton: {
    borderRadius: RADIUS.md,
    paddingVertical: 9,
    paddingHorizontal: SPACING.md,
    minHeight: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  actionButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  primaryButtonText: {
    color: COLORS.textInverse,
  },
  secondaryButtonText: {
    color: COLORS.primary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
  },
  loadingText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.sm + 1,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  emptySubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...COLORS.shadowMd,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.text,
  },
  modalSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  modeOptionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
    gap: 12,
  },
  modeOptionBoxActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#EFF6FF',
  },
  modeOptionRadio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  modeOptionRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  modeOptionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 4,
  },
  modeOptionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  modeOptionDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.xs,
  },
});
