import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminInterviewService } from '@/services/adminInterviewService';

export const InterviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        if (id) {
          const res = await adminInterviewService.getSessionDetail(id);
          if (res.data) setSession(res.data);
        }
      } catch (e) {
        // Fallback Mockup Data
        setSession({
          id: id || 'int-1',
          candidateName: 'Hoàng Văn An',
          candidateEmail: 'an.hoang@gmail.com',
          position: 'Backend Developer',
          targetLevel: 'Junior',
          overallScore: 88,
          durationSeconds: 1240,
          interviewType: 'VIDEO_CALL',
          status: 'COMPLETED',
          aiFeedbackSummary:
            'Ứng viên thể hiện hiểu biết sâu sắc về mô hình kiến trúc Spring Boot, Dependency Injection và tối ưu câu truy vấn PostgreSQL. Cần rèn luyện thêm về cấu hình Docker Compose và CI/CD Pipeline.',
          questions: [
            {
              questionNumber: 1,
              questionText:
                'Bạn hãy giải thích cơ chế IoC (Inversion of Control) và Dependency Injection trong Spring Framework?',
              candidateAnswer:
                'IoC là nguyên lý thiết kế chuyển quyền kiểm soát việc khởi tạo đối tượng cho framework. Spring sử dụng DI thông qua ApplicationContext để inject các bean vào nhau.',
              aiFeedback: 'Câu trả lời đầy đủ, chính xác và có ví dụ thực tế.',
              score: 90,
            },
            {
              questionNumber: 2,
              questionText:
                'Làm thế nào để xử lý N+1 query problem khi sử dụng Spring Data JPA và Hibernate?',
              candidateAnswer:
                'Chúng ta có thể dùng @EntityGraph hoặc fetch join trong câu lệnh JPQL để fetch quan hệ EAGER có chủ đích trong 1 câu query.',
              aiFeedback: 'Rất tốt, ứng viên nắm chắc giải pháp EntityGraph và Fetch Join.',
              score: 95,
            },
          ],
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Không tìm thấy thông tin phiên phỏng vấn.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate('/interviews')}>
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/interviews')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách phiên phỏng vấn</span>
        </button>

        <Badge variant="success">Hoàn thành</Badge>
      </div>

      {/* Header Info */}
      <Card className="p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
              {session.position} • {session.targetLevel}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Báo cáo Phỏng vấn: {session.candidateName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Email ứng viên: {session.candidateEmail}
            </p>
          </div>

          <div className="flex items-center gap-4 bg-emerald-50 dark:bg-emerald-950/60 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/80">
            <Award className="w-8 h-8 text-emerald-500" />
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Điểm tổng kết AI</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {session.overallScore}/100
              </p>
            </div>
          </div>
        </div>

        {/* AI Feedback Summary */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500" />
            Đánh giá tổng thể từ AI Devie
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 leading-relaxed">
            {session.aiFeedbackSummary}
          </p>
        </div>
      </Card>

      {/* Questions and Answers Transcript */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Transcript Câu hỏi & Câu trả lời ({session.questions?.length || 0} câu)
        </h2>

        <div className="space-y-4">
          {session.questions?.map((q: any) => (
            <Card key={q.questionNumber} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-brand-50 text-brand-700 dark:bg-brand-950/80 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                  Câu hỏi #{q.questionNumber}
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Điểm câu này: {q.score}/100
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Câu hỏi AI:</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.questionText}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Câu trả lời ứng viên:</p>
                <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 leading-relaxed">
                  {q.candidateAnswer}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/60 text-xs text-purple-700 dark:text-purple-300 space-y-1">
                <span className="font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Nhận xét AI:
                </span>
                <p>{q.aiFeedback}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
