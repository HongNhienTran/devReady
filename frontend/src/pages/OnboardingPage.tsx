import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Server, 
  Layout, 
  Layers, 
  Smartphone, 
  Sparkles, 
  Database, 
  Cloud, 
  CheckCircle2, 
  Check, 
  ArrowLeft,
  Target,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Position } from '@/types';
import { candidateService } from '@/services/candidateService';

interface PositionOption {
  id: Position;
  title: string;
  category: string;
  desc: string;
  tags: string[];
  icon: React.ElementType;
}

const POSITION_LIST: PositionOption[] = [
  {
    id: 'BACKEND_DEVELOPER',
    title: 'Backend Developer',
    category: 'Hệ thống & Dữ liệu',
    desc: 'Phát triển dịch vụ API hiệu năng cao, cơ sở dữ liệu PostgreSQL/Redis và kiến trúc Microservices / Modulith.',
    tags: ['Java / Spring Boot', 'PostgreSQL', 'Microservices', 'RESTful API'],
    icon: Server,
  },
  {
    id: 'FRONTEND_DEVELOPER',
    title: 'Frontend Developer',
    category: 'Giao diện & Trải nghiệm',
    desc: 'Xây dựng giao diện Web hiện đại, tối ưu trải nghiệm người dùng, hiệu năng render và responsive đa nền tảng.',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
    icon: Layout,
  },
  {
    id: 'FULLSTACK_DEVELOPER',
    title: 'Fullstack Developer',
    category: 'Toàn diện FE & BE',
    desc: 'Làm chủ toàn diện từ giao diện người dùng đến hệ thống Backend, cơ sở dữ liệu và triển khai dịch vụ End-to-End.',
    tags: ['Java + React', 'Node.js', 'API & UI', 'Full Lifecycle'],
    icon: Layers,
  },
  {
    id: 'MOBILE_DEVELOPER',
    title: 'Mobile Developer',
    category: 'Ứng dụng Di động',
    desc: 'Phát triển ứng dụng di động đa nền tảng tối ưu mượt mà cho hệ sinh thái iOS và Android.',
    tags: ['React Native', 'Flutter', 'iOS & Android', 'Mobile SDK'],
    icon: Smartphone,
  },
  {
    id: 'AI_ENGINEER',
    title: 'AI / LLM Engineer',
    category: 'Trí tuệ Nhân tạo',
    desc: 'Tích hợp các mô hình ngôn ngữ lớn LLM, hệ thống RAG, Prompt Engineering và ứng dụng AI thông minh.',
    tags: ['Spring AI', 'Ollama / LLM', 'RAG Engine', 'PyTorch / Python'],
    icon: Sparkles,
  },
  {
    id: 'DATA_ENGINEER',
    title: 'Data Engineer',
    category: 'Dữ liệu Lớn',
    desc: 'Thiết kế kiến trúc luồng dữ liệu lớn, xử lý pipeline ETL và quản trị Data Warehouse cho doanh nghiệp.',
    tags: ['Python / SQL', 'ETL Pipeline', 'Data Warehouse', 'Big Data'],
    icon: Database,
  },
  {
    id: 'DEVOPS_ENGINEER',
    title: 'DevOps / Cloud Engineer',
    category: 'Hạ tầng & Đám mây',
    desc: 'Tự động hóa chu trình CI/CD, đóng gói container Docker, điều phối Kubernetes và hạ tầng đám mây.',
    tags: ['Docker', 'Kubernetes', 'CI/CD Pipeline', 'AWS / Linux'],
    icon: Cloud,
  },
  {
    id: 'QA_AUTOMATION',
    title: 'QA / Automation Tester',
    category: 'Kiểm thử Tự động',
    desc: 'Đảm bảo chất lượng phần mềm thông qua kiểm thử tự động, tích hợp liên tục và tối ưu độ tin cậy hệ thống.',
    tags: ['Selenium', 'JUnit / TestNG', 'API Testing', 'Automation CI'],
    icon: CheckCircle2,
  },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnPath = (location.state as any)?.from || '/dashboard';

  const [selectedPosition, setSelectedPosition] = useState<Position>('BACKEND_DEVELOPER');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingInitial, setIsFetchingInitial] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Nạp vị trí mục tiêu hiện tại của ứng viên nếu đã từng thiết lập
  useEffect(() => {
    candidateService.getProfile()
      .then((res) => {
        if (res.success && res.data?.positionGoal) {
          setSelectedPosition(res.data.positionGoal);
        }
      })
      .catch((err) => {
        console.warn('>>> Không thể nạp hồ sơ ứng viên:', err);
      })
      .finally(() => {
        setIsFetchingInitial(false);
      });
  }, []);

  const handleFinish = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await candidateService.setCareerGoals({
        positionGoal: selectedPosition,
      });

      if (res.success) {
        setSuccessToast('Đã thiết lập mục tiêu nghề nghiệp thành công!');
        setTimeout(() => {
          navigate(returnPath, { state: { updatedGoal: selectedPosition } });
        }, 500);
      } else {
        setErrorMessage(res.message || 'Không thể lưu mục tiêu nghề nghiệp. Vui lòng thử lại.');
      }
    } catch (err: any) {
      console.error('>>> Lỗi khi lưu mục tiêu:', err);
      setErrorMessage(
        err?.message || err?.response?.data?.message || 'Có lỗi xảy ra khi lưu mục tiêu nghề nghiệp. Vui lòng thử lại.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold shadow-2xs">
          <Target className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          Thiết lập mục tiêu luyện tập
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Chọn Vị Trí Mục Tiêu Của Bạn
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          AI Devie sẽ dựa vào vị trí này để cá nhân hóa toàn bộ câu hỏi phỏng vấn thực chiến, đề thi trắc nghiệm và lộ trình đối soát CV của bạn.
        </p>
      </div>

      {/* Grid 8 vị trí chuyên môn */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {POSITION_LIST.map((pos) => {
          const Icon = pos.icon;
          const isSelected = selectedPosition === pos.id;

          return (
            <Card
              key={pos.id}
              onClick={() => setSelectedPosition(pos.id)}
              className={`p-5 sm:p-6 cursor-pointer border transition-all duration-200 rounded-2xl relative overflow-hidden group select-none ${
                isSelected
                  ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-950/40 shadow-md ring-2 ring-brand-500/30 dark:ring-brand-400/30'
                  : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-brand-300 dark:hover:border-slate-700 hover:shadow-xs'
              }`}
            >
              {/* Active corner pill */}
              {isSelected && (
                <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
                  <div className="absolute transform rotate-45 bg-brand-600 text-white text-[9px] font-bold py-0.5 right-[-28px] top-[14px] w-[90px] text-center shadow-xs">
                    CHỌN
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-600 dark:group-hover:bg-slate-800/80 dark:group-hover:text-brand-400'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <div className="space-y-2 flex-1 min-w-0 pr-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">
                        {pos.category}
                      </span>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {pos.title}
                      </h3>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? 'bg-brand-600 text-white scale-105'
                          : 'border-2 border-slate-300 dark:border-slate-700 bg-transparent'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {pos.desc}
                  </p>

                  {/* Tech Stack Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {pos.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-md transition-colors ${
                          isSelected
                            ? 'bg-brand-100 dark:bg-brand-900/60 text-brand-800 dark:text-brand-200'
                            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Toast Alert */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-xl bg-emerald-600 text-white shadow-xl animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
          <span className="text-sm font-semibold">{successToast}</span>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-medium animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <Button
          variant="outline"
          size="md"
          onClick={() => navigate(returnPath)}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          className="w-full sm:w-auto"
        >
          {returnPath === '/' ? 'Quay lại Trang chủ' : 'Quay lại Bảng điều khiển'}
        </Button>

        <Button
          size="lg"
          onClick={handleFinish}
          isLoading={isLoading || isFetchingInitial}
          rightIcon={<CheckCircle2 className="w-4 h-4" />}
          className="w-full sm:w-auto shadow-md shadow-brand-500/20"
        >
          Xác nhận mục tiêu & Bắt đầu
        </Button>
      </div>
    </div>
  );
};
