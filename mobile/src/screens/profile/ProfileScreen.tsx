import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConnectionModal } from '../../components/common/ConnectionModal';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { Ionicons } from '@expo/vector-icons';

export const ProfileScreen: React.FC = () => {
  const { user, logout, serverUrl } = useAuthStore();
  const [showConfigModal, setShowConfigModal] = useState(false);

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất tài khoản?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  return (
    <ScreenContainer scrollable safeAreaEdges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Hồ Sơ Cá Nhân</Text>
      </View>

      {/* Candidate Profile Card */}
      <Card elevated style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={36} color={COLORS.primary} />
        </View>
        <Text style={styles.candidateName}>{user?.fullName || 'Ứng Viên'}</Text>
        <Text style={styles.candidateEmail}>{user?.email || 'email@example.com'}</Text>

        <View style={styles.badgeRow}>
          <Badge label={user?.role || 'CANDIDATE'} variant="indigo" />
          {user?.targetPosition && (
            <Badge label={user.targetPosition} variant="blue" />
          )}
          {user?.candidateLevel && (
            <Badge label={user.candidateLevel} variant="emerald" />
          )}
        </View>
      </Card>

      {/* App & Server Settings */}
      <Text style={styles.sectionTitle}>Cấu Hình Ứng Dụng</Text>
      <Card style={styles.settingsCard}>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => setShowConfigModal(true)}
        >
          <View style={styles.settingIconBox}>
            <Ionicons name="server-outline" size={18} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>Địa chỉ Máy Chủ Backend</Text>
            <Text style={styles.settingSub} numberOfLines={1}>
              {serverUrl}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingIconBox}>
            <Ionicons name="phone-portrait-outline" size={18} color={COLORS.purple} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>Nền Tảng Chạy</Text>
            <Text style={styles.settingSub}>Expo Go (SDK 57 / React Native 0.86)</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingIconBox}>
            <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.successDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>Bảo Mật</Text>
            <Text style={styles.settingSub}>Expo SecureStore JWT Token Encrypted</Text>
          </View>
        </View>
      </Card>

      {/* Logout Button */}
      <Button
        title="Đăng Xuất Tài Khoản"
        variant="danger"
        size="lg"
        onPress={handleLogout}
        icon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
        style={{ marginTop: SPACING.xl }}
      />

      <ConnectionModal
        visible={showConfigModal}
        onClose={() => setShowConfigModal(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  profileCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...COLORS.shadow,
  },
  candidateName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.text,
  },
  candidateEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  settingsCard: {
    padding: 0,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  settingSub: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: SPACING.md,
  },
});
