import React, { useState } from 'react';
import { Mail, MapPin } from 'lucide-react';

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
    }, 800);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 animate-fadeIn">
      
      {/* 1. Minimalist Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-12 sm:mb-16">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Liên Hệ Với Chúng Tôi
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Chúng tôi luôn sẵn sàng lắng nghe mọi phản hồi, giải đáp thắc mắc và đón nhận những đề xuất hợp tác từ bạn.
        </p>
      </div>

      {/* 2. Main Content Grid (Form + Direct Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
        
        {/* Cột trái: Form gửi thông tin (7 cột) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="mb-6 space-y-1">
            <h2 className="text-lg font-bold text-slate-900">
              Gửi tin nhắn trực tiếp
            </h2>
            <p className="text-xs text-slate-500">
              Vui lòng điền thông tin bên dưới, chúng tôi sẽ phản hồi sớm nhất có thể.
            </p>
          </div>

          {isSubmitted ? (
            <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3 animate-fadeIn">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-lg font-bold">
                ✓
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Tin nhắn đã được gửi thành công!
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                Cảm ơn bạn đã liên hệ với <strong>devReady Team</strong>. Chúng tôi đã ghi nhận nội dung và sẽ phản hồi qua email <strong>{formData.email}</strong>.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({ fullName: '', email: '', subject: '', message: '' });
                  }}
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer"
                >
                  Gửi tin nhắn khác
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    className="w-full h-10 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Địa chỉ Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@domain.com"
                    className="w-full h-10 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Chủ đề
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Hỏi đáp về tính năng / Góp ý hoàn thiện..."
                  className="w-full h-10 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Nội dung <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Nhập nội dung chi tiết bạn muốn gửi..."
                  className="w-full p-3.5 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full sm:w-auto px-7 py-2.5 rounded-lg text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 active:scale-98 transition cursor-pointer disabled:opacity-60 shadow-xs"
              >
                {isSending ? 'Đang gửi...' : 'Gửi tin nhắn'}
              </button>
            </form>
          )}
        </div>

        {/* Cột phải: Thông tin liên lạc trực tiếp (5 cột) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                Thông tin liên hệ
              </h2>
              <p className="text-xs text-slate-500">
                Kênh kết nối chính thức của nền tảng devReady.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Hộp thư hỗ trợ</p>
                  <a
                    href="mailto:devready.contact@gmail.com"
                    className="font-semibold text-slate-900 hover:text-brand-600 transition"
                  >
                    devready.contact@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Khu vực hoạt động</p>
                  <p className="font-semibold text-slate-900">
                    TP. Hồ Chí Minh, Việt Nam
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
