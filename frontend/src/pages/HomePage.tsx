import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, 
  Sparkles, 
  FileCheck2, 
  Video, 
  Layers, 
  Target, 
  ArrowRight, 
  Shield, 
  Cpu, 
  Zap 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Bot,
      title: 'Phỏng Vấn Giả Lập AI Devie',
      description: 'Trợ lý ảo AI thông minh đặt câu hỏi đào sâu theo ngữ cảnh, hỗ trợ cả Chat Text và Video/Voice Call trực tiếp với Speech-to-Text & Text-to-Speech realtime.',
      badge: 'Cốt lõi AI',
      color: 'from-devie-indigo to-devie-purple',
    },
    {
      icon: FileCheck2,
      title: 'Phân Tích & Chấm Điểm CV Chuẩn ATS',
      description: 'Bóc tách thông tin tự động, phát hiện lỗ hổng kỹ năng, so khớp độ tương thích với vị trí mục tiêu và gợi ý tối ưu vượt qua các bộ lọc tự động.',
      badge: 'Chuẩn ATS',
      color: 'from-brand-500 to-devie-cyan',
    },
    {
      icon: Layers,
      title: 'Rèn Luyện Flashcard & Quiz 3D',
      description: 'Hệ thống thẻ ghi nhớ thông minh theo thuật toán lặp lại ngắt quãng, bài thi trắc nghiệm bấm giờ kèm giải thích cặn kẽ và thử thách hàng ngày.',
      badge: 'Rèn luyện',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: Target,
      title: 'Lộ Trình Cá Nhân Hóa & Báo Cáo',
      description: 'Đánh giá chi tiết điểm kiến thức, phong thái giao tiếp, chuỗi ngày học tập (Streak) và gợi ý câu trả lời mẫu tối ưu từ các chuyên gia tuyển dụng.',
      badge: 'Cá nhân hóa',
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="space-y-24 py-8">
      {/* Hero Section */}
      <section className="text-center relative max-w-4xl mx-auto space-y-8 pt-8 pb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-brand-500/30 text-xs font-semibold text-brand-400 animate-pulse-glow">
          <Sparkles className="w-4 h-4 text-devie-purple" />
          <span>Phiên bản devReady 1.0 - Trợ lý AI Phỏng vấn CNTT thế hệ mới</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight font-sans">
          Chinh Phục Mọi Vòng Phỏng Vấn IT Cùng <span className="gradient-text">AI Devie</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Nền tảng toàn diện từ khâu tối ưu CV chuẩn ATS, luyện phỏng vấn giả lập bằng giọng nói thời gian thực, đến củng cố kiến thức qua Flashcard & Quiz chuyên sâu.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Button
            size="lg"
            onClick={() => navigate('/register')}
            rightIcon={<ArrowRight className="w-5 h-5" />}
            className="shadow-2xl shadow-brand-500/40"
          >
            Bắt đầu luyện tập miễn phí
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/interview')}
            leftIcon={<Video className="w-5 h-5 text-devie-purple" />}
          >
            Thử phòng phỏng vấn AI
          </Button>
        </div>

        {/* Tech Stack Badges */}
        <div className="pt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><Cpu className="w-4 h-4 text-brand-400" /> Spring Boot 3.3 + Java 21</span>
          <span className="flex items-center gap-1.5"><Bot className="w-4 h-4 text-devie-purple" /> Spring AI & Ollama LLM</span>
          <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-400" /> WebRTC & Realtime Voice</span>
          <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-400" /> Spring Modulith Architecture</span>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Bộ Giải Pháp Toàn Diện Cho Ứng Viên IT
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm">
            Được thiết kế dựa trên quy trình tuyển dụng thực tế tại các công ty công nghệ hàng đầu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <Card key={index} hoverEffect className="relative flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-lg`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="primary">{feat.badge}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {feat.description}
                  </p>
                </div>
                <div className="pt-6">
                  <span className="text-xs font-semibold text-brand-400 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Khám phá tính năng <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="relative overflow-hidden rounded-3xl p-8 sm:p-12 glass-panel border border-brand-500/40 text-center space-y-6">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-600/20 via-devie-indigo/20 to-devie-purple/20 pointer-events-none" />
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
          Sẵn Sàng Nâng Tầm Sự Nghiệp IT Của Bạn?
        </h2>
        <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
          Tạo tài khoản ngay hôm nay để trải nghiệm trợ lý phỏng vấn ảo cá nhân hóa đầu tiên dành cho lập trình viên.
        </p>
        <Button size="lg" onClick={() => navigate('/register')}>
          Khởi tạo hồ sơ & Luyện tập ngay
        </Button>
      </section>
    </div>
  );
};
