import React, { useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, X, AlertCircle } from 'lucide-react';

interface ResumeStep2UploadProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  existingCvName?: string;
  useExistingCv: boolean;
  onToggleUseExistingCv: (val: boolean) => void;
}

export const ResumeStep2Upload: React.FC<ResumeStep2UploadProps> = ({
  selectedFile,
  onFileSelect,
  existingCvName = 'CV_NguyenVanA_SoftwareEngineer.pdf',
  useExistingCv,
  onToggleUseExistingCv
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.name.endsWith('.docx') || file.name.endsWith('.pdf')) {
        onFileSelect(file);
        onToggleUseExistingCv(false);
      } else {
        alert('Vui lòng chọn file định dạng PDF hoặc DOCX (tối đa 10MB)');
      }
    }
  };

  const handleClearFile = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Step Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Nộp CV
        </h3>
      </div>

      {/* CV Options Box */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Left Label */}
        <div className="sm:col-span-4 flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Nộp CV tại đây:
          </span>
        </div>

        {/* Right Actions */}
        <div className="sm:col-span-8 flex flex-wrap items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
          />

          {/* Upload Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 hover:border-brand-500 transition-all duration-200 shadow-sm active:scale-98 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-brand-500" />
            <span>Chọn từ thiết bị ▾</span>
          </button>

          {/* Use Profile CV Option */}
          {existingCvName && (
            <button
              type="button"
              onClick={() => {
                onToggleUseExistingCv(!useExistingCv);
                if (!useExistingCv) onFileSelect(null);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 border cursor-pointer ${
                useExistingCv
                  ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold shadow-sm'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <CheckCircle2 className={`w-4 h-4 ${useExistingCv ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
              <span>Dùng CV mặc định trong hồ sơ</span>
            </button>
          )}
        </div>
      </div>

      {/* Selected File Status Banner */}
      {selectedFile && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-brand-50/80 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800/80 text-sm animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • File tải lên từ máy
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearFile}
            className="text-slate-400 hover:text-red-500 p-1 transition-colors"
            title="Gỡ file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {useExistingCv && !selectedFile && (
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-sm animate-fadeIn">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">
              {existingCvName}
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              ✓ Đã chọn sử dụng hồ sơ CV chính của bạn
            </p>
          </div>
        </div>
      )}

      {!selectedFile && !useExistingCv && (
        <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          Vui lòng tải lên CV (PDF hoặc DOCX) để AI Devie đối soát từ khóa ATS và các tiêu chí chuyên môn!
        </p>
      )}
    </div>
  );
};
