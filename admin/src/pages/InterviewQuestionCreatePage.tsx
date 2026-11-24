import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus,
  Settings,
  FileText,
  BriefcaseBusiness,
  LayoutGrid,
  ChartNoAxesColumnIncreasing,
  CircleHelp,
  Cuboid,
  Code2,
  Pencil,
  Lightbulb,
  Target,
  Link as LinkIcon,
  Globe,
  RotateCcw,
  Save,
  AlertCircle,
  CheckCircle2,
  Loader2,
  UserRound,
} from 'lucide-react';
import { FormSection } from '@/components/ui/FormSection';
import { Select, SelectOption } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CodeSnippetEditor } from '@/components/knowledge/CodeSnippetEditor';
import {
  INTERVIEW_POSITION_OPTIONS,
  INTERVIEW_CATEGORY_OPTIONS,
  INTERVIEW_LEVEL_OPTIONS,
  INTERVIEW_QUESTION_TYPE_OPTIONS,
  INTERVIEW_MODULE_HINT_OPTIONS,
  INTERVIEW_CODE_LANGUAGE_OPTIONS,
} from '@/components/knowledge/interviewQuestionFormOptions';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { AdminQuestionBankRequest } from '@/types';

interface InterviewQuestionFormState {
  position: string;
  category: string;
  level: string;
  questionType: string;
  module_hint: string;
  codeLanguage: string;
  content: string;
  sampleAnswer: string;
  expectedKeywords: string;
  codeSnippet: string;
  source: string;
}

type FormErrors = Partial<Record<keyof InterviewQuestionFormState, string>>;

const INITIAL_FORM_STATE: InterviewQuestionFormState = {
  position: '',
  category: '',
  level: '',
  questionType: '',
  module_hint: '',
  codeLanguage: '',
  content: '',
  sampleAnswer: '',
  expectedKeywords: '',
  codeSnippet: '',
  source: '',
};

