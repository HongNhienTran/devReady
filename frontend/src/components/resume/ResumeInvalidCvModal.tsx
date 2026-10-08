import React, { useMemo } from 'react';
import { 
  FileX, 
  X, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  UploadCloud, 
  HelpCircle,
  FileText,
  Lightbulb,
  Info,
  ImageOff,
  FileWarning
} from 'lucide-react';

interface ResumeInvalidCvModalProps {
  isOpen: boolean;
  onClose: () => void;
  errorMessage: string | null;
  fileName?: string | null;
  onSelectAnotherFile?: () => void;
}

interface ParsedGatekeeperError {
  isParsed: boolean;
  isImageOrScanned: boolean;
  landmarkCount?: number;
  rawMissingText?: string;
  hasMissingLandmarks: boolean;
  wordCount?: number;
  minWords: number;
  maxWords: number;
  wordStatus: 'TOO_FEW' | 'TOO_MANY' | 'OK' | 'UNKNOWN';
  wordNote?: string;
  actionGuide?: string;
  rawMessage: string;
}

const ATS_CATEGORIES = [
  {
    key: 'contact',
    name: 'Thông tin liên hệ',
    subtitle: 'Email, Số điện thoại, Địa chỉ, LinkedIn, GitHub',
    check: (text: string) => /thông tin liên hệ|liên hệ|contact|email/i.test(text),
  },
  {
    key: 'summary',
    name: 'Tóm tắt nghề nghiệp / Mục tiêu',
    subtitle: 'Professional Summary, Career Objective, Giới thiệu',
    check: (text: string) => /tóm tắt|mục tiêu|summary|objective|profile/i.test(text),
  },
  {
    key: 'skills',
    name: 'Kỹ năng chuyên môn',
    subtitle: 'Technical Skills, Ngôn ngữ, Framework, Công cụ',
    check: (text: string) => /kỹ năng|skills|chuyên môn|technologies/i.test(text),
  },
  {
    key: 'experience',
    name: 'Kinh nghiệm hoặc Dự án',
    subtitle: 'Experience, Projects, Lịch sử làm việc, Dự án thực tế',
    check: (text: string) => /kinh nghiệm|dự án|experience|projects/i.test(text),
  },
  {
    key: 'education',
    name: 'Học vấn / Đào tạo',
    subtitle: 'Education, Đại học, Cao đẳng, Bằng cấp, Chứng chỉ',
    check: (text: string) => /học vấn|đào tạo|education|bằng cấp/i.test(text),
  },
];

