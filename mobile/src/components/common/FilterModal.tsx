import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Button } from './Button';
import { Badge } from './Badge';

export interface FilterSortOption {
  value: string;
  label: string;
}

export interface FilterOptionItem {
  value: string;
  label: string;
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;

  // Sắp xếp
  sortOptions?: FilterSortOption[];
  selectedSort?: string;
  onSelectSort?: (val: string) => void;

  // Mức độ (Cơ bản / Nâng cao)
  levelOptions?: FilterOptionItem[];
  selectedLevel?: string;
  onSelectLevel?: (val: string) => void;

  // Vị trí nghề nghiệp
  careerOptions?: FilterOptionItem[];
  selectedCareer?: string;
  onSelectCareer?: (val: string) => void;

  // Công nghệ / Kỹ năng
  techOptions?: string[];
  selectedTechs?: string[];
  onToggleTech?: (tech: string) => void;

  // Hành động
  onReset?: () => void;
  onApply?: () => void;
  totalResultsCount?: number;
  activeCount?: number;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  title = 'Bộ Lọc Tìm Kiếm',
  sortOptions,
  selectedSort,
  onSelectSort,
  levelOptions,
  selectedLevel,
  onSelectLevel,
  careerOptions,
  selectedCareer,
  onSelectCareer,
  techOptions,
  selectedTechs = [],
  onToggleTech,
  onReset,
  onApply,
  totalResultsCount,
  activeCount = 0,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.sheetContainer}>
          {/* Handle bar */}
          <View style={styles.handleBar} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="options-outline" size={20} color={COLORS.primary} />
              <Text style={styles.title}>{title}</Text>
              {activeCount > 0 && (
                <View style={styles.badgeCount}>
                  <Text style={styles.badgeCountText}>{activeCount}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Filter Body (Scrollable) */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. Sắp xếp (Sort) */}
            {sortOptions && sortOptions.length > 0 && onSelectSort && (
              <View style={styles.section}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="swap-vertical-outline" size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitle}>Sắp xếp theo</Text>
                </View>
                <View style={styles.optionsWrap}>
                  {sortOptions.map((opt) => {
                    const isSelected = selectedSort === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        style={[
                          styles.optionPill,
                          isSelected && styles.optionPillActive,
                        ]}
                        activeOpacity={0.75}
                        onPress={() => onSelectSort(opt.value)}
                      >
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={15}
                            color="#FFFFFF"
                            style={{ marginRight: 4 }}
                          />
                        )}
                        <Text
                          style={[
                            styles.optionPillText,
                            isSelected && styles.optionPillTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* 2. Mức độ (Level) */}
            {levelOptions && levelOptions.length > 0 && onSelectLevel && (
              <View style={styles.section}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="stats-chart-outline" size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitle}>Mức độ kiến thức</Text>
                </View>
                <View style={styles.optionsWrap}>
                  {levelOptions.map((opt) => {
                    const isSelected = selectedLevel === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        style={[
                          styles.optionPill,
                          isSelected && styles.optionPillActive,
                        ]}
                        activeOpacity={0.75}
                        onPress={() => onSelectLevel(opt.value)}
                      >
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={15}
                            color="#FFFFFF"
                            style={{ marginRight: 4 }}
                          />
                        )}
                        <Text
                          style={[
                            styles.optionPillText,
                            isSelected && styles.optionPillTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* 3. Vị trí ứng tuyển / Nghề nghiệp */}
            {careerOptions && careerOptions.length > 0 && onSelectCareer && (
              <View style={styles.section}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="briefcase-outline" size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitle}>Vị trí ứng tuyển</Text>
                </View>
                <View style={styles.optionsWrap}>
                  {careerOptions.map((opt) => {
                    const isSelected = selectedCareer === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        style={[
                          styles.optionPill,
                          isSelected && styles.optionPillActive,
                        ]}
                        activeOpacity={0.75}
                        onPress={() => onSelectCareer(opt.value)}
                      >
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={15}
                            color="#FFFFFF"
                            style={{ marginRight: 4 }}
                          />
                        )}
                        <Text
                          style={[
                            styles.optionPillText,
                            isSelected && styles.optionPillTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* 4. Công nghệ / Kỹ năng */}
            {techOptions && techOptions.length > 0 && onToggleTech && (
              <View style={styles.section}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="code-slash-outline" size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitle}>Công nghệ & Kỹ năng</Text>
                </View>
                <View style={styles.optionsWrap}>
                  {techOptions.map((tech) => {
                    const isSelected = selectedTechs.includes(tech);
                    return (
                      <TouchableOpacity
                        key={tech}
                        style={[
                          styles.optionPill,
                          isSelected && styles.optionPillActive,
                        ]}
                        activeOpacity={0.75}
                        onPress={() => onToggleTech(tech)}
                      >
                        {isSelected && (
                          <Ionicons
                            name="checkmark-circle"
                            size={15}
                            color="#FFFFFF"
                            style={{ marginRight: 4 }}
                          />
                        )}
                        <Text
                          style={[
                            styles.optionPillText,
                            isSelected && styles.optionPillTextActive,
                          ]}
                        >
                          {tech}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.resetBtn}
              activeOpacity={0.7}
              onPress={onReset}
            >
              <Ionicons name="refresh-outline" size={17} color={COLORS.textSecondary} />
              <Text style={styles.resetBtnText}>Đặt lại</Text>
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <Button
                title={
                  totalResultsCount !== undefined
                    ? `Áp dụng (${totalResultsCount})`
                    : 'Áp dụng bộ lọc'
                }
                variant="primary"
                size="md"
                onPress={() => {
                  onApply?.();
                  onClose();
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: RADIUS.xl + 4,
    borderTopRightRadius: RADIUS.xl + 4,
    maxHeight: '85%',
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    ...COLORS.shadowMd,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '800',
    color: COLORS.text,
  },
  badgeCount: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  badgeCountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  scrollBody: {
    paddingHorizontal: SPACING.lg,
  },
  scrollContent: {
    paddingVertical: SPACING.md,
    gap: SPACING.lg,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...COLORS.shadow,
  },
  optionPillText: {
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  optionPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
  },
  resetBtnText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
