import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Button } from './Button';
import { useAuthStore } from '../../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

interface ConnectionModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ConnectionModal: React.FC<ConnectionModalProps> = ({ visible, onClose }) => {
  const { serverUrl, setServerUrl } = useAuthStore();
  const [urlInput, setUrlInput] = useState(serverUrl);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  React.useEffect(() => {
    if (visible) {
      setUrlInput(serverUrl);
      setTestResult(null);
    }
  }, [visible, serverUrl]);

  const handleTestConnection = async () => {
    try {
      setIsTesting(true);
      setTestResult(null);
      const cleanUrl = urlInput.trim().replace(/\/+$/, '');
      const testEndpoint = `${cleanUrl}/flashcards/filter-options`;
      await axios.get(testEndpoint, { timeout: 4000 });
      setTestResult({ success: true, message: 'Kết nối máy chủ Backend thành công! 🚀' });
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `Không kết nối được (${err.code || err.message}). Vui lòng kiểm tra IP máy chủ Spring Boot.`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    await setServerUrl(urlInput);
    Alert.alert('Thành công', 'Đã lưu cấu hình địa chỉ máy chủ API');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="server-outline" size={22} color={COLORS.primary} />
              <Text style={styles.title}>Cấu Hình Máy Chủ Backend</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={24} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            Khi chạy qua <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Expo Go</Text> trên điện thoại thật, hãy nhập địa chỉ IP mạng LAN của máy tính (Ví dụ: http://192.168.1.15:8080/api/v1).
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Backend Base API URL</Text>
            <TextInput
              style={styles.input}
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder="http://192.168.x.x:8080/api/v1"
              placeholderTextColor={COLORS.textSubtle}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.presetsRow}>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => setUrlInput('http://192.168.1.7:8080/api/v1')}
              >
                <Text style={styles.presetChipText}>WiFi PC (192.168.1.7)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => setUrlInput('http://10.0.2.2:8080/api/v1')}
              >
                <Text style={styles.presetChipText}>10.0.2.2</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => setUrlInput('http://localhost:8080/api/v1')}
              >
                <Text style={styles.presetChipText}>localhost</Text>
              </TouchableOpacity>
            </View>
          </View>

          {testResult && (
            <View
              style={[
                styles.testResultBox,
                {
                  backgroundColor: testResult.success ? COLORS.successMuted : COLORS.dangerMuted,
                  borderColor: testResult.success ? COLORS.success : COLORS.danger,
                },
              ]}
            >
              <Ionicons
                name={testResult.success ? 'checkmark-circle' : 'alert-circle'}
                size={18}
                color={testResult.success ? COLORS.success : COLORS.danger}
              />
              <Text
                style={[
                  styles.testResultText,
                  { color: testResult.success ? COLORS.success : COLORS.danger },
                ]}
              >
                {testResult.message}
              </Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <Button
              title="Test Ping"
              variant="outline"
              size="sm"
              loading={isTesting}
              onPress={handleTestConnection}
              style={{ flex: 1, marginRight: SPACING.sm }}
            />
            <Button
              title="Lưu Cấu Hình"
              variant="primary"
              size="sm"
              onPress={handleSave}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  description: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 4,
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  presetChip: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipText: {
    fontSize: FONT_SIZES.xs - 1,
    color: COLORS.primary,
    fontWeight: '600',
  },
  testResultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  testResultText: {
    fontSize: FONT_SIZES.xs,
    flex: 1,
    lineHeight: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
  },
});
