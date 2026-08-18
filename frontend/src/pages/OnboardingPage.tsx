import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Code2, 
  Database, 
  Cloud, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles,
  Bot
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Career, Position } from '@/types';
import { candidateService } from '@/services/candidateService';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedCareer, setSelectedCareer] = useState<Career>('SOFTWARE_ENGINEERING');
  const [selectedPosition, setSelectedPosition] = useState<Position>('FULLSTACK_DEVELOPER');
  const [isLoading, setIsLoading] = useState(false);

  const careers: { id: Career; title: string; desc: string; icon: any }[] = [
    {
      id: 'SOFTWARE_ENGINEERING',
      title: 'Kỹ Thuật Phần Mềm',
      desc: 'Phát triển ứng dụng Web, Mobile, hệ thống Backend và Frontend hiệu năng cao.',
      icon: Code2,
    },
    {
      id: 'DATA_AI',
      title: 'Dữ Liệu & Trí Tuệ Nhân Tạo',
      desc: 'Machine Learning, Data Engineering, LLM và phân tích dữ liệu lớn.',
      icon: Database,
    },
    {
      id: 'CLOUD_DEVOPS',
      title: 'Điện Toán Đám Mây & DevOps',
      desc: 'CI/CD, Kubernetes, Docker, AWS, GCP và kiến trúc hạ tầng chịu tải cao.',
      icon: Cloud,
    },
    {
      id: 'CYBER_SECURITY',
      title: 'An Toàn Thông Tin & Bảo Mật',
      desc: 'Kiểm thử thâm nhập, bảo mật ứng dụng và bảo vệ hệ thống thông tin.',
      icon: ShieldAlert,
    },
  ];

  const positions: { id: Position; title: string; career: Career }[] = [
    { id: 'BACKEND_DEVELOPER', title: 'Backend Developer (Java/Spring, Node, Go)', career: 'SOFTWARE_ENGINEERING' },
    { id: 'FRONTEND_DEVELOPER', title: 'Frontend Developer (React, Vue, TypeScript)', career: 'SOFTWARE_ENGINEERING' },
    { id: 'FULLSTACK_DEVELOPER', title: 'Fullstack Developer (Java + React)', career: 'SOFTWARE_ENGINEERING' },
    { id: 'MOBILE_DEVELOPER', title: 'Mobile Developer (Flutter, React Native)', career: 'SOFTWARE_ENGINEERING' },
    { id: 'DATA_ENGINEER', title: 'Data Engineer (SQL, Python, Spark, ETL)', career: 'DATA_AI' },
    { id: 'AI_ENGINEER', title: 'AI / LLM Engineer (PyTorch, LangChain, Ollama)', career: 'DATA_AI' },
    { id: 'DEVOPS_ENGINEER', title: 'DevOps / Cloud Engineer (Docker, K8s, CI/CD)', career: 'CLOUD_DEVOPS' },
    { id: 'QA_AUTOMATION', title: 'QA / Automation Tester (Selenium, JUnit)', career: 'SOFTWARE_ENGINEERING' },
  ];

  const filteredPositions = positions.filter((p) => p.career === selectedCareer);

  const handleFinish = async () => {
    setIsLoading(true);
    try {
      await candidateService.setCareerGoals({
        careerGoal: selectedCareer,
        positionGoal: selectedPosition,
      });
      navigate('/dashboard');
    } catch (err) {
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
          Bước {step}/2: Thiết lập mục tiêu luyện tập
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {step === 1 ? 'Chọn Lĩnh Vực Chuyên Môn Của Bạn' : 'Vị Trí Tuyển Dụng Bạn Đang Hướng Đến'}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto">
          AI Devie sẽ dựa vào lựa chọn này để cá nhân hóa toàn bộ câu hỏi phỏng vấn, đề thi trắc nghiệm và bộ từ vựng Flashcard.
        </p>
      </div>

      {/* Step 1: Chọn Career */}
      {step === 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {careers.map((c) => {
            const Icon = c.icon;
            const isSelected = selectedCareer === c.id;
            return (
              <Card
                key={c.id}
                onClick={() => setSelectedCareer(c.id)}
                className={`p-6 cursor-pointer border transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-950/30 shadow-md ring-2 ring-brand-600/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900 dark:text-white text-base">{c.title}</h3>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-brand-600 dark:text-brand-400" />}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{c.desc}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Step 2: Chọn Position */}
      {step === 2 && (
        <div className="space-y-3">
          {filteredPositions.map((p) => {
            const isSelected = selectedPosition === p.id;
            return (
              <Card
                key={p.id}
                onClick={() => setSelectedPosition(p.id)}
                className={`p-4 cursor-pointer border transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-950/30 shadow-md ring-2 ring-brand-600/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Bot className={`w-5 h-5 ${isSelected ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">{p.title}</span>
                </div>
                {isSelected && <CheckCircle2 className="w-5 h-5 text-brand-600 dark:text-brand-400" />}
              </Card>
            );
          })}
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
        {step === 2 ? (
          <Button variant="outline" size="md" onClick={() => setStep(1)}>
            Quay lại
          </Button>
        ) : (
          <div />
        )}

        {step === 1 ? (
          <Button
            size="lg"
            onClick={() => setStep(2)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Tiếp tục
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={handleFinish}
            isLoading={isLoading}
            rightIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            Hoàn tất & Bắt đầu luyện tập
          </Button>
        )}
      </div>
    </div>
  );
};
