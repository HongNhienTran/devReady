import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Sparkles, Heart, Github } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#070b14] pt-12 pb-8 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Column 1: Brand, Team & Mission (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            {/* Logo */}
            <Link to="/" className="inline-flex items-center gap-2 group">
              <div className="flex items-center text-slate-900 dark:text-white font-extrabold text-2xl tracking-tighter">
                <span>dev</span>
                <span className="text-[#1D4ED8] dark:text-[#3B82F6]">Ready</span>
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#FFC107] to-[#F59E0B] ml-0.5 mb-2.5 shadow-sm shadow-amber-500/50 inline-block" />
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                AI Platform
              </span>
            </Link>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Nền tảng luyện phỏng vấn giả lập 1:1 và phát triển năng lực ứng viên IT toàn diện cùng trợ lý ảo AI Devie.
            </p>

            <div className="pt-1 text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p>🎓 <strong>Đề tài:</strong> Khóa luận tốt nghiệp ngành Công nghệ Thông tin</p>
              <p>👥 <strong>Tác giả:</strong> <span className="font-semibold text-brand-600 dark:text-brand-400">devReady Team</span></p>
            </div>

            {/* Social & Contact Icons */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://github.com/HongNhienTran/devReady"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:border-brand-500 transition-colors shadow-2xs"
                title="GitHub Repository"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="mailto:devready.contact@gmail.com"
                className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:border-brand-500 transition-colors shadow-2xs"
                title="Email Liên Hệ"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Core Features (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Tính Năng Cốt Lõi
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/interview" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                  <span>Phỏng vấn AI Devie (Video/Chat)</span>
                </Link>
              </li>
              <li>
                <Link to="/resume" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Đánh giá CV & Chấm điểm ATS
                </Link>
              </li>
              <li>
                <Link to="/flashcards" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Bộ thẻ Flashcard thuật ngữ
                </Link>
              </li>
              <li>
                <Link to="/quizzes" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Luyện thi trắc nghiệm Quizzes
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Lộ trình nghề nghiệp cá nhân
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Tech Tracks (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Chuyên Ngành IT
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <li>Frontend Developer</li>
              <li>Backend Developer</li>
              <li>Mobile Developer</li>
              <li>DevOps / Cloud</li>
              <li>AI / Data Engineer</li>
              <li>QA / QC Automation</li>
            </ul>
          </div>

          {/* Column 4: Contact & Location (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Liên Hệ & Hỗ Trợ
            </h4>
            
            <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <a
                  href="mailto:devready.contact@gmail.com"
                  className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors font-medium break-all"
                >
                  devready.contact@gmail.com
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <span>TP. Hồ Chí Minh, Việt Nam</span>
              </div>
            </div>

            {/* System Status Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Hệ thống hoạt động ổn định</span>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Terms */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>&copy; {new Date().getFullYear()} devReady Platform. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-1 text-slate-500">
            <span>Được phát triển với</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 mx-0.5" />
            <span>bởi <strong>devReady Team</strong></span>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-brand-600 dark:hover:text-white transition-colors">
              Giới thiệu & Liên hệ
            </Link>
            <Link to="/contact" className="hover:text-brand-600 dark:hover:text-white transition-colors">
              Điều khoản
            </Link>
            <Link to="/contact" className="hover:text-brand-600 dark:hover:text-white transition-colors">
              Bảo mật
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
