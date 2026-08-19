import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, Github, Sparkles, Users, Award, Code2, ShieldCheck } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.message) {
      alert('Vui lòng điền đầy đủ các trường thông tin bắt buộc.');
      return;
    }

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setIsSubmitted(true);
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fadeIn">
      
      {/* 1. Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white p-8 sm:p-12 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-amber-300 border border-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            Về chúng tôi & Kết nối
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Đồng Hành Cùng Ứng Viên IT Chinh Phục Mọi Buổi Phỏng Vấn
          </h1>

          <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
            <strong>devReady</strong> là nền tảng luyện phỏng vấn giả lập 1:1 và nâng cao năng lực ứng viên IT ứng dụng Trí Tuệ Nhân Tạo (AI), được phát triển trong khuôn khổ đề tài <strong>Khóa luận tốt nghiệp ngành Công nghệ Thông tin</strong>.
          </p>
        </div>
      </div>

      {/* 2. About Us: Sứ Mệnh & Đội Ngũ Tác Giả */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Đội ngũ tác giả */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Đội Ngũ Tác Giả
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Thực hiện bởi <strong className="text-brand-600 dark:text-brand-400">devReady Team</strong>. Dự án được xây dựng với tâm huyết mang lại giải pháp công nghệ thiết thực cho sinh viên và lập trình viên Việt Nam.
          </p>
        </div>

        {/* Card 2: Sứ mệnh & Tầm nhìn */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Sứ Mệnh Của Nền Tảng
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Thu hẹp khoảng cách giữa môi trường đào tạo đại học và yêu cầu tuyển dụng thực tế của doanh nghiệp bằng công nghệ phỏng vấn tương tác thông minh.
          </p>
        </div>

        {/* Card 3: Nền tảng công nghệ */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Kiến Trúc Kỹ Thuật
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Ứng dụng chuẩn kiến trúc <strong>Spring Modulith (Java 21)</strong>, Spring AI, PostgreSQL, Redis, MinIO Object Storage và React Vite TypeScript.
          </p>
        </div>

      </div>

      {/* 3. Main Contact Section (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form: Gửi tin nhắn liên hệ (7 Cols) */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Gửi Tin Nhắn Cho Chúng Tôi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Bạn có thắc mắc, đóng góp ý kiến hoặc đề xuất hợp tác? Hãy gửi thông tin bên dưới:
            </p>
          </div>

          {isSubmitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-center space-y-3 animate-scaleUp">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                Gửi Tin Nhắn Thành Công!
              </h3>
              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                Cảm ơn bạn đã liên hệ với <strong>devReady Team</strong>. Chúng tôi đã nhận được thông tin và sẽ phản hồi sớm nhất qua email <strong>{formData.email}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({ fullName: '', email: '', subject: '', message: '' });
                }}
                className="mt-2 px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition"
              >
                Gửi tin nhắn khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Địa chỉ Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@domain.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Chủ đề liên hệ
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Hỏi đáp về tính năng / Góp ý đề tài..."
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nội dung tin nhắn <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Nhập nội dung chi tiết bạn muốn gửi tới devReady Team..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 active:scale-95 transition-all shadow-md shadow-brand-500/20 cursor-pointer disabled:opacity-60"
              >
                {isSending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Đang gửi tin nhắn...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Gửi tin nhắn ngay</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right Info: Kênh thông tin trực tiếp (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 sm:p-7 rounded-3xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Thông Tin Liên Lạc Trực Tiếp
            </h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Email Hộp Thư Dự Án</p>
                  <a
                    href="mailto:devready.contact@gmail.com"
                    className="font-bold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition"
                  >
                    devready.contact@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Địa Điểm Triển Khai</p>
                  <p className="font-bold text-slate-900 dark:text-white">
                    TP. Hồ Chí Minh, Việt Nam
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Github className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Mã Nguồn Mở (GitHub)</p>
                  <a
                    href="https://github.com/HongNhienTran/devReady"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-brand-600 dark:text-brand-400 hover:underline transition"
                  >
                    HongNhienTran/devReady
                  </a>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 text-xs text-brand-800 dark:text-brand-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
              <span>Phản hồi nhanh chóng trong vòng 24 giờ làm việc.</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
