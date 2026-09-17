import React, { useState } from 'react';
import { Database, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { KnowledgeTopTabs, KnowledgeTabType } from '@/components/knowledge/KnowledgeTopTabs';
import { KnowledgeStatCards } from '@/components/knowledge/KnowledgeStatCards';
import { JobDescriptionsTab, StandardJobDescription } from '@/components/knowledge/JobDescriptionsTab';
import { SampleCvsTab, BenchmarkSampleCv } from '@/components/knowledge/SampleCvsTab';
import { InterviewRubricsTab } from '@/components/knowledge/InterviewRubricsTab';
import { JobDescriptionModal } from '@/components/knowledge/JobDescriptionModal';
import { SampleCvModal } from '@/components/knowledge/SampleCvModal';

const INITIAL_JDS: StandardJobDescription[] = [
  {
    id: 'jd-01',
    title: 'Senior Java Backend Engineer (Microservices & Cloud)',
    level: 'SENIOR',
    category: 'BACKEND',
    coreSkills: ['Java 17+', 'Spring Boot 3', 'PostgreSQL', 'Kafka', 'Docker'],
    bonusSkills: ['Kubernetes', 'Redis', 'AWS ECS', 'GraphQL'],
    responsibilities: 'Thiết kế và triển khai kiến trúc microservices xử lý hàng triệu giao dịch mỗi ngày. Tối ưu truy vấn SQL, đảm bảo tính nhất quán dữ liệu qua Kafka Event-driven.',
    ragChunksCount: 24,
    updatedAt: 'Hôm nay 14:20',
  },
  {
    id: 'jd-02',
    title: 'Frontend React / Next.js Engineer (Design System & Performance)',
    level: 'MIDDLE',
    category: 'FRONTEND',
    coreSkills: ['React 18', 'TypeScript', 'Next.js 14', 'Tailwind CSS', 'Zustand'],
    bonusSkills: ['SSR/SSG Caching', 'Web Vitals Optimization', 'Cypress'],
    responsibilities: 'Phát triển các module giao diện người dùng theo chuẩn Figma Design System, tối ưu Core Web Vitals < 1.2s và xử lý state management phân tán.',
    ragChunksCount: 18,
    updatedAt: 'Hôm qua 09:15',
  },
  {
    id: 'jd-03',
    title: 'Fullstack Engineer (NestJS / Node.js & React)',
    level: 'MIDDLE',
    category: 'FULLSTACK',
    coreSkills: ['Node.js', 'NestJS', 'React', 'TypeScript', 'MongoDB'],
    bonusSkills: ['Redis Caching', 'WebSockets', 'Jest Unit Test'],
    responsibilities: 'Xây dựng trọn vẹn các tính năng end-to-end từ RESTful API đến trải nghiệm người dùng, đảm bảo kiểm thử tự động đạt độ phủ > 80%.',
    ragChunksCount: 16,
    updatedAt: '03/09/2026',
  },
  {
    id: 'jd-04',
    title: 'DevOps & Cloud Infrastructure Specialist',
    level: 'SENIOR',
    category: 'DEVOPS',
    coreSkills: ['Kubernetes', 'Terraform', 'CI/CD GitHub Actions', 'AWS (EKS, RDS)', 'Prometheus'],
    bonusSkills: ['Helm', 'ArgoCD GitOps', 'Service Mesh Istio'],
    responsibilities: 'Quản trị hạ tầng đám mây containerized, thiết lập quy trình CI/CD tự động hóa kiểm thử và rollout không gián đoạn (Zero-downtime).',
    ragChunksCount: 28,
    updatedAt: '01/09/2026',
  },
  {
    id: 'jd-05',
    title: 'AI / Data Engineer (LLM Integration & Pipeline)',
    level: 'MIDDLE',
    category: 'DATA',
    coreSkills: ['Python 3.11', 'FastAPI', 'LangChain / LlamaIndex', 'PostgreSQL', 'Docker'],
    bonusSkills: ['HuggingFace', 'Docker', 'Apache Spark'],
    responsibilities: 'Xây dựng pipeline dữ liệu và tích hợp mô hình ngôn ngữ lớn cho hệ thống phỏng vấn, tối ưu độ trễ và trích xuất ngữ cảnh chính xác.',
    ragChunksCount: 32,
    updatedAt: '28/08/2026',
  },
  {
    id: 'jd-06',
    title: 'Junior Backend Developer (Golang / Microservices)',
    level: 'JUNIOR',
    category: 'BACKEND',
    coreSkills: ['Golang', 'Gin / Fiber', 'gRPC', 'PostgreSQL', 'Docker'],
    bonusSkills: ['Redis', 'RabbitMQ', 'Clean Architecture'],
    responsibilities: 'Tham gia phát triển các microservices hiệu năng cao sử dụng Go và gRPC, viết unit tests và tích hợp hệ thống backend.',
    ragChunksCount: 14,
    updatedAt: '25/08/2026',
  },
];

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
  const [jds, setJds] = useState<StandardJobDescription[]>(INITIAL_JDS);
  const [cvs, setCvs] = useState<BenchmarkSampleCv[]>(INITIAL_CVS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState('Hôm nay, 16:50');

  // Modals state
  const [isJdModalOpen, setIsJdModalOpen] = useState(false);
  const [editingJd, setEditingJd] = useState<Partial<StandardJobDescription> | null>(null);

  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [editingCv, setEditingCv] = useState<Partial<BenchmarkSampleCv> | null>(null);

  const handleRefreshKnowledge = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastSynced('Vừa xong');
    }, 600);
  };

  // JD Actions
  const handleAddNewJd = () => {
    setEditingJd(null);
    setIsJdModalOpen(true);
  };

  const handleEditJd = (jd: StandardJobDescription) => {
    setEditingJd(jd);
    setIsJdModalOpen(true);
  };

  const handleDeleteJd = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bản mô tả công việc này?')) {
      setJds((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSaveJd = (saved: Partial<StandardJobDescription>) => {
    if (saved.id) {
      setJds((prev) => prev.map((j) => (j.id === saved.id ? (saved as StandardJobDescription) : j)));
    } else {
      const newJd: StandardJobDescription = {
        id: `jd-${Date.now()}`,
        title: saved.title || 'Vị trí mới',
        level: saved.level || 'MIDDLE',
        category: saved.category || 'BACKEND',
        coreSkills: saved.coreSkills || [],
        bonusSkills: saved.bonusSkills || [],
        responsibilities: saved.responsibilities || '',
        ragChunksCount: saved.ragChunksCount || 12,
        updatedAt: 'Vừa xong',
      };
      setJds((prev) => [newJd, ...prev]);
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

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            Kho Tri Thức & Tiêu Chuẩn Tuyển Dụng
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý cơ sở dữ liệu mô tả công việc (JD), hồ sơ mẫu đạt chuẩn ATS và bộ tiêu chí đánh giá phỏng vấn.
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
              Thêm JD Mới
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

      {/* 2. Knowledge KPI Stat Cards (Replaces old dark banner) */}
      <KnowledgeStatCards
        jdCount={jds.length}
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
          onAddNew={handleAddNewJd}
          onEdit={handleEditJd}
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
        onClose={() => setIsJdModalOpen(false)}
        jd={editingJd}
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
