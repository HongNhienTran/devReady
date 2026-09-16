import React from 'react';
import { 
  FileX, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  UploadCloud, 
  HelpCircle
} from 'lucide-react';

interface ResumeInvalidCvModalProps {
  isOpen: boolean;
  onClose: () => void;
  errorMessage: string | null;
  fileName?: string | null;
  onSelectAnotherFile?: () => void;
}

export const ResumeInvalidCvModal: React.FC<ResumeInvalidCvModalProps> = ({
  isOpen,
  onClose,
  errorMessage,
  fileName,
  onSelectAnotherFile,
}) => {
  if (!isOpen) return null;

  // Lọc thông báo thân thiện từ backend
  const displayError = errorMessage || 'Tài liệu tải lên không đạt tiêu chuẩn của một bản hồ sơ ứng tuyển (CV).';

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 animate-scaleUp relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nền trang trí nhẹ góc trên */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-500/10 dark:bg-red-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Nút đóng */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          title="Đóng thông báo"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon & Tiêu đề chính */}
        <div className="flex items-start gap-4 pr-6">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-200/80 dark:border-red-800/80 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 shadow-xs">
            <FileX className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 uppercase tracking-wider">
                Từ chối tiếp nhận
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Tệp Không Phải Là Hồ Sơ CV
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hệ thống kiểm định CV (Gatekeeper) đã chặn tệp này trước khi đưa vào phân tích AI.
            </p>
          </div>
        </div>

        {/* Khối chi tiết thông báo lỗi từ Backend / Validator */}
        <div className="p-4 rounded-2xl bg-red-50/80 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/60 space-y-2">
          {fileName && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pb-1.5 border-b border-red-200/60 dark:border-red-900/40">
              <span className="text-slate-400">Tệp đã tải lên:</span>
              <span className="font-semibold text-red-700 dark:text-red-300 truncate max-w-[280px]">
                {fileName}
              </span>
            </div>
          )}
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-red-800 dark:text-red-300 leading-relaxed font-medium whitespace-pre-line">
              {displayError}
            </p>
          </div>
        </div>

        {/* Tiêu chuẩn hồ sơ hợp lệ để người dùng đối chiếu */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
            <span>Tiêu chuẩn một bản CV hợp lệ (400 - 1.000 từ):</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">1. Thông tin liên hệ (Email/SĐT)</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">2. Tóm tắt nghề nghiệp (Summary)</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">3. Kỹ năng chuyên môn (Skills)</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">4. Kinh nghiệm hoặc Dự án</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 sm:col-span-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">5. Học vấn / Bằng cấp đào tạo (Education)</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic pt-1">
            * Bắt buộc có đủ 5 phân mục trên và độ dài từ 400 đến 1.000 từ. Hệ thống tự động từ chối: hóa đơn, hợp đồng, báo cáo học thuật, bài viết thông thường hoặc file scan ảnh không có text layer.
          </p>
        </div>

        {/* Nút hành động */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          {onSelectAnotherFile && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectAnotherFile();
              }}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Tải lên tệp CV khác</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`w-full ${onSelectAnotherFile ? 'sm:w-auto' : 'sm:flex-1'} py-3 px-5 rounded-xl font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition cursor-pointer`}
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
};
