import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  UploadCloud,
  Download,
  Trash2,
} from 'lucide-react';
import { CvItem } from '@/services/resumeService';

interface ProfileCvTabProps {
  savedCvs: CvItem[];
  isLoadingCvs: boolean;
  isUploadingCv: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSetDefaultCv: (id: string) => void;
  onDeleteCv: (id: string) => void;
  formatFileSize: (bytes?: number) => string;
  formatDate: (dateString?: string) => string;
}

export const ProfileCvTab: React.FC<ProfileCvTabProps> = ({
  savedCvs,
  isLoadingCvs,
  isUploadingCv,
  onFileUpload,
  onSetDefaultCv,
  onDeleteCv,
  formatFileSize,
  formatDate,
}) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-600" />
            <span>Kho Lưu Trữ & Quản Lý CV</span>
          </h3>
          <p className="text-xs text-slate-500">
            Lưu trữ các phiên bản CV thực tế để tự động dùng khi phỏng vấn hoặc đối soát ATS.
          </p>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileUpload}
          accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingCv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer disabled:opacity-60"
        >
          {isUploadingCv ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Đang tải lên...</span>
            </>
          ) : (
            <>
              <UploadCloud className="w-4 h-4" />
              <span>Tải lên CV mới</span>
            </>
          )}
        </button>
      </div>

      {/* Loading State */}
      {isLoadingCvs && (
        <div className="py-12 text-center space-y-2">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Đang tải danh sách CV...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoadingCvs && savedCvs.length === 0 && (
        <div className="py-12 px-4 text-center space-y-4 border-2 border-dashed border-slate-200 rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-brand-600 flex items-center justify-center mx-auto">
            <FileText className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-800">
              Chưa có tệp CV nào được lưu trữ
            </h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Hãy tải lên tệp CV (PDF/DOCX) của bạn để lưu làm hồ sơ mặc định và tiến hành chấm điểm ATS đối soát tiêu chuẩn ngành.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-brand-50 border border-brand-300 text-brand-700 hover:bg-brand-100 transition cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Tải lên CV đầu tiên</span>
          </button>
        </div>
      )}

      {/* CV Items List */}
      {!isLoadingCvs && savedCvs.length > 0 && (
        <div className="space-y-3">
          {savedCvs.map((cv) => (
            <div
              key={cv.id}
              className={`p-4 sm:p-5 rounded-xl border transition-all duration-200 ${
                cv.isDefault
                  ? 'bg-brand-50/40 border-brand-300 shadow-2xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">
                        {cv.fileName}
                      </h4>
                      {cv.isDefault && (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-brand-600 text-white shadow-2xs">
                          CV Mặc Định
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Dung lượng: {formatFileSize(cv.fileSize)} • Tải lên: {formatDate(cv.uploadedAt)} • Điểm ATS:{' '}
                      {cv.latestScore != null ? (
                        <strong className="text-emerald-600 font-semibold">
                          {cv.latestScore}/100
                        </strong>
                      ) : (
                        <span className="text-slate-400 italic">Chưa đánh giá</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center flex-wrap">
                  <button
                    type="button"
                    onClick={() => navigate('/resume')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-brand-50 border border-brand-200 text-brand-700 hover:bg-brand-100 transition cursor-pointer"
                  >
                    Đánh giá ATS
                  </button>

                  {!cv.isDefault && (
                    <button
                      type="button"
                      onClick={() => onSetDefaultCv(cv.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-slate-800 transition cursor-pointer"
                    >
                      Đặt mặc định
                    </button>
                  )}

                  {cv.fileUrl && (
                    <a
                      href={cv.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition inline-flex items-center"
                      title="Xem/Tải xuống tệp"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteCv(cv.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition cursor-pointer"
                    title="Xóa CV"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
