import React, { useRef, useState, useEffect } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  FolderGit2, 
  Calendar, 
  HardDrive, 
  Trash2,
  Plus,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { CvItem } from '@/services/resumeService';

interface ResumeStep2UploadProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  resumes: CvItem[];
  selectedCvId: string | null;
  onSelectCvId: (id: string | null) => void;
}

export const ResumeStep2Upload: React.FC<ResumeStep2UploadProps> = ({
  selectedFile,
  onFileSelect,
  resumes,
  selectedCvId,
  onSelectCvId,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'EXISTING' | 'UPLOAD_NEW'>(
    resumes && resumes.length > 0 ? 'EXISTING' : 'UPLOAD_NEW'
  );
  const [isDragOver, setIsDragOver] = useState(false);

  // Tự động mở tab Kho CV nếu có CV sẵn trong tài khoản và chọn trước CV mặc định
  useEffect(() => {
    if (resumes && resumes.length > 0) {
      if (!selectedFile) {
        setActiveTab('EXISTING');
        // Nếu chưa có CV nào được chọn, tự động gán CV mặc định hoặc CV đầu tiên
        if (!selectedCvId) {
          const defaultCv = resumes.find((c) => c.isDefault) || resumes[0];
          if (defaultCv) {
            onSelectCvId(defaultCv.id);
          }
        }
      }
    } else if (!selectedFile) {
      setActiveTab('UPLOAD_NEW');
    }
  }, [resumes, selectedFile, selectedCvId, onSelectCvId]);

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const k = 1024;
    if (bytes < k) return `${bytes} B`;
    if (bytes < k * k) return `${(bytes / k).toFixed(1)} KB`;
    return `${(bytes / (k * k)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Mới tải lên';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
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
      onSelectCvId(null);
      setActiveTab('UPLOAD_NEW');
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

  const handleClearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Step Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>Nộp CV & Hồ Sơ Đánh Giá</span>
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

      {/* 2 Tabs: Kho CV Của Bạn vs Tải Tệp Mới */}
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab('EXISTING')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'EXISTING'
              ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <FolderGit2 className="w-4 h-4" />
          <span>Kho CV Của Bạn ({resumes?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('UPLOAD_NEW')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'UPLOAD_NEW'
              ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Tải File Mới Từ Máy</span>
        </button>
      </div>

      {/* Tab 1 Content: Danh sách CV đã có trong tài khoản */}
      {activeTab === 'EXISTING' && (
        <div className="space-y-3">
          {resumes && resumes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {resumes.map((cv) => {
                  const isSelected = selectedCvId === cv.id && !selectedFile;
                  return (
                    <div
                      key={cv.id}
                      onClick={() => {
                        onSelectCvId(cv.id);
                        onFileSelect(null);
                      }}
                      className={`relative p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'bg-brand-50/80 dark:bg-brand-950/40 border-brand-500 ring-4 ring-brand-500/15 shadow-md shadow-brand-500/10 scale-[1.01]'
                          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-slate-50/80 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-brand-600 text-white shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={cv.fileName}>
                              {cv.fileName}
                            </h4>
                            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              <span className="flex items-center gap-1">
                                <HardDrive className="w-3 h-3" />
                                {formatFileSize(cv.fileSize)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(cv.uploadedAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Selection Radio / Check icon */}
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-brand-600 border-brand-600 text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700'
                          }`}
                        >
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                      {/* Bottom Badges */}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-700/60">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {cv.isDefault && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[10px] font-bold border border-amber-200 dark:border-amber-800">
                              <Sparkles className="w-3 h-3" />
                              CV Mặc Định
                            </span>
                          )}
                          {cv.latestScore !== undefined && cv.latestScore !== null && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                              Điểm: {Math.round(cv.latestScore)}/100
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-brand-600 px-2.5 py-0.5 rounded-md shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đang chọn
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
          ) : (
            <div className="text-center p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
              <FolderGit2 className="w-10 h-10 mx-auto text-slate-400" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Bạn chưa có CV nào được lưu trong kho
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hãy tải lên một tệp CV từ thiết bị của bạn để hệ thống tự động lưu vào hồ sơ
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('UPLOAD_NEW')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tải CV mới ngay</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2 Content: Tải tệp CV mới từ máy */}
      {activeTab === 'UPLOAD_NEW' && (
        <div>
          {selectedFile ? (
            /* Selected New File Card Preview */
            <div className="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-300 dark:border-brand-800 flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {selectedFile.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatFileSize(selectedFile.size)} • Sẵn sàng tải lên & phân tích
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Đổi file
                </button>
                <button
                  type="button"
                  onClick={handleClearFile}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                  title="Xóa tệp này"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            /* Drag and Drop Zone */
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 sm:p-10 rounded-2xl border-2 border-dashed text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-3.5 ${
                isDragOver
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30 scale-[1.01]'
                  : 'border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-800/40 hover:border-brand-400 dark:hover:border-brand-500 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center shadow-xs">
                <UploadCloud className="w-7 h-7" />
              </div>

              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Kéo thả tệp CV vào đây hoặc <span className="text-brand-600 dark:text-brand-400 underline">duyệt từ máy</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hỗ trợ định dạng PDF (.pdf), Word (.docx, .doc) dung lượng tối đa 20MB
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Safety Notice */}
      <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
        <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <span>
          devReady bảo vệ quyền riêng tư 100%. Thông tin cá nhân của bạn được ẩn danh hóa trước khi AI đánh giá.
        </span>
      </div>
    </div>
  );
};
