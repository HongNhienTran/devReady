import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { KnowledgeTabType } from '@/components/knowledge/KnowledgeTopTabs';
import {
  JdStatCards,
  QuestionBankStatCards,
} from '@/components/knowledge/KnowledgeStatCards';
import { JobDescriptionsTab } from '@/components/knowledge/JobDescriptionsTab';
import { InterviewQuestionsTab } from '@/components/knowledge/InterviewQuestionsTab';
import { adminSampleJdService } from '@/services/adminSampleJdService';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { AdminSampleJd } from '@/types';

export const RagKnowledgeHubPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');
  const urlPosition = searchParams.get('position');

  const getInitialTab = (): KnowledgeTabType => {
    if (!urlTab) return 'JDS';
    const lower = urlTab.toLowerCase();
    if (lower === 'sample-jds' || lower === 'sample_jds' || lower === 'jds') return 'JDS';
    if (lower === 'questions') return 'QUESTIONS';
    return 'JDS';
  };

  const [activeTab, setActiveTab] = useState<KnowledgeTabType>(getInitialTab);

  useEffect(() => {
    if (urlTab) {
      const lower = urlTab.toLowerCase();
      if (lower === 'sample-jds' || lower === 'sample_jds' || lower === 'jds') {
        setActiveTab('JDS');
      } else if (lower === 'questions') {
        setActiveTab('QUESTIONS');
      }
    }
  }, [urlTab]);

  const [jds, setJds] = useState<AdminSampleJd[]>([]);
  const [isLoadingJds, setIsLoadingJds] = useState(true);
  const [jdError, setJdError] = useState<string | null>(null);
  const [togglingJdId, setTogglingJdId] = useState<string | null>(null);

  const [questionStats, setQuestionStats] = useState({
    totalQuestions: 0,
    positionsCount: 0,
    categoriesCount: 0,
    typesCount: 0,
    categories: [] as string[],
    positions: [] as string[],
    questionTypes: [] as string[],
  });

  const loadSampleJds = useCallback(async (silent = false) => {
    if (!silent) setIsLoadingJds(true);
    setJdError(null);
    try {
      const res = await adminSampleJdService.getAll();
      setJds(res.data || []);
    } catch (err: any) {
      console.error('Failed to load sample JDs:', err);
      setJdError(
        err?.response?.data?.message ||
          'Không thể tải danh sách JD mẫu từ máy chủ. Vui lòng kiểm tra kết nối Backend.'
      );
    } finally {
      setIsLoadingJds(false);
    }
  }, []);

  const loadQuestionStats = useCallback(async () => {
    try {
      const res = await adminQuestionBankService.getStats();
      if (res.data) {
        const categories = Array.isArray(res.data.categories) ? res.data.categories : [];
        const positions = Array.isArray(res.data.positions) ? res.data.positions : [];
        const questionTypes = Array.isArray(res.data.questionTypes) ? res.data.questionTypes : [];
        setQuestionStats({
          totalQuestions: res.data.totalQuestions ?? 0,
          positionsCount: positions.length,
          categoriesCount: categories.length,
          typesCount: questionTypes.length,
          categories,
          positions,
          questionTypes,
        });
      }
    } catch (err) {
      console.warn('Failed to load question bank stats:', err);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'JDS') {
      loadSampleJds();
    } else {
      loadQuestionStats();
    }
  }, [activeTab, loadSampleJds, loadQuestionStats]);

  // JD Actions (Navigate to dedicated page)
  const handleAddNewJd = () => {
    navigate('/knowledge/jds/new');
  };

  const handleEditJd = (jd: AdminSampleJd) => {
    navigate(`/knowledge/jds/${jd.id}`, { state: { jd } });
  };

  const handleToggleJdActive = async (id: string) => {
    setTogglingJdId(id);
    try {
      const res = await adminSampleJdService.toggleActive(id);
      if (res.data) {
        setJds((prev) => prev.map((item) => (item.id === id ? res.data : item)));
      }
    } catch (err: any) {
      console.error('Failed to toggle sample JD status:', err);
      alert(err?.response?.data?.message || 'Không thể cập nhật trạng thái hiển thị.');
    } finally {
      setTogglingJdId(null);
    }
  };

  const handleDeleteJd = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa JD mẫu này khỏi cơ sở dữ liệu?')) {
      return;
    }
    try {
      await adminSampleJdService.delete(id);
      setJds((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      console.error('Failed to delete sample JD:', err);
      alert(err?.response?.data?.message || 'Xóa JD mẫu thất bại. Vui lòng thử lại.');
    }
  };

  const activeJdCount = jds.filter((j) => j.isActive).length;

  return (
    <div className="space-y-5 animate-fadeIn">
      {activeTab === 'JDS' ? (
        <>
          {jdError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{jdError}</span>
              </div>
              <button
                type="button"
                onClick={() => loadSampleJds()}
                className="text-xs font-bold text-rose-700 underline hover:text-rose-900 cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          <JdStatCards totalJds={jds.length} activeJds={activeJdCount} />

          <JobDescriptionsTab
            jds={jds}
            isLoading={isLoadingJds}
            togglingId={togglingJdId}
            initialPosition={urlPosition || undefined}
            onAddNew={handleAddNewJd}
            onEdit={handleEditJd}
            onToggleActive={handleToggleJdActive}
            onDelete={handleDeleteJd}
          />
        </>
      ) : (
        <>
          <QuestionBankStatCards
            totalQuestions={questionStats.totalQuestions}
            positionsCount={questionStats.positionsCount}
            categoriesCount={questionStats.categoriesCount}
            typesCount={questionStats.typesCount}
          />

          <InterviewQuestionsTab
            onQuestionsChanged={loadQuestionStats}
            initialFilterOptions={{
              categories: questionStats.categories,
              positions: questionStats.positions,
              questionTypes: questionStats.questionTypes,
            }}
          />
        </>
      )}
    </div>
  );
};

export default RagKnowledgeHubPage;
