import React, { useState, KeyboardEvent } from 'react';
import { Position, CandidateLevel } from '@/types';
import { X, Plus } from 'lucide-react';

interface ResumeStep1TargetInfoProps {
  position: Position | '';
  onPositionChange: (pos: Position) => void;
  level: CandidateLevel | '';
  onLevelChange: (lvl: CandidateLevel) => void;
  techStack: string[];
  onTechStackChange: (techs: string[]) => void;
  jobDescription?: string;
  onJobDescriptionChange?: (jd: string) => void;
}

const POSITION_OPTIONS: { value: Position; label: string }[] = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer (React Native / Flutter / iOS / Android)' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps / Cloud Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI / Machine Learning Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA / Automation Tester' },
];

const LEVEL_OPTIONS: { value: CandidateLevel; label: string }[] = [
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
];

const POSITION_TECH_MAP: Record<Position, string[]> = {
  FRONTEND_DEVELOPER: [
    'React.js', 'TypeScript', 'Next.js', 'Tailwind CSS', 'JavaScript', 'HTML5', 'CSS3', 'Redux', 'Vue.js', 'Vite'
  ],
  BACKEND_DEVELOPER: [
    'Java', 'Spring Boot', 'PostgreSQL', 'MySQL', 'Docker', 'RESTful API', 'Redis', 'Node.js', 'Kafka', 'Microservices'
  ],
  FULLSTACK_DEVELOPER: [
    'React.js', 'Node.js', 'TypeScript', 'Spring Boot', 'Next.js', 'PostgreSQL', 'Docker', 'RESTful API', 'Tailwind CSS', 'Redis'
  ],
  MOBILE_DEVELOPER: [
    'React Native', 'Flutter', 'iOS', 'Android', 'Kotlin', 'Swift', 'Dart', 'TypeScript', 'Firebase', 'RESTful API'
  ],
  DEVOPS_ENGINEER: [
    'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Linux', 'Terraform', 'GitHub Actions', 'Prometheus', 'Grafana', 'Nginx'
  ],
  DATA_ENGINEER: [
    'Python', 'SQL', 'Apache Spark', 'Kafka', 'Airflow', 'PostgreSQL', 'Hadoop', 'ETL', 'Data Warehouse', 'Snowflake'
  ],
  AI_ENGINEER: [
    'Python', 'PyTorch', 'TensorFlow', 'Machine Learning', 'Deep Learning', 'NLP', 'LLM', 'Scikit-learn', 'Pandas', 'Computer Vision'
  ],
  QA_AUTOMATION: [
    'Selenium', 'Cypress', 'Playwright', 'Postman', 'JUnit', 'API Testing', 'Java', 'Python', 'CI/CD', 'TestNG'
  ],
};

export const ResumeStep1TargetInfo: React.FC<ResumeStep1TargetInfoProps> = ({
  position,
  onPositionChange,
  level,
  onLevelChange,
  techStack,
  onTechStackChange,
  jobDescription = '',
  onJobDescriptionChange,
}) => {
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !techStack.includes(trimmed)) {
      onTechStackChange([...techStack, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onTechStackChange(techStack.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Điền đầy đủ thông tin cho vị trí cần nộp CV
        </h3>
      </div>

      {/* Row 1: Vị trí & Cấp bậc */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Vị trí */}
        <div className="md:col-span-6 space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Vị trí ứng tuyển <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={position}
              onChange={(e) => onPositionChange(e.target.value as Position)}
              className="w-full h-11 px-3.5 pr-10 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-sm"
            >
              <option value="" disabled>-- Vui lòng chọn vị trí ứng tuyển --</option>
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
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Cấp bậc mong muốn <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center flex-wrap gap-2 pt-0.5">
            {LEVEL_OPTIONS.map((opt) => {
              const isSelected = level === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-all duration-200 border ${isSelected
                      ? 'bg-brand-50 dark:bg-brand-950/70 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold shadow-sm'
                      : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                >
                  <input
                    type="radio"
                    name="resume_candidate_level"
                    value={opt.value}
                    checked={isSelected}
                    onChange={() => onLevelChange(opt.value)}
                    className="sr-only"
                  />
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-400 dark:border-slate-500'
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

      {/* Row 2: Yêu cầu công nghệ */}
      <div className="space-y-2.5">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Yêu cầu công nghệ trọng tâm (nếu có)
        </label>

        {/* Selected Tech Chips + Input */}
        <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 min-h-[46px] shadow-sm focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 transition">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-brand-100 dark:bg-brand-950/80 text-brand-800 dark:text-brand-200 border border-brand-300 dark:border-brand-800 animate-fadeIn"
            >
              <span>{tech}</span>
              <button
                type="button"
                onClick={() => handleRemoveTag(tech)}
                className="hover:text-red-500 focus:outline-none transition-colors"
                title={`Xóa ${tech}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}

          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={techStack.length === 0 ? "Nhập tên công nghệ rồi nhấn Enter (VD: React Native, Docker, Java...)" : "Thêm công nghệ khác..."}
            className="flex-1 min-w-[180px] bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none px-1 py-0.5"
          />

          {tagInput.trim() && (
            <button
              type="button"
              onClick={() => handleAddTag(tagInput)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-brand-600 hover:bg-brand-700 text-white transition"
            >
              <Plus className="w-3 h-3" /> Thêm
            </button>
          )}
        </div>

        {/* Quick Suggestions - Chỉ hiển thị khi người dùng đã chọn vị trí ứng tuyển */}
        {position ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-500 dark:text-slate-400 animate-fadeIn">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Gợi ý từ khóa ({POSITION_OPTIONS.find((p) => p.value === position)?.label.split('(')[0].trim()}):
            </span>
            {(POSITION_TECH_MAP[position as Position] || []).map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => handleAddTag(tech)}
                disabled={techStack.includes(tech)}
                className={`px-2 py-0.5 rounded-md border text-xs transition cursor-pointer ${
                  techStack.includes(tech)
                    ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400'
                }`}
              >
                +{tech}
              </button>
            ))}
          </div>
        ) : (
          <div className="pt-1 text-xs text-slate-400 dark:text-slate-500 italic">
            💡 Vui lòng chọn <span className="font-medium text-brand-600 dark:text-brand-400">Vị trí ứng tuyển</span> ở trên để xem các từ khóa gợi ý tương ứng.
          </div>
        )}
      </div>

      {/* Row 3: Nhập mô tả công việc - JD */}
      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Nhập mô tả công việc - JD (Nếu có)
        </label>
        <textarea
          rows={4}
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange?.(e.target.value)}
          placeholder="Dán nội dung Job Description (JD), yêu cầu dự án hoặc tiêu chí tuyển dụng cụ thể tại đây..."
          className="w-full p-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition resize-y shadow-xs leading-relaxed"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
          💡 Mẹo: Cung cấp JD chi tiết giúp hệ thống đối soát độ tương đồng ngữ nghĩa (Cosine Similarity) và đánh giá độ phù hợp sát nhất với tin tuyển dụng thực tế!
        </p>
      </div>
    </div>
  );
};
