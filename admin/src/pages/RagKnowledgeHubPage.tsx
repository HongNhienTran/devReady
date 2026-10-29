import React, { useState, useEffect, useCallback } from 'react';
import { Database, Plus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { KnowledgeTopTabs, KnowledgeTabType } from '@/components/knowledge/KnowledgeTopTabs';
import { KnowledgeStatCards } from '@/components/knowledge/KnowledgeStatCards';
import { JobDescriptionsTab } from '@/components/knowledge/JobDescriptionsTab';
import { SampleCvsTab, BenchmarkSampleCv } from '@/components/knowledge/SampleCvsTab';
import { InterviewRubricsTab } from '@/components/knowledge/InterviewRubricsTab';
import { JobDescriptionModal } from '@/components/knowledge/JobDescriptionModal';
import { SampleCvModal } from '@/components/knowledge/SampleCvModal';
import { adminSampleJdService } from '@/services/adminSampleJdService';
import { AdminSampleJd, AdminSampleJdRequest } from '@/types';

const INITIAL_CVS: BenchmarkSampleCv[] = [
  {
    id: 'cv-01',
    title: 'Senior Java Backend Engineer - Financial Transactions',
    roleTarget: 'Backend Engineer',
    experienceLevel: 'Senior (5 năm)',
    industry: 'Fintech & Banking',
    atsScore: 94,
    highlightKeywords: ['Spring Cloud', 'Kafka', 'PostgreSQL', 'Microservices', 'High-throughput', 'ACID Transactions'],
    summaryExcerpt: 'Kỹ sư phần mềm 5 năm kinh nghiệm chuyên sâu thiết kế hệ thống thanh toán và vi dịch vụ chịu tải cao (>15,000 TPS). Thành thạo Spring Boot, Kafka, tuning JVM và tối ưu DB.',
    ragChunksCount: 16,
    updatedAt: 'Hôm nay 15:45',
  },
  {
    id: 'cv-02',
    title: 'Lead Frontend Architect - Modern SPA & Design System',
    roleTarget: 'Frontend Architect / Lead',
    experienceLevel: 'Senior (6 năm)',
    industry: 'SaaS & Cloud',
    atsScore: 96,
    highlightKeywords: ['Next.js 14', 'TypeScript', 'Design Systems', 'Micro-frontends', 'Core Web Vitals', 'CI/CD'],
    summaryExcerpt: 'Trưởng nhóm kỹ thuật giao diện phụ trách kiến trúc Design System đa nền tảng cho 3 sản phẩm SaaS quy mô 500k người dùng hoạt động hàng tháng. Tối ưu First Contentful Paint giảm 45%.',
    ragChunksCount: 22,
    updatedAt: 'Hôm qua 11:20',
  },
  {
    id: 'cv-03',
    title: 'Middle DevOps Engineer - Kubernetes & Cloud Automation',
    roleTarget: 'DevOps / Cloud Engineer',
    experienceLevel: 'Middle (3 năm)',
    industry: 'E-Commerce',
    atsScore: 89,
    highlightKeywords: ['Kubernetes', 'Terraform', 'AWS', 'GitHub Actions', 'Prometheus', 'Grafana', 'Zero Downtime'],
    summaryExcerpt: '3 năm kinh nghiệm xây dựng pipeline CI/CD tự động hóa hoàn toàn và triển khai cụm EKS Kubernetes đáp ứng chiến dịch khuyến mãi lớn của sàn thương mại điện tử.',
    ragChunksCount: 14,
    updatedAt: '02/09/2026',
  },
  {
    id: 'cv-04',
    title: 'AI Application Engineer - LLM & Retrieval Augmentation',
    roleTarget: 'AI / LLM Engineer',
    experienceLevel: 'Middle (3.5 năm)',
    industry: 'AI & Big Data',
    atsScore: 92,
    highlightKeywords: ['Pipeline Integration', 'FastAPI', 'PostgreSQL', 'Model Context', 'Clean Code'],
    summaryExcerpt: 'Kỹ sư chuyên gia tích hợp các mô hình ngôn ngữ lớn và hệ thống tìm kiếm ngữ nghĩa nâng cao. Tối ưu hóa kiến trúc xử lý dữ liệu và cải thiện độ chính xác đối chiếu ứng viên.',
    ragChunksCount: 19,
    updatedAt: '29/08/2026',
  },
];

export const RagKnowledgeHubPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<KnowledgeTabType>('JDS');
  const [jds, setJds] = useState<AdminSampleJd[]>([]);
  const [isLoadingJds, setIsLoadingJds] = useState(true);
  const [jdError, setJdError] = useState<string | null>(null);
  const [isSavingJd, setIsSavingJd] = useState(false);
  const [togglingJdId, setTogglingJdId] = useState<string | null>(null);

  const [cvs, setCvs] = useState<BenchmarkSampleCv[]>(INITIAL_CVS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState('Vừa xong');

  // Modals state
  const [isJdModalOpen, setIsJdModalOpen] = useState(false);
  const [editingJd, setEditingJd] = useState<AdminSampleJd | null>(null);

  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [editingCv, setEditingCv] = useState<Partial<BenchmarkSampleCv> | null>(null);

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

  useEffect(() => {
    loadSampleJds();
  }, [loadSampleJds]);

  const handleRefreshKnowledge = () => {
    setIsRefreshing(true);
    loadSampleJds(true);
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

  // CV Actions
  const handleAddNewCv = () => {
    setEditingCv(null);
    setIsCvModalOpen(true);
  };

  const handleEditCv = (cv: BenchmarkSampleCv) => {
    setEditingCv(cv);
    setIsCvModalOpen(true);
  };

  const handleDeleteCv = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa hồ sơ mẫu benchmark này?')) {
      setCvs((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSaveCv = (saved: Partial<BenchmarkSampleCv>) => {
    if (saved.id) {
      setCvs((prev) => prev.map((c) => (c.id === saved.id ? (saved as BenchmarkSampleCv) : c)));
    } else {
      const newCv: BenchmarkSampleCv = {
        id: `cv-${Date.now()}`,
        title: saved.title || 'CV Mẫu Mới',
        roleTarget: saved.roleTarget || 'Software Engineer',
        experienceLevel: saved.experienceLevel || 'Middle (3 năm)',
        industry: saved.industry || 'Fintech & Banking',
        atsScore: saved.atsScore || 90,
        highlightKeywords: saved.highlightKeywords || [],
        summaryExcerpt: saved.summaryExcerpt || '',
        ragChunksCount: saved.ragChunksCount || 15,
        updatedAt: 'Vừa xong',
      };
      setCvs((prev) => [newCv, ...prev]);
    }
  };

  const activeJdCount = jds.filter((j) => j.isActive).length;

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            Kho JD Mẫu & Tiêu Chuẩn Tuyển Dụng
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý danh sách JD mẫu hiển thị ở trang luyện phỏng vấn của ứng viên, hồ sơ mẫu ATS và tiêu chí đánh giá.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'JDS' && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddNewJd}
              leftIcon={<Plus className="w-4 h-4" />}
              className="text-xs shadow-xs"
            >
              Thêm JD Mẫu
            </Button>
          )}

          {activeTab === 'CVS' && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddNewCv}
              leftIcon={<Plus className="w-4 h-4" />}
              className="text-xs shadow-xs"
            >
              Thêm CV Mẫu
            </Button>
          )}
        </div>
      </div>

      {/* Error Banner if API unreachable */}
      {jdError && activeTab === 'JDS' && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{jdError}</span>
          </div>
          <button
            type="button"
            onClick={() => loadSampleJds()}
            className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 font-semibold hover:bg-rose-100 transition cursor-pointer shrink-0"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 2. Knowledge KPI Stat Cards */}
      <KnowledgeStatCards
        jdCount={jds.length}
        activeJdCount={activeJdCount}
        cvCount={cvs.length}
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
        cvCount={cvs.length}
        rubricCount={4}
      />

      {/* 4. Tab Panels */}
      {activeTab === 'JDS' && (
        <JobDescriptionsTab
          jds={jds}
          isLoading={isLoadingJds}
          togglingId={togglingJdId}
          onAddNew={handleAddNewJd}
          onEdit={handleEditJd}
          onToggleActive={handleToggleJdActive}
          onDelete={handleDeleteJd}
        />
      )}

      {activeTab === 'CVS' && (
        <SampleCvsTab
          cvs={cvs}
          onAddNew={handleAddNewCv}
          onEdit={handleEditCv}
          onDelete={handleDeleteCv}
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

      <SampleCvModal
        isOpen={isCvModalOpen}
        onClose={() => setIsCvModalOpen(false)}
        cv={editingCv}
        onSave={handleSaveCv}
      />
    </div>
  );
};

export default RagKnowledgeHubPage;
