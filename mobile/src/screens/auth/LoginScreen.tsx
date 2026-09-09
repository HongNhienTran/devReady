import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConnectionModal } from '../../components/common/ConnectionModal';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

interface LoginScreenProps {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { login, serverUrl } = useAuthStore();
  const [email, setEmail] = useState('candidate@devready.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConnectionModal, setShowConnectionModal] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ Email và Mật khẩu.');
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
    } catch (err: any) {
      console.log('Login error:', err);
      const serverMsg = err.response?.data?.message;
      const status = err.response?.status;
      let detailedMsg = '';

      if (status === 401 || status === 400) {
        detailedMsg = serverMsg || 'Sai email hoặc mật khẩu. Vui lòng kiểm tra lại.';
      } else if (!err.response) {
        detailedMsg = `Không thể kết nối đến máy chủ (${err.message || 'Lỗi mạng'}).\n• Đang gọi tới: ${serverUrl}\n• Hãy kiểm tra điện thoại và máy tính có cùng kết nối WiFi hay không.`;
      } else {
        detailedMsg = serverMsg || `Lỗi máy chủ (${status}). Vui lòng thử lại sau.`;
      }

      Alert.alert('Đăng nhập không thành công', detailedMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('candidate@devready.com');
    setPassword('password123');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={{ paddingHorizontal: SPACING.lg }}>
      <View style={styles.headerContainer}>
        <View style={styles.logoBadge}>
          <Ionicons name="sparkles" size={28} color={COLORS.primary} />
        </View>
        <Text style={styles.brandTitle}>
          dev<Text style={{ color: COLORS.primary }}>Ready</Text>
        </Text>
        <Text style={styles.brandSubtitle}>Ứng dụng Di Động Học Tập & Ôn Luyện Phỏng Vấn</Text>
      </View>

      <Card elevated style={styles.card}>
        <Text style={styles.cardTitle}>Đăng Nhập Ứng Viên</Text>
        <Text style={styles.cardSub}>Đồng bộ tiến độ học Flashcard & Streak của bạn</Text>

        {/* Current API Host Info */}
        <TouchableOpacity
          style={styles.serverPill}
          onPress={() => setShowConnectionModal(true)}
        >
          <View style={styles.serverStatusDot} />
          <Text style={styles.serverPillText} numberOfLines={1}>
            API: {serverUrl}
          </Text>
          <Ionicons name="create-outline" size={14} color={COLORS.primary} />
        </TouchableOpacity>

        {/* Email Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="candidate@devready.com"
              placeholderTextColor={COLORS.textSubtle}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>
        </View>

        {/* Password Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mật khẩu</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textSubtle}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Demo Autofill Button */}
        <TouchableOpacity style={styles.demoFillBtn} onPress={handleFillDemo}>
          <Ionicons name="flash" size={13} color={COLORS.amber} />
          <Text style={styles.demoFillText}>Điền tài khoản mẫu (candidate@devready.com)</Text>
        </TouchableOpacity>

        {/* Login Button */}
        <Button
          title="Đăng Nhập"
          variant="primary"
          size="lg"
          loading={loading}
          onPress={handleLogin}
          style={{ marginTop: SPACING.md }}
        />

        {/* Register Navigation */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Chưa có tài khoản?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}> Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Quick Config IP button */}
      <View style={styles.toolsContainer}>
        <TouchableOpacity
          style={styles.toolButton}
          onPress={() => setShowConnectionModal(true)}
        >
          <Ionicons name="settings-outline" size={15} color={COLORS.textSecondary} />
          <Text style={styles.toolButtonText}>Cấu hình IP Backend</Text>
        </TouchableOpacity>
      </View>

      <ConnectionModal
        visible={showConnectionModal}
        onClose={() => setShowConnectionModal(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.xl,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    ...COLORS.shadow,
  },
  brandTitle: {
    fontSize: FONT_SIZES.hero,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  card: {
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
  },
  cardTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardSub: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  serverPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: 5,
    marginBottom: SPACING.md,
    gap: 6,
  },
  serverStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.primary,
  },
  serverPillText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
  },
  demoFillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  demoFillText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  registerLink: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  toolsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  toolButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: '#FFFFFF',
    gap: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.shadow,
  },
  toolButtonText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
  },
});