export const ResumeInvalidCvModal: React.FC<ResumeInvalidCvModalProps> = ({
  isOpen,
  onClose,
  errorMessage,
  fileName,
  onSelectAnotherFile,
}) => {
  if (!isOpen) return null;

  const rawError = errorMessage || 'Tài liệu tải lên không đạt tiêu chuẩn của một bản hồ sơ ứng tuyển (CV).';

  // Parser bóc tách thông tin cấu trúc từ thông báo lỗi Gatekeeper của Backend
  const parsedData = useMemo<ParsedGatekeeperError>(() => {
    let landmarkCount: number | undefined = undefined;
    let rawMissingText: string | undefined = undefined;
    let hasMissingLandmarks = false;
    let wordCount: number | undefined = undefined;
    let minWords = 200;
    let maxWords = 1000;
    let wordStatus: 'TOO_FEW' | 'TOO_MANY' | 'OK' | 'UNKNOWN' = 'UNKNOWN';
    let wordNote: string | undefined = undefined;
    let actionGuide: string | undefined = undefined;

    // Kiểm tra xem lỗi có phải do tệp dạng hình ảnh / scan không có Text Layer
    const isImageOrScanned = /hình ảnh|file scan|quét scan|text layer|không có lớp văn bản|rasterized|tử huyệt ats/i.test(rawError);

    // 1. Phân tích danh mục thiếu
    const missingMatch = rawError.match(/Thiếu danh mục bắt buộc(?:\s*\(chỉ tìm thấy\s*(\d+)\/5\s*danh mục chuẩn ATS\))?:\s*File đang thiếu\s*\[(.*?)\]/i);
    if (missingMatch) {
      hasMissingLandmarks = true;
      if (missingMatch[1]) {
        landmarkCount = parseInt(missingMatch[1], 10);
      }
      rawMissingText = missingMatch[2];
    } else if (rawError.includes('Thiếu danh mục')) {
      hasMissingLandmarks = true;
    }

    // 2. Phân tích số lượng từ
    const tooFewMatch = rawError.match(/Số lượng từ không đạt chuẩn:\s*Tệp hiện chỉ có\s*(\d+)\s*từ\s*\(Quy định bắt buộc từ\s*(\d+)\s*đến\s*(\d+)\s*từ\)\.\s*([^•👉\n]*)/i);
    if (tooFewMatch) {
      wordCount = parseInt(tooFewMatch[1], 10);
      minWords = parseInt(tooFewMatch[2], 10);
      maxWords = parseInt(tooFewMatch[3], 10);
      wordStatus = 'TOO_FEW';
      wordNote = tooFewMatch[4]?.trim();
    } else {
      const tooManyMatch = rawError.match(/Số lượng từ vượt quá giới hạn:\s*Tệp có\s*(\d+)\s*từ.*?vượt quá mức tối đa cho phép là\s*(\d+)\s*từ.*?\.\s*([^•👉\n]*)/i);
      if (tooManyMatch) {
        wordCount = parseInt(tooManyMatch[1], 10);
        maxWords = parseInt(tooManyMatch[2], 10);
        wordStatus = 'TOO_MANY';
        wordNote = tooManyMatch[3]?.trim();
      }
    }

    // 3. Phân tích hướng dẫn hành động
    const guideMatch = rawError.match(/👉\s*([^•\n]*)/);
    if (guideMatch) {
      actionGuide = guideMatch[1]?.trim();
    }

    const isParsed = isImageOrScanned || hasMissingLandmarks || wordStatus !== 'UNKNOWN';

    return {
      isParsed,
      isImageOrScanned,
      landmarkCount,
      rawMissingText,
      hasMissingLandmarks,
      wordCount,
      minWords,
      maxWords,
      wordStatus,
      wordNote,
      actionGuide,
      rawMessage: rawError,
    };
  }, [rawError]);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl animate-scaleUp relative overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nền trang trí nhẹ góc trên */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-rose-500/10 dark:bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-amber-500/10 dark:bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Nút đóng */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer z-10"
          title="Đóng thông báo"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800/80 pr-12">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-xs border ${
              parsedData.isImageOrScanned
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/80 text-amber-600 dark:text-amber-400'
                : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/80 dark:border-rose-800/80 text-rose-600 dark:text-rose-400'
            }`}>
              {parsedData.isImageOrScanned ? (
                <ImageOff className="w-6 h-6 sm:w-7 sm:h-7" />
              ) : (
                <FileX className="w-6 h-6 sm:w-7 sm:h-7" />
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {parsedData.isImageOrScanned ? (
                  <>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      Cảnh Báo Tử Huyệt ATS
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                      CV Dạng Hình Ảnh / Scan
                    </span>
                  </>
                ) : (
                  <>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                      Chốt Gatekeeper
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      Từ chối tiếp nhận
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {parsedData.isImageOrScanned 
                  ? 'Phát Hiện CV Dạng Hình Ảnh (Không Có Text Layer)' 
                  : 'Tài Liệu Không Đạt Chuẩn Hồ Sơ CV'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {parsedData.isImageOrScanned
                  ? 'Tệp PDF của bạn là hình ảnh phẳng không có lớp văn bản số. Hầu hết hệ thống ATS doanh nghiệp sẽ tự động loại hồ sơ này vì không đọc được nội dung.'
                  : 'Hệ thống kiểm định đầu vào tự động ngắt sớm để bảo vệ chất lượng dữ liệu và tránh lãng phí chi phí AI.'}
              </p>
            </div>
          </div>

          {/* Tên tệp tải lên */}
          {fileName && (
            <div className="mt-3.5 flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs">
              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-slate-500 dark:text-slate-400">Tệp đã nạp:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[320px] sm:max-w-md">
                {fileName}
              </span>
            </div>
          )}
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-6">
          
          {/* TRƯỜNG HỢP 1: CV LÀ DẠNG HÌNH ẢNH / SCAN (ĐẶC BIỆT NGUY HIỂM VỚI ATS) */}
          {parsedData.isImageOrScanned ? (
            <div className="space-y-5">
              {/* Box giải thích tử huyệt ATS */}
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 space-y-3">
                <div className="flex items-center gap-2">
                  <FileWarning className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                    Tại sao các hệ thống ATS doanh nghiệp đánh trượt CV này?
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-rose-200/80 dark:border-rose-900/40 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <XCircle className="w-4 h-4" />
                      <span>CV Dạng Ảnh Hiện Tại</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      Chỉ là ảnh scan hoặc ảnh phẳng (flattened image). Máy quét ATS <strong>hoàn toàn không thấy chữ</strong> ➡️ Nhận diện là trang trắng ➡️ <strong>0 điểm từ khóa</strong> (Đánh rớt tự động).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-emerald-200/80 dark:border-emerald-900/40 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>CV Chuẩn Text-Based PDF</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      Có lớp văn bản kỹ thuật số (Text Layer). Bot ATS bóc tách được <strong>100% từ khóa kỹ năng</strong>, so khớp chính xác với JD và chuyển hồ sơ tới nhà tuyển dụng.
                    </p>
                  </div>
                </div>
              </div>

              {/* Hướng dẫn khắc phục chi tiết theo công cụ */}
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-200 uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>3 Bước xuất file chuẩn ATS cực kỳ đơn giản:</span>
                </div>

                <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      1
                    </span>
                    <div>
                      <strong className="text-slate-900 dark:text-white">Nếu dùng Canva:</strong> Chọn nút <em>Chia sẻ (Share) &gt; Tải xuống (Download) &gt; Loại tệp: chọn &quot;PDF Tiêu chuẩn&quot; (PDF Standard)</em>. Tuyệt đối không tải ảnh PNG/JPG rồi gộp thành PDF.
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      2
                    </span>
                    <div>
                      <strong className="text-slate-900 dark:text-white">Nếu dùng Microsoft Word / Google Docs:</strong> Chọn <em>Tệp (File) &gt; Xuất (Export) &gt; Tạo tài liệu PDF</em> (giữ nguyên lớp văn bản gốc).
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      3
                    </span>
                    <div>
                      <strong className="text-slate-900 dark:text-white">Mẹo kiểm tra nhanh trước khi nộp:</strong> Mở file PDF trên máy tính, dùng chuột kéo thử để <strong>bôi đen (chọn) các dòng chữ</strong>. Nếu bạn bôi đen và copy được chữ thì đó là file chuẩn ATS!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* TRƯỜNG HỢP 2: LỖI THIẾU DANH MỤC HOẶC SAI DUNG LƯỢNG TỪ */
            <>
              {/* 1. KHỐI HIỂN THỊ DUNG LƯỢNG TỪ (WORD COUNT GAUGE) NẾU CÓ */}
              {parsedData.wordCount !== undefined && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-rose-50/70 to-amber-50/40 dark:from-rose-950/30 dark:to-amber-950/20 border border-rose-200/80 dark:border-rose-900/60 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-200">
                        Số lượng từ vựng không đạt chuẩn
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Quy chuẩn ATS:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                        {parsedData.minWords} - {parsedData.maxWords} từ
                      </span>
                    </div>
                  </div>

                  {/* Thước đo số từ trực quan */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-end justify-between text-xs">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
                          {parsedData.wordCount}
                        </span>
                        <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                          từ hiện có
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        {parsedData.wordStatus === 'TOO_FEW' 
                          ? `Thiếu ít nhất ${parsedData.minWords - parsedData.wordCount} từ`
                          : `Vượt quá ${parsedData.wordCount - parsedData.maxWords} từ`}
                      </span>
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="relative h-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="absolute top-0 bottom-0 bg-emerald-500/25 border-x border-emerald-500/40"
                        style={{
                          left: `${(parsedData.minWords / 1200) * 100}%`,
                          width: `${((parsedData.maxWords - parsedData.minWords) / 1200) * 100}%`,
                        }}
                        title="Vùng hợp lệ: 200 - 1.000 từ"
                      />
                      <div 
                        className={`h-full transition-all duration-500 rounded-full ${
                          parsedData.wordStatus === 'TOO_FEW' 
                            ? 'bg-rose-500' 
                            : parsedData.wordStatus === 'TOO_MANY'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(8, (parsedData.wordCount / 1200) * 100))}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 pt-0.5 font-medium">
                      <span>0 từ</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        Chuẩn {parsedData.minWords} từ
                      </span>
                      <span>1.000 từ</span>
                      <span>1.200+ từ</span>
                    </div>
                  </div>

                  {parsedData.wordNote && (
                    <p className="text-xs text-rose-800 dark:text-rose-300/90 leading-relaxed font-medium pt-1">
                      💡 {parsedData.wordNote}
                    </p>
                  )}
                </div>
              )}

              {/* 2. KHỐI KIỂM TRA 5 DANH MỤC ATS BẮT BUỘC (HR OPEN STANDARDS) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    <HelpCircle className="w-4 h-4 text-blue-500" />
                    <span>Kiểm tra 5 phân mục cốt lõi chuẩn ATS:</span>
                  </div>
                  {parsedData.landmarkCount !== undefined && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                      Chỉ đạt {parsedData.landmarkCount}/5 mục
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ATS_CATEGORIES.map((cat, index) => {
                    const isMissing = parsedData.rawMissingText 
                      ? cat.check(parsedData.rawMissingText)
                      : parsedData.hasMissingLandmarks;

                    return (
                      <div 
                        key={cat.key}
                        className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                          isMissing
                            ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
                            : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/40'
                        } ${index === 4 ? 'sm:col-span-2' : ''}`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          {isMissing ? (
                            <div className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-900 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                              <XCircle className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className={`text-xs font-bold truncate ${
                              isMissing ? 'text-rose-900 dark:text-rose-200' : 'text-slate-800 dark:text-slate-200'
                            }`}>
                              {index + 1}. {cat.name}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {cat.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 uppercase tracking-wider ${
                          isMissing
                            ? 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300'
                            : 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300'
                        }`}>
                          {isMissing ? 'Đang thiếu' : 'Đã có'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                  * Quy định chuẩn ATS quốc tế bắt buộc phải có đầy đủ cả 5 phần trên để máy bóc tách thông tin chính xác.
                </p>
              </div>

              {/* 3. KHỐI HƯỚNG DẪN HÀNH ĐỘNG KHẮC PHỤC (ACTION GUIDE) */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-200 uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Hướng dẫn khắc phục nhanh:</span>
                </div>
                <p className="text-xs sm:text-sm text-blue-900 dark:text-blue-200 leading-relaxed">
                  {parsedData.actionGuide || 'Vui lòng bổ sung các phân mục còn thiếu với tiêu đề rõ ràng, đảm bảo độ dài từ 200 đến 1.000 từ và xuất tệp dạng PDF/Word có text layer trước khi nạp lại.'}
                </p>
                <div className="pt-1 flex items-start gap-2 text-[11px] text-blue-700 dark:text-blue-300/80">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Lưu ý: Hệ thống từ chối các tệp scan ảnh thuần túy không có lớp chữ, hóa đơn, bài báo học thuật hoặc hợp đồng.
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/60 flex flex-col sm:flex-row items-center gap-3">
          {onSelectAnotherFile && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectAnotherFile();
              }}
              className="w-full sm:flex-1 py-3 px-5 rounded-xl font-bold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Tải lên tệp CV khác</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`w-full ${onSelectAnotherFile ? 'sm:w-auto' : 'sm:flex-1'} py-3 px-6 rounded-xl font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer`}
          >
            Đã hiểu & Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
