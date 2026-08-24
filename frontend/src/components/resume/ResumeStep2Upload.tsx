import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, FileCheck2, Trash2 } from 'lucide-react';
import { CvItem } from '@/services/resumeService';

interface ResumeStep2UploadProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  defaultCv: CvItem | null;
  useExistingCv: boolean;
  onToggleUseExistingCv: (val: boolean) => void;
}

export const ResumeStep2Upload: React.FC<ResumeStep2UploadProps> = ({
  selectedFile,
  onFileSelect,
  defaultCv,
  useExistingCv,
  onToggleUseExistingCv,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const k = 1024;
    if (bytes < k) return `${bytes} B`;
    if (bytes < k * k) return `${(bytes / k).toFixed(1)} KB`;
    return `${(bytes / (k * k)).toFixed(1)} MB`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    const validExtensions = ['.pdf', '.docx', '.doc'];
    const hasValidExt = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

    if (hasValidExt || file.type === 'application/pdf' || file.type.includes('word')) {
      if (file.size > 20 * 1024 * 1024) {
        alert('Dung lượng tệp không được vượt quá 20MB.');
        return;
      }
      onFileSelect(file);
      onToggleUseExistingCv(false);
    } else {
      alert('Vui lòng chọn tệp định dạng PDF hoặc Word (.docx, .doc).');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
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
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>Nộp CV & Hồ Sơ Ứng Tuyển</span>
        </h3>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Hỗ trợ PDF, DOCX (Tối đa 20MB)
        </span>
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
        className="hidden"
      />

      {/* Top Toggle: Use Default CV from Profile if available */}
      {defaultCv && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">CV mặc định trong hồ sơ:</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate max-w-[240px] sm:max-w-xs">
                {defaultCv.fileName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextState = !useExistingCv;
              onToggleUseExistingCv(nextState);
              if (nextState) onFileSelect(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border cursor-pointer ${
              useExistingCv
                ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20'
                : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:border-brand-400'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{useExistingCv ? 'Đang dùng CV này' : 'Chọn dùng CV này'}</span>
          </button>
        </div>
      )}

      {/* Drag and Drop Box (Active when not using existing default CV or when selectedFile is present) */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all duration-200 cursor-pointer ${
          isDragOver
            ? 'border-brand-500 bg-brand-50/80 dark:bg-brand-950/30 scale-[1.01]'
            : selectedFile
            ? 'border-emerald-500/80 bg-emerald-50/30 dark:bg-emerald-950/20'
            : useExistingCv
            ? 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-70 hover:opacity-100 hover:border-brand-400'
            : 'border-slate-300 dark:border-slate-700 hover:border-brand-500 hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
        }`}
      >
        {selectedFile ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-2">
            <div className="flex items-center gap-3.5 text-left">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white break-all">
                  {selectedFile.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Dung lượng: {formatFileSize(selectedFile.size)} • Sẵn sàng tải lên & phân tích
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
              >
                Đổi file khác
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearFile();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                title="Hủy file"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-brand-600 dark:text-brand-400 flex items-center justify-center shadow-xs">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200">
                Kéo thả file CV của bạn vào đây, hoặc <span className="text-brand-600 dark:text-brand-400 underline">chọn từ thiết bị</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Định dạng hỗ trợ: .PDF, .DOCX (Apache Tika sẽ tự động bóc tách text)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
        <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <span>
          devReady bảo vệ quyền riêng tư 100%. CV của bạn chỉ được dùng để phân tích điểm ATS và đối soát tiêu chuẩn tuyển dụng kỹ thuật.
        </span>
      </div>
    </div>
  );
};
