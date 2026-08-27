import React, { useState } from 'react';
import { Cpu, ShieldCheck, CheckCircle2, Save } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const SystemSettingsPage: React.FC = () => {
  const [modelName, setModelName] = useState('gemini-2.5-pro');
  const [temperature, setTemperature] = useState('0.7');
  const [maxTokens, setMaxTokens] = useState('2048');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Cấu hình Hệ thống & AI Engine
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Quản lý tham số mô hình AI, cấu hình bảo mật JWT và giới hạn phiên làm việc
        </p>
      </div>

      {isSaved && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>Cấu hình AI Engine đã được lưu thành công vào cơ sở dữ liệu!</span>
        </div>
      )}

      {/* AI Engine Settings */}
      <Card className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Cấu hình Mô hình Ngôn ngữ Lớn (LLM)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Thiết lập mô hình Gemini cho AI Interviewer & ATS Analyzer
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Mô hình AI Mặc định
              </label>
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-sm font-medium outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Khuyên dùng cho Phỏng vấn)</option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Tốc độ phản hồi nhanh)</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
              </select>
            </div>

            <Input
              label="Độ sáng tạo (Temperature: 0.0 - 1.0)"
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Giới hạn Max Output Tokens"
              type="number"
              value={maxTokens}
              onChange={(e) => setMaxTokens(e.target.value)}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Trạng thái API Key
              </label>
              <div className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-500">AIzaSyB...wK8 (Active)</span>
                <Badge variant="success">Connected</Badge>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" leftIcon={<Save className="w-4 h-4" />}>
              Lưu thay đổi cấu hình
            </Button>
          </div>
        </form>
      </Card>

      {/* Security & System Info */}
      <Card className="space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Bảo mật & Phân quyền Hệ thống
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kiểm tra trạng thái xác thực và chứng chỉ máy chủ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
            <span className="text-slate-500">Thuật toán JWT</span>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">HMAC-SHA256 (256-bit)</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
            <span className="text-slate-500">Thời hạn Access Token</span>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">15 Phút</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
            <span className="text-slate-500">Thời hạn Refresh Token</span>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">7 Ngày</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
