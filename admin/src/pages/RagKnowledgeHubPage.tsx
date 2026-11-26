import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { KnowledgeTopTabs, KnowledgeTabType } from '@/components/knowledge/KnowledgeTopTabs';
import { KnowledgeStatCards } from '@/components/knowledge/KnowledgeStatCards';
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

  const [questionCount, setQuestionCount] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState('Vừa xong');

  const loadSampleJds = useCallback(async (silent = false) => {
    if (!silent) setIsLoadingJds(true);
    setJdError(null);
    try {
      const res = await adminSampleJdService.getAll();
      setJds(res.data || []);
      setLastSynced(
        new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      );
    } catch (err: any) {
      console.error('Failed to load sample JDs:', err);
      setJdError(
        err?.response?.data?.message ||
        'Không thể tải danh sách JD mẫu từ máy chủ. Vui lòng kiểm tra kết nối Backend.'
      );
    } finally {
      setIsLoadingJds(false);
      setIsRefreshing(false);
    }
  }, []);

  const loadQuestionStats = useCallback(async () => {
    try {
      const res = await adminQuestionBankService.getStats();
      if (res.data?.totalQuestions !== undefined) {
        setQuestionCount(res.data.totalQuestions);
      }
    } catch (err) {
      console.warn('Failed to load question bank stats:', err);
    }
  }, []);

  useEffect(() => {
    loadSampleJds();
    loadQuestionStats();
  }, [loadSampleJds, loadQuestionStats]);

  const handleRefreshKnowledge = () => {
    setIsRefreshing(true);
    loadSampleJds(true);
    loadQuestionStats();
  };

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
      {/* Thông báo lỗi khi tải JD */}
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

      {/* 2. Knowledge KPI Stat Cards */}
      <KnowledgeStatCards
        jdCount={jds.length}
        activeJdCount={activeJdCount}
        questionCount={questionCount}
        lastSynced={lastSynced}
        onRefresh={handleRefreshKnowledge}
        isRefreshing={isRefreshing}
      />

      {/* 3. Top Tabs Switcher */}
      <KnowledgeTopTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        jdCount={jds.length}
        questionCount={questionCount}
      />

      {/* 4. Tab Panels */}
      {activeTab === 'JDS' && (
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
      )}

      {activeTab === 'QUESTIONS' && (
        <InterviewQuestionsTab
          onQuestionsChanged={loadQuestionStats}
        />
      )}
    </div>
  );
};

export default RagKnowledgeHubPage;
