import React, { useState, useRef, useEffect } from 'react';
import { FileText, ChevronDown, Check } from 'lucide-react';
import { Position, CandidateLevel } from '@/types';

interface Step1BasicInfoProps {
  position: Position | '';
  onPositionChange: (pos: Position) => void;
  level: CandidateLevel | '';
  onLevelChange: (lvl: CandidateLevel) => void;
  jobDescription: string;
  onJobDescriptionChange: (jd: string) => void;
}

const POSITION_OPTIONS: { value: Position; label: string }[] = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps / Cloud Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI / Machine Learning Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA / Automation Tester' },
];

const LEVEL_OPTIONS: { value: CandidateLevel; label: string }[] = [
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
];

interface SampleJdTemplate {
  position: Position;
  title: string;
  techSummary: string;
  buildContent: (level: CandidateLevel | '') => string;
}

const SAMPLE_JD_TEMPLATES: SampleJdTemplate[] = [
  {
    position: 'FRONTEND_DEVELOPER',
    title: 'Frontend Developer (React / TypeScript)',
    techSummary: 'HTML/CSS, JavaScript/TypeScript, ReactJS, RESTful API, Git',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} Frontend Developer (ReactJS, TypeScript, HTML5/CSS3, TailwindCSS, RESTful API).\n- Phát triển giao diện web responsive, tối ưu trải nghiệm người dùng và hiệu năng hiển thị.\n- Nắm vững JavaScript (ES6+), React Hooks, quản lý state, bất đồng bộ (Promise/Async-Await) và tích hợp REST API.\n- Biết sử dụng Git cơ bản, có tư duy clean code và chủ động học hỏi công nghệ mới.`;
    },
  },
  {
    position: 'BACKEND_DEVELOPER',
    title: 'Backend Developer (Java Spring Boot / SQL)',
    techSummary: 'Java/OOP, Spring Boot, REST API, PostgreSQL/MySQL, Redis',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} Backend Developer (Java, Spring Boot, RESTful API, SQL/PostgreSQL, JPA/Hibernate).\n- Tham gia xây dựng và bảo trì hệ thống API phía server, thiết kế cơ sở dữ liệu quan hệ và tối ưu truy vấn SQL.\n- Nắm chắc lập trình hướng đối tượng (OOP), cấu trúc dữ liệu, xác thực JWT/Spring Security cơ bản và xử lý ngoại lệ.\n- Hiểu biết về Git, Docker hoặc Redis caching cơ bản là điểm cộng.`;
    },
  },
  {
    position: 'FULLSTACK_DEVELOPER',
    title: 'Fullstack Developer (React & Node.js / Spring)',
    techSummary: 'ReactJS, TypeScript, Node.js/Spring Boot, SQL, REST API',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} Fullstack Developer (ReactJS, TypeScript, Node.js/Spring Boot, PostgreSQL, RESTful API).\n- Phát triển tính năng trọn vẹn từ giao diện người dùng (Frontend) đến xử lý nghiệp vụ và cơ sở dữ liệu (Backend).\n- Nắm vững thiết kế REST API, xác thực phân quyền, quản lý state phía client và truy vấn SQL.\n- Có kinh nghiệm làm đồ án/dự án thực tế, sử dụng thành thạo Git và kỹ năng debug tốt.`;
    },
  },
  {
    position: 'MOBILE_DEVELOPER',
    title: 'Mobile Developer (Flutter / React Native)',
    techSummary: 'Flutter/React Native, Dart/TypeScript, REST API, State Management',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} Mobile Developer (Flutter/React Native, RESTful API, State Management, Mobile UI/UX).\n- Phát triển ứng dụng di động đa nền tảng trên iOS và Android, đảm bảo giao diện mượt mà trên nhiều kích thước màn hình.\n- Nắm vững vòng đời ứng dụng (Lifecycle), quản lý trạng thái, xử lý bất đồng bộ, lưu trữ cục bộ và kết nối API.\n- Có tư duy tối ưu hiệu năng render và xử lý lỗi mạng trên thiết bị di động.`;
    },
  },
  {
    position: 'DEVOPS_ENGINEER',
    title: 'DevOps / Cloud Engineer (Docker / CI-CD / Linux)',
    techSummary: 'Linux, Docker, GitLab CI/GitHub Actions, Nginx, Cloud cơ bản',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} DevOps / Cloud Engineer (Linux, Docker, CI/CD, GitHub Actions/GitLab CI, AWS/Cloud cơ bản).\n- Hỗ trợ đóng gói ứng dụng bằng Docker, thiết lập luồng CI/CD tự động hóa build/test/deploy.\n- Nắm vững quản trị hệ điều hành Linux, mạng máy tính (TCP/IP, DNS, HTTP/HTTPS, Nginx) và Bash/Python scripting.\n- Có hiểu biết cơ bản về giám sát hệ thống (Monitoring/Logging) và bảo mật hạ tầng.`;
    },
  },
  {
    position: 'DATA_ENGINEER',
    title: 'Data Engineer (SQL / Python / ETL Pipeline)',
    techSummary: 'SQL nâng cao, Python, ETL/ELT, Data Warehouse, Spark/Airflow',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} Data Engineer (SQL, Python, ETL/ELT Pipeline, Data Modeling, PostgreSQL/Data Warehouse).\n- Xây dựng luồng thu thập, làm sạch và chuẩn hóa dữ liệu (ETL/ELT) phục vụ phân tích và báo cáo.\n- Thành thạo truy vấn SQL (Join, Window Functions, Indexing) và xử lý dữ liệu với Python (Pandas/PySpark cơ bản).\n- Hiểu khái niệm Data Warehouse, thiết kế bảng dữ liệu (Star/Snowflake Schema) và lập lịch tác vụ.`;
    },
  },
  {
    position: 'AI_ENGINEER',
    title: 'AI / Machine Learning Engineer (Python / LLM)',
    techSummary: 'Python, PyTorch/Scikit-learn, NLP/LLM, RAG, FastAPI',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} AI / Machine Learning Engineer (Python, Machine Learning, Deep Learning, LLM/RAG, FastAPI).\n- Nghiên cứu, huấn luyện/tinh chỉnh mô hình học máy hoặc tích hợp LLM/RAG vào sản phẩm thực tế.\n- Nắm vững nền tảng xác suất thống kê, tiền xử lý dữ liệu, đánh giá mô hình (Precision/Recall/F1) và Python.\n- Biết triển khai mô hình qua REST API (FastAPI/Docker) và tối ưu độ trễ suy luận.`;
    },
  },
  {
    position: 'QA_AUTOMATION',
    title: 'QA / Automation Tester (Testing / Playwright / API)',
    techSummary: 'Test Case Design, API Testing (Postman), Selenium/Playwright, SQL',
    buildContent: (lvl) => {
      const roleTag = lvl === 'FRESHER' ? 'Fresher' : 'Intern/Fresher';
      return `Vị trí: ${roleTag} QA / Automation Tester (Manual & Automation Testing, Test Case, Postman API, Playwright/Selenium).\n- Phân tích yêu cầu, thiết kế kịch bản kiểm thử (Test Case), thực thi kiểm thử giao diện và API (Postman).\n- Viết kịch bản kiểm thử tự động cơ bản với Playwright/Selenium hoặc Cypress, quản lý lỗi trên Jira.\n- Nắm vững quy trình kiểm thử phần mềm (STLC), truy vấn SQL cơ bản để đối chiếu dữ liệu.`;
    },
  },
];

export const Step1BasicInfo: React.FC<Step1BasicInfoProps> = ({
  position,
  onPositionChange,
  level,
  onLevelChange,
  jobDescription,
  onJobDescriptionChange,
}) => {
  const [isSampleMenuOpen, setIsSampleMenuOpen] = useState(false);
  const sampleMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sampleMenuRef.current && !sampleMenuRef.current.contains(event.target as Node)) {
        setIsSampleMenuOpen(false);
      }
    };
    if (isSampleMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSampleMenuOpen]);

  // Đưa mẫu JD khớp với vị trí đang chọn lên đầu danh sách để tiện click nhanh
  const sortedTemplates = [...SAMPLE_JD_TEMPLATES].sort((a, b) => {
    if (a.position === position) return -1;
    if (b.position === position) return 1;
    return 0;
  });

  const handleSelectSampleJd = (template: SampleJdTemplate) => {
    if (!position) {
      onPositionChange(template.position);
    }
    if (!level) {
      onLevelChange('INTERN');
    }
    onJobDescriptionChange(template.buildContent(level || 'INTERN'));
    setIsSampleMenuOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Điền đầy đủ thông tin cho cuộc phỏng vấn
        </h3>
      </div>

      {/* Row 1: Vị trí & Cấp bậc */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Vị trí */}
        <div className="md:col-span-6 space-y-2">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Vị trí ứng tuyển <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={position}
              onChange={(e) => onPositionChange(e.target.value as Position)}
              className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-brand-500/15 focus:border-brand-500 outline-none transition cursor-pointer"
            >
              <option value="" disabled>
                -- Vui lòng chọn vị trí ứng tuyển --
              </option>
              {POSITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cấp bậc */}
        <div className="md:col-span-6 space-y-2">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Cấp bậc mong muốn <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center flex-wrap gap-2.5 pt-0.5">
            {LEVEL_OPTIONS.map((opt) => {
              const isSelected = level === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition border ${
                    isSelected
                      ? 'bg-brand-50/80 dark:bg-brand-950/60 border-brand-500 text-brand-700 dark:text-brand-300'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="candidate_level"
                    value={opt.value}
                    checked={isSelected}
                    onChange={() => onLevelChange(opt.value)}
                    className="sr-only"
                  />
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition ${
                      isSelected
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-800'
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Nhập mô tả công việc - JD kèm Menu chọn JD mẫu */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Nhập mô tả công việc - JD <span className="text-red-500">*</span>
          </label>

          {/* Dropdown Menu Chọn JD Mẫu */}
          <div className="relative" ref={sampleMenuRef}>
            <button
              type="button"
              onClick={() => setIsSampleMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100/80 dark:bg-blue-950/50 dark:hover:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200/90 dark:border-blue-800 transition cursor-pointer shadow-sm"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Chọn JD mẫu</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isSampleMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isSampleMenuOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-30 overflow-hidden animate-fadeIn">
                <div className="px-4 py-2.5 bg-slate-50/90 dark:bg-slate-800/70 border-b border-slate-200/80 dark:border-slate-700">
                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                    Chọn nhanh JD mẫu để luyện tập
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Dành cho ứng viên muốn thử sức ngay khi chưa có sẵn JD
                  </p>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar">
                  {sortedTemplates.map((tpl) => {
                    const isMatchedPos = position === tpl.position;
                    return (
                      <button
                        key={tpl.position}
                        type="button"
                        onClick={() => handleSelectSampleJd(tpl)}
                        className={`w-full px-4 py-2.5 text-left transition cursor-pointer flex items-start justify-between gap-2.5 ${
                          isMatchedPos
                            ? 'bg-blue-50/60 hover:bg-blue-50 dark:bg-blue-950/30 dark:hover:bg-blue-950/50'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white">
                              {tpl.title}
                            </span>
                            {isMatchedPos && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">
                                Khớp vị trí
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {tpl.techSummary}
                          </p>
                        </div>
                        {isMatchedPos && (
                          <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <textarea
          rows={5}
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder="Dán nội dung Job Description (JD), yêu cầu công việc hoặc bấm 'Chọn JD mẫu' ở góc phải để điền nhanh..."
          className="w-full p-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 text-slate-900 dark:text-white text-sm font-medium placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-brand-500/15 focus:border-brand-500 outline-none transition resize-y leading-relaxed"
        />
      </div>
    </div>
  );
};
