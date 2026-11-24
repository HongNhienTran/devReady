import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plus, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { KnowledgeTopTabs, KnowledgeTabType } from '@/components/knowledge/KnowledgeTopTabs';
import { KnowledgeStatCards } from '@/components/knowledge/KnowledgeStatCards';
import { JobDescriptionsTab } from '@/components/knowledge/JobDescriptionsTab';
import { InterviewQuestionsTab } from '@/components/knowledge/InterviewQuestionsTab';
import { InterviewRubricsTab } from '@/components/knowledge/InterviewRubricsTab';
import { JobDescriptionModal } from '@/components/knowledge/JobDescriptionModal';
import { adminSampleJdService } from '@/services/adminSampleJdService';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { AdminSampleJd, AdminSampleJdRequest } from '@/types';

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
    if (lower === 'rubrics') return 'RUBRICS';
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
      } else if (lower === 'rubrics') {
        setActiveTab('RUBRICS');
      }
    }
  }, [urlTab]);
  const [jds, setJds] = useState<AdminSampleJd[]>([]);
  const [isLoadingJds, setIsLoadingJds] = useState(true);
  const [jdError, setJdError] = useState<string | null>(null);
  const [isSavingJd, setIsSavingJd] = useState(false);
  const [togglingJdId, setTogglingJdId] = useState<string | null>(null);

  const [questionCount, setQuestionCount] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState('Vừa xong');

  // Modals state
  const [isJdModalOpen, setIsJdModalOpen] = useState(false);
  const [editingJd, setEditingJd] = useState<AdminSampleJd | null>(null);
  const [questionImportTrigger, setQuestionImportTrigger] = useState(0);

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

  // JD Actions (Connected to PostgreSQL via /admin/sample-jds)
  const handleAddNewJd = () => {
    setEditingJd(null);
    setIsJdModalOpen(true);
  };

  const handleEditJd = (jd: AdminSampleJd) => {
    setEditingJd(jd);
    setIsJdModalOpen(true);
  };

  const handleSaveJd = async (payload: AdminSampleJdRequest, existingId?: string) => {
    setIsSavingJd(true);
    setJdError(null);
    try {
      if (existingId) {
        const res = await adminSampleJdService.update(existingId, payload);
        if (res.data) {
          setJds((prev) => prev.map((item) => (item.id === existingId ? res.data : item)));
        }
      } else {
        const res = await adminSampleJdService.create(payload);
        if (res.data) {
          setJds((prev) => [res.data, ...prev]);
        }
      }
      setIsJdModalOpen(false);
      setEditingJd(null);
      setLastSynced('Vừa xong');
    } catch (err: any) {
      console.error('Failed to save sample JD:', err);
      alert(err?.response?.data?.message || 'Lưu JD mẫu thất bại. Vui lòng thử lại.');
    } finally {
      setIsSavingJd(false);
    }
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
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
              Quản lý tri thức
            </span>
            <span className="text-xs text-slate-400">RAG Knowledge Hub</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Ngân hàng câu hỏi phỏng vấn
          </h1>
        </div>

        {/* Global Action */}
        <div className="flex items-center gap-2">
          {activeTab === 'JDS' && (
            <Button
              type="button"
              onClick={handleAddNewJd}
              className="rounded-xl px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm JD Mẫu Mới</span>
            </Button>
          )}
          {activeTab === 'QUESTIONS' && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setQuestionImportTrigger((prev) => prev + 1)}
                className="rounded-xl px-4 py-2.5 bg-white border-[1.5px] border-[#1769AA] text-[#1769AA] hover:bg-[#E8F2FC] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Import Excel</span>
              </Button>

              <Button
                type="button"
                onClick={() => navigate('/knowledge/questions/new')}
                className="rounded-xl px-4 py-2.5 bg-[#1769AA] hover:bg-[#0D477A] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm câu hỏi</span>
              </Button>
            </>
          )}
        </div>
      </div>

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
        rubricCount={4}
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
        rubricCount={4}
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
          openImportTrigger={questionImportTrigger}
        />
      )}

      {activeTab === 'RUBRICS' && <InterviewRubricsTab />}

      {/* 5. Modals */}
      <JobDescriptionModal
        isOpen={isJdModalOpen}
        onClose={() => {
          if (!isSavingJd) {
            setIsJdModalOpen(false);
            setEditingJd(null);
          }
        }}
        jd={editingJd}
        isSaving={isSavingJd}
        onSave={handleSaveJd}
      />
    </div>
  );
};

export default RagKnowledgeHubPage;
