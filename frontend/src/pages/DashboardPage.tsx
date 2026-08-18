import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, 
  FileText, 
  Flame, 
  Layers, 
  HelpCircle, 
  ArrowUpRight, 
  Clock, 
  Sparkles,
  Trophy
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const stats = [
    { title: 'Chuỗi Ngày Học (Streak)', value: '5 ngày', icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { title: 'Phiên Phỏng Vấn AI', value: '3 phiên', icon: Bot, color: 'text-devie-purple', bg: 'bg-devie-purple/10' },
    { title: 'Thẻ Flashcard Đã Thuộc', value: '42 thẻ', icon: Layers, color: 'text-brand-400', bg: 'bg-brand-500/10' },
    { title: 'Bài Quiz Hoàn Thành', value: '8 bài', icon: HelpCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 glass-panel border border-brand-500/30">
        <div className="absolute right-0 top-0 w-96 h-96 bg-gradient-to-l from-devie-indigo/20 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Mục tiêu hiện tại: Fullstack Developer (Java / React)
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
            Chào mừng trở lại, <span className="gradient-text">Nguyễn Văn A</span>! 👋
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Hôm nay bạn đã sẵn sàng luyện tập cùng AI Devie chưa? Điểm đánh giá phỏng vấn gần nhất của bạn đạt <strong className="text-emerald-400 font-bold">85/100</strong>.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button size="md" onClick={() => navigate('/interview')} leftIcon={<Bot className="w-4 h-4" />}>
              Bắt đầu phỏng vấn ngay
            </Button>
            <Button variant="outline" size="md" onClick={() => navigate('/resume')} leftIcon={<FileText className="w-4 h-4" />}>
              Cập nhật CV của bạn
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-5 border border-slate-800 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 font-medium">{stat.title}</p>
                <p className="text-2xl font-extrabold text-white">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <Icon className="w-6 h-6" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Access Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Activity & Daily Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-400" />
                Hoạt Động Gần Đây
              </h3>
              <Badge variant="primary">3 hoạt động mới</Badge>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-devie-purple/20 text-devie-purple flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Phỏng vấn Kỹ thuật Java Core</h4>
                    <p className="text-xs text-slate-400">Hoàn thành lúc 15:30 - Điểm: 88/100</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" rightIcon={<ArrowUpRight className="w-4 h-4" />}>
                  Xem báo cáo
                </Button>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Quiz Spring Boot & Microservices</h4>
                    <p className="text-xs text-slate-400">10/10 câu đúng - Hoàn thành hôm qua</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" rightIcon={<ArrowUpRight className="w-4 h-4" />}>
                  Xem lại
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Col: Daily Challenge */}
        <div className="space-y-6">
          <Card className="p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                Thử Thách Hôm Nay
              </h3>
              <Badge variant="warning">Chưa làm</Badge>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Hệ thống đã tổng hợp <strong className="text-white">5 thuật ngữ Flashcard</strong> bạn từng đánh dấu khó để ôn luyện hôm nay.
            </p>

            <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 space-y-2">
              <div className="text-xs font-semibold text-amber-300">Chủ đề: PostgreSQL Indexing & Optimization</div>
              <div className="text-[11px] text-slate-400">Thời gian ước tính: 5 phút</div>
            </div>

            <Button size="md" className="w-full" onClick={() => navigate('/challenges')}>
              Bắt đầu thử thách ngay
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