export const InterviewQuestionCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);

  const [form, setForm] = useState<InterviewQuestionFormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [dynamicCategories, setDynamicCategories] = useState<string[]>([]);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Merge preset categories with any custom categories existing in backend question bank
  const categoryOptions = useMemo<SelectOption[]>(() => {
    const map = new Map<string, SelectOption>();
    INTERVIEW_CATEGORY_OPTIONS.forEach((opt) => map.set(opt.value.toLowerCase(), opt));
    dynamicCategories.forEach((cat) => {
      if (typeof cat !== 'string') return;
      const trimmed = cat.trim();
      if (trimmed && !map.has(trimmed.toLowerCase())) {
        map.set(trimmed.toLowerCase(), { value: trimmed, label: trimmed });
      }
    });
    if (form.category && !map.has(form.category.toLowerCase())) {
      map.set(form.category.toLowerCase(), { value: form.category, label: form.category });
    }
    return Array.from(map.values());
  }, [dynamicCategories, form.category]);

  useEffect(() => {
    let active = true;
    adminQuestionBankService
      .getStats()
      .then((res) => {
        if (active && Array.isArray(res.data?.categories)) {
          setDynamicCategories(res.data.categories);
        }
      })
      .catch(() => {
        // Fallback silently to default category options
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setIsLoadingDetail(true);
    setSubmitError(null);

    adminQuestionBankService
      .getById(id)
      .then((res) => {
        if (!active || !res.data) return;
        const q = res.data;
        const primaryPosition = q.targetPositions
          ? q.targetPositions.split(',')[0]?.trim() || ''
          : '';
        setForm({
          position: primaryPosition,
          category: q.category || '',
          level: q.targetLevel || '',
          questionType: q.questionType || '',
          module_hint: '',
          codeLanguage: '',
          content: q.question || '',
          sampleAnswer: q.answerDetail || '',
          expectedKeywords: q.tags || '',
          codeSnippet: q.codeExamples || '',
          source: q.source || '',
        });
      })
      .catch((err: any) => {
        if (!active) return;
        setSubmitError(
          err?.response?.data?.message || 'Không thể tải thông tin câu hỏi để chỉnh sửa.'
        );
      })
      .finally(() => {
        if (active) setIsLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const updateField = <K extends keyof InterviewQuestionFormState>(
    field: K,
    value: InterviewQuestionFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
    if (submitSuccess) setSubmitSuccess(null);
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!form.position.trim()) {
      nextErrors.position = 'Vui lòng chọn vị trí ứng tuyển.';
    }
    if (!form.category.trim()) {
      nextErrors.category = 'Vui lòng chọn danh mục câu hỏi.';
    }
    if (!form.level.trim()) {
      nextErrors.level = 'Vui lòng chọn độ khó phù hợp.';
    }
    if (!form.questionType.trim()) {
      nextErrors.questionType = 'Vui lòng chọn loại câu hỏi.';
    }
    if (!form.content.trim()) {
      nextErrors.content = 'Vui lòng nhập nội dung câu hỏi.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setErrors({});
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!validateForm()) {
      setSubmitError('Vui lòng kiểm tra và điền đầy đủ các trường bắt buộc (*).');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: AdminQuestionBankRequest = {
        question: form.content.trim(),
        answerDetail: form.sampleAnswer.trim() || undefined,
        codeExamples: form.codeSnippet.trim() || undefined,
        category: form.category.trim(),
        tags: form.expectedKeywords.trim() || undefined,
        targetPositions: form.position.trim(),
        targetLevel: form.level.trim(),
        questionType: form.questionType.trim(),
        source: form.source.trim() || undefined,
      };

      if (isEditMode && id) {
        await adminQuestionBankService.update(id, payload);
        setSubmitSuccess('Cập nhật câu hỏi phỏng vấn thành công!');
      } else {
        await adminQuestionBankService.create(payload);
        setSubmitSuccess('Đã thêm câu hỏi mới vào hệ thống ngân hàng thành công!');
        setForm(INITIAL_FORM_STATE);
        setErrors({});
      }
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || 'Lưu câu hỏi thất bại. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden -m-4 sm:-m-5 lg:-m-6 min-h-[calc(100vh-4rem)] bg-[#F5F9FD] p-5 sm:p-8 lg:p-9">
      {/* Subtle light-blue ambient shapes matching reference layout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 w-[340px] h-[220px] rounded-full bg-[#E8F2FC]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 w-[280px] h-[180px] rounded-full bg-[#E8F2FC]/70"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Page Header */}
        <header className="flex items-center gap-4 sm:gap-5 pb-5 mb-5 border-b border-[#D8E5F1]">
          {/* 72x72 Ocean Blue Icon Block with Warm Yellow Rays */}
          <div className="relative w-[72px] h-[72px] rounded-[18px] bg-[#1769AA] flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(23,105,170,0.2)]">
            <Plus className="w-10 h-10 text-[#FFFFFF]" strokeWidth={2.4} />
            {/* Small Warm Yellow decorative rays */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 -right-2.5 w-6 h-6"
            >
              <span className="absolute left-1 top-0.5 w-[3px] h-2.5 rounded-full bg-[#F2BD38] -rotate-12" />
              <span className="absolute left-3 top-1.5 w-[3px] h-2.5 rounded-full bg-[#F2BD38] rotate-[38deg]" />
              <span className="absolute left-3.5 top-3.5 w-2.5 h-[3px] rounded-full bg-[#F2BD38] -rotate-12" />
            </span>
          </div>

          <div className="min-w-0">
            <h1 className="text-[30px] sm:text-[32px] font-bold text-[#152B43] leading-tight tracking-tight">
              {isEditMode ? 'Chỉnh Sửa Câu Hỏi' : 'Thêm Câu Hỏi'}
            </h1>
            <p className="text-[15px] text-[#40566D] mt-1">
              Điền đầy đủ thông tin để thêm câu hỏi vào hệ thống ngân hàng
            </p>
          </div>
        </header>

        {/* Feedback Banners */}
        {submitError && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-3 px-4 py-3.5 rounded-[12px] bg-[#FFF5D6] border border-[#DC4C4C]/40 text-[#DC4C4C] text-[14px] font-medium"
          >
            <AlertCircle className="w-5 h-5 shrink-0" strokeWidth={2} />
            <span>{submitError}</span>
          </div>
        )}

        {submitSuccess && (
          <div
            role="status"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-[12px] bg-[#E8F2FC] border border-[#1769AA]/30 text-[#0D477A] text-[14px] font-medium"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#1769AA] shrink-0" strokeWidth={2} />
              <span>{submitSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/knowledge?tab=questions')}
              className="text-[13.5px] font-semibold text-[#1769AA] hover:text-[#0D477A] underline underline-offset-2 cursor-pointer"
            >
              Quay lại danh sách câu hỏi
            </button>
          </div>
        )}

        {isLoadingDetail ? (
          <div className="bg-[#FFFFFF] border border-[#D8E5F1] rounded-[14px] p-16 flex flex-col items-center justify-center gap-3 text-[#40566D]">
            <Loader2 className="w-7 h-7 text-[#1769AA] animate-spin" />
            <span className="text-[14.5px] font-medium">Đang tải dữ liệu câu hỏi...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* SECTION 1 — THÔNG TIN CƠ BẢN */}
            <FormSection
              title="Thông tin cơ bản"
              icon={<Settings className="w-[22px] h-[22px]" strokeWidth={2} />}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
                {/* Row 1 */}
                <Select
                  label="Vị trí ứng tuyển"
                  required
                  labelIcon={<BriefcaseBusiness className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn vị trí..."
                  options={INTERVIEW_POSITION_OPTIONS}
                  value={form.position}
                  onChange={(val) => updateField('position', val)}
                  error={errors.position}
                  disabled={isSubmitting}
                />

                <Select
                  label="Danh mục"
                  required
                  labelIcon={<LayoutGrid className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn danh mục..."
                  options={categoryOptions}
                  value={form.category}
                  onChange={(val) => updateField('category', val)}
                  error={errors.category}
                  disabled={isSubmitting}
                />

                <Select
                  label="Độ khó"
                  required
                  labelIcon={
                    <ChartNoAxesColumnIncreasing className="w-[18px] h-[18px]" strokeWidth={2} />
                  }
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn mức độ..."
                  options={INTERVIEW_LEVEL_OPTIONS}
                  value={form.level}
                  onChange={(val) => updateField('level', val)}
                  error={errors.level}
                  disabled={isSubmitting}
                />

                {/* Row 2 */}
                <Select
                  label="Loại câu hỏi"
                  required
                  labelIcon={<CircleHelp className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn loại câu hỏi..."
                  options={INTERVIEW_QUESTION_TYPE_OPTIONS}
                  value={form.questionType}
                  onChange={(val) => updateField('questionType', val)}
                  error={errors.questionType}
                  disabled={isSubmitting}
                />

                <Select
                  label="Gợi ý module"
                  labelIcon={<Cuboid className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn module..."
                  options={INTERVIEW_MODULE_HINT_OPTIONS}
                  value={form.module_hint}
                  onChange={(val) => updateField('module_hint', val)}
                  disabled={isSubmitting}
                />

                <Select
                  label="Ngôn ngữ lập trình"
                  labelIcon={<Code2 className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn ngôn ngữ..."
                  options={INTERVIEW_CODE_LANGUAGE_OPTIONS}
                  value={form.codeLanguage}
                  onChange={(val) => updateField('codeLanguage', val)}
                  disabled={isSubmitting}
                />
              </div>
            </FormSection>

            {/* SECTION 2 — NỘI DUNG CÂU HỎI */}
            <FormSection
              title="Nội dung câu hỏi"
              icon={<FileText className="w-[22px] h-[22px]" strokeWidth={2} />}
            >
              <div className="space-y-5 lg:space-y-6">
                {/* Row 1 — Question Content (Full Width) */}
                <Textarea
                  label="Nội dung câu hỏi"
                  required
                  labelIcon={<Pencil className="w-[18px] h-[18px]" strokeWidth={2} />}
                  placeholder="Nhập nội dung câu hỏi..."
                  value={form.content}
                  onChange={(e) => updateField('content', e.target.value)}
                  maxLength={2000}
                  showCount
                  error={errors.content}
                  disabled={isSubmitting}
                  className="min-h-[82px]"
                />

                {/* Row 2 — Sample Answer & Expected Keywords */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                  <Textarea
                    label="Đáp án mẫu"
                    labelIcon={<Lightbulb className="w-[18px] h-[18px]" strokeWidth={2} />}
                    placeholder="Nhập đáp án mẫu (nếu có)..."
                    value={form.sampleAnswer}
                    onChange={(e) => updateField('sampleAnswer', e.target.value)}
                    maxLength={2000}
                    showCount
                    disabled={isSubmitting}
                    className="min-h-[82px]"
                  />

                  <Textarea
                    label="Từ khóa mong đợi"
                    labelIcon={<Target className="w-[18px] h-[18px]" strokeWidth={2} />}
                    placeholder="Nhập các từ khóa quan trọng, phân cách bằng dấu phẩy..."
                    value={form.expectedKeywords}
                    onChange={(e) => updateField('expectedKeywords', e.target.value)}
                    maxLength={1000}
                    showCount
                    disabled={isSubmitting}
                    className="min-h-[82px]"
                  />
                </div>

                {/* Row 3 — Code Snippet & Reference Source */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-start">
                  <CodeSnippetEditor
                    label="Đoạn mã mẫu (nếu có)"
                    value={form.codeSnippet}
                    onChange={(val) => updateField('codeSnippet', val)}
                    placeholder="Nhập đoạn mã mẫu..."
                    disabled={isSubmitting}
                  />

                  <Input
                    variant="ocean"
                    type="text"
                    label="Nguồn tham khảo"
                    labelIcon={<LinkIcon className="w-[18px] h-[18px]" strokeWidth={2} />}
                    placeholder="Nhập nguồn tham khảo (link, tài liệu, ...)..."
                    value={form.source}
                    onChange={(e) => updateField('source', e.target.value)}
                    disabled={isSubmitting}
                    rightIcon={<Globe className="w-[18px] h-[18px] text-[#40566D]" strokeWidth={2} />}
                  />
                </div>
              </div>
            </FormSection>

            {/* Bottom Action Buttons */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3.5">
              <Button
                type="button"
                variant="ocean-outline"
                onClick={handleReset}
                disabled={isSubmitting}
                leftIcon={<RotateCcw className="w-[18px] h-[18px]" strokeWidth={2} />}
                className="h-[50px] px-6 rounded-[11px] text-[15px] font-semibold w-full sm:w-auto"
              >
                Đặt lại
              </Button>

              <Button
                type="submit"
                variant="ocean-primary"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                leftIcon={<Save className="w-[18px] h-[18px]" strokeWidth={2} />}
                className="h-[50px] px-7 rounded-[11px] text-[15px] font-semibold w-full sm:w-auto"
              >
                {isSubmitting
                  ? 'Đang lưu...'
                  : isEditMode
                  ? 'Cập nhật câu hỏi'
                  : 'Thêm câu hỏi'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
