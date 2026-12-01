import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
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
  Loader2,
  UserRound,
  FileSpreadsheet,
  Sparkles,
  SearchCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { FormSection } from '@/components/ui/FormSection';
import { Select, SelectOption } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FeedbackModal } from '@/components/ui/FeedbackModal';
import {
  adminAiService,
  AdminQuestionDuplicateResponse,
} from '@/services/adminAiService';
import { InterleavedCodeEditor } from '@/components/knowledge/InterleavedCodeEditor';
import { InterviewQuestionImportModal } from '@/components/knowledge/InterviewQuestionImportModal';
import {
  INTERVIEW_POSITION_OPTIONS,
  INTERVIEW_CATEGORY_OPTIONS,
  INTERVIEW_TARGET_LEVEL_OPTIONS,
  INTERVIEW_DIFFICULTY_OPTIONS,
  INTERVIEW_QUESTION_TYPE_OPTIONS,
  INTERVIEW_MODULE_HINT_OPTIONS,
  INTERVIEW_CODE_LANGUAGE_OPTIONS,
  normalizeTargetLevelValue,
  normalizeDifficultyValue,
} from '@/components/knowledge/interviewQuestionFormOptions';
import {
  EditorBlock,
  createEmptyTextBlock,
  hydrateQuestionAndAnswerBlocks,
  resolveDefaultCodeLanguage,
  serializeQuestionAndAnswer,
} from '@/utils/interleavedCodeUtils';
import { adminQuestionBankService } from '@/services/adminQuestionBankService';
import { AdminQuestionBankRequest } from '@/types';

interface InterviewQuestionMetaFormState {
  position: string;
  category: string;
  targetLevel: string;
  difficultyLevel: string;
  questionType: string;
  module_hint: string;
  codeLanguage: string;
  expectedKeywords: string;
  source: string;
}

interface FormErrors {
  position?: string;
  category?: string;
  targetLevel?: string;
  difficultyLevel?: string;
  questionType?: string;
  content?: string;
  sampleAnswer?: string;
}

const INITIAL_META_STATE: InterviewQuestionMetaFormState = {
  position: '',
  category: '',
  targetLevel: '',
  difficultyLevel: '',
  questionType: '',
  module_hint: '',
  codeLanguage: '',
  expectedKeywords: '',
  source: '',
};

export const InterviewQuestionCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);

  const [form, setForm] = useState<InterviewQuestionMetaFormState>(INITIAL_META_STATE);
  const [contentBlocks, setContentBlocks] = useState<EditorBlock[]>(() => [
    createEmptyTextBlock(''),
  ]);
  const [sampleAnswerBlocks, setSampleAnswerBlocks] = useState<EditorBlock[]>(() => [
    createEmptyTextBlock(''),
  ]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [dynamicCategories, setDynamicCategories] = useState<string[]>([]);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [hasImportedBatch, setHasImportedBatch] = useState(false);
  const [isGeneratingAiDraft, setIsGeneratingAiDraft] = useState(false);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
  const [aiTopicHint, setAiTopicHint] = useState('');
  const [duplicateResults, setDuplicateResults] = useState<
    AdminQuestionDuplicateResponse[] | null
  >(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successModal, setSuccessModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const handleBackToQuestionList = () => {
    setSuccessModal(null);
    navigate('/knowledge?tab=questions');
  };

  const handleGenerateAiDraft = async () => {
    setSubmitError(null);
    setDuplicateResults(null);
    setIsGeneratingAiDraft(true);
    try {
      const res = await adminAiService.generateQuestionDraft({
        position: form.position || 'BACKEND_DEVELOPER',
        targetLevel: form.targetLevel || undefined,
        difficultyLevel: form.difficultyLevel || undefined,
        questionType: form.questionType || 'TECHNICAL',
        topicHint: aiTopicHint.trim() || undefined,
      });
      const draft = res.data;
      if (draft.question) {
        setContentBlocks([createEmptyTextBlock(draft.question)]);
      }
      if (draft.answerDetail) {
        setSampleAnswerBlocks([createEmptyTextBlock(draft.answerDetail)]);
      }
      const keywordsStr = Array.isArray(draft.expectedKeywords)
        ? draft.expectedKeywords.join(', ')
        : typeof draft.expectedKeywords === 'string'
          ? draft.expectedKeywords.trim()
          : '';
      const aiTargetLevel = normalizeTargetLevelValue(draft.targetLevel);
      const aiDifficulty = normalizeDifficultyValue(draft.difficultyLevel);

      setForm((prev) => ({
        ...prev,
        category: prev.category || draft.category || '',
        targetLevel: prev.targetLevel || aiTargetLevel || '',
        difficultyLevel: prev.difficultyLevel || aiDifficulty || '',
        expectedKeywords: keywordsStr || prev.expectedKeywords,
      }));
    } catch {
      setSubmitError('Không thể tạo gợi ý câu hỏi từ AI lúc này.');
    } finally {
      setIsGeneratingAiDraft(false);
    }
  };

  const handleCheckDuplicate = async () => {
    const text = serialized.contentText.trim();
    if (!text) {
      setSubmitError('Vui lòng nhập nội dung câu hỏi trước khi kiểm tra trùng lặp.');
      return;
    }
    setSubmitError(null);
    setIsCheckingDuplicate(true);
    try {
      const res = await adminAiService.checkDuplicateQuestion(text);
      setDuplicateResults(res.data || []);
    } catch {
      setSubmitError('Không thể kiểm tra trùng lặp RAG lúc này.');
    } finally {
      setIsCheckingDuplicate(false);
    }
  };

  useEffect(() => {
    if (!successModal) return;
    const timer = setTimeout(() => {
      setSuccessModal(null);
      navigate('/knowledge?tab=questions');
    }, 1500);
    return () => clearTimeout(timer);
  }, [successModal, navigate]);

  const defaultInlineLanguage = useMemo(
    () => resolveDefaultCodeLanguage(form.codeLanguage, form.category),
    [form.codeLanguage, form.category]
  );

  // Tính toán chuỗi văn bản có {{code:code-k}} và mảng JSON codeExamples theo thời gian thực
  const serialized = useMemo(
    () => serializeQuestionAndAnswer(contentBlocks, sampleAnswerBlocks),
    [contentBlocks, sampleAnswerBlocks]
  );

  // Gộp danh mục mặc định và danh mục từ CSDL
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
        // Fallback silently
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
        const inferredLang = resolveDefaultCodeLanguage('', q.category || '');

        const normalizedTargetLevel = normalizeTargetLevelValue(q.targetLevel) || 'INTERN';
        const normalizedDifficulty =
          normalizeDifficultyValue(q.difficultyLevel) ||
          normalizeDifficultyValue(q.targetLevel) ||
          'BASIC';

        setForm({
          position: primaryPosition,
          category: q.category || '',
          targetLevel: normalizedTargetLevel,
          difficultyLevel: normalizedDifficulty,
          questionType: q.questionType || '',
          module_hint: '',
          codeLanguage: '',
          expectedKeywords: q.tags || '',
          source: q.source || '',
        });

        const hydrated = hydrateQuestionAndAnswerBlocks(
          q.question,
          q.answerDetail,
          q.codeExamples,
          inferredLang
        );
        setContentBlocks(hydrated.contentBlocks);
        setSampleAnswerBlocks(hydrated.sampleAnswerBlocks);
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

  const updateMetaField = <K extends keyof InterviewQuestionMetaFormState>(
    field: K,
    value: InterviewQuestionMetaFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof FormErrors];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const handleContentBlocksChange = (next: EditorBlock[]) => {
    setContentBlocks(next);
    if (errors.content) {
      setErrors((prev) => ({ ...prev, content: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSampleAnswerBlocksChange = (next: EditorBlock[]) => {
    setSampleAnswerBlocks(next);
    if (errors.sampleAnswer) {
      setErrors((prev) => ({ ...prev, sampleAnswer: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!form.position.trim()) {
      nextErrors.position = 'Vui lòng chọn vị trí ứng tuyển.';
    }
    if (!form.category.trim()) {
      nextErrors.category = 'Vui lòng chọn danh mục câu hỏi.';
    }
    if (!form.targetLevel.trim()) {
      nextErrors.targetLevel = 'Vui lòng chọn cấp bậc ứng viên (Intern hoặc Fresher).';
    }
    if (!form.difficultyLevel.trim()) {
      nextErrors.difficultyLevel = 'Vui lòng chọn độ khó câu hỏi.';
    }
    if (!form.questionType.trim()) {
      nextErrors.questionType = 'Vui lòng chọn loại câu hỏi.';
    }
    if (!serialized.contentText.trim()) {
      nextErrors.content = 'Vui lòng nhập nội dung câu hỏi.';
    }

    if (serialized.emptyCodeIds.length > 0) {
      const emptyList = serialized.emptyCodeIds.map((cid) => `{{code:${cid}}}`).join(', ');
      const hasEmptyInContent = contentBlocks.some(
        (b) => b.type === 'code' && !b.code.trim()
      );
      if (hasEmptyInContent) {
        nextErrors.content = `Khung mã nguồn ${emptyList} đang để trống. Vui lòng nhập code hoặc xóa khung code trống.`;
      } else {
        nextErrors.sampleAnswer = `Khung mã nguồn ${emptyList} đang để trống. Vui lòng nhập code hoặc xóa khung code trống.`;
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleReset = () => {
    setForm(INITIAL_META_STATE);
    setContentBlocks([createEmptyTextBlock('')]);
    setSampleAnswerBlocks([createEmptyTextBlock('')]);
    setErrors({});
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      setSubmitError('Vui lòng kiểm tra lại các trường bắt buộc hoặc khung code còn trống.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: AdminQuestionBankRequest = {
        question: serialized.contentText,
        answerDetail: serialized.sampleAnswerText || undefined,
        codeExamples: serialized.codeExamplesJson,
        category: form.category.trim(),
        tags: form.expectedKeywords.trim() || undefined,
        targetPositions: form.position.trim(),
        targetLevel: form.targetLevel.trim(),
        difficultyLevel: form.difficultyLevel.trim(),
        questionType: form.questionType.trim(),
        source: form.source.trim() || undefined,
      };

      if (isEditMode && id) {
        await adminQuestionBankService.update(id, payload);
        setSuccessModal({
          title: 'Cập nhật câu hỏi thành công',
          message:
            'Thông tin câu hỏi phỏng vấn đã được cập nhật vào ngân hàng câu hỏi. Đang chuyển về danh sách câu hỏi...',
        });
      } else {
        await adminQuestionBankService.create(payload);
        setSuccessModal({
          title: 'Thêm câu hỏi thành công',
          message:
            'Câu hỏi mới đã được lưu vào ngân hàng câu hỏi phỏng vấn. Đang chuyển về danh sách câu hỏi...',
        });
      }
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || 'Lưu câu hỏi thất bại. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Modal tự hiển thị kết quả import; khi đóng modal sau khi đã import thì quay về danh sách câu hỏi */
  const handleImportModalClose = () => {
    setIsImportModalOpen(false);
    if (hasImportedBatch) {
      handleBackToQuestionList();
    }
  };

  return (
    <div className="relative overflow-hidden -m-4 sm:-m-5 lg:-m-6 min-h-[calc(100vh-4rem)] bg-[#F5F9FD] p-5 sm:p-8 lg:p-9">
      {/* Subtle light-blue ambient shapes */}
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
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 mb-6 border-b-[1.5px] border-[#96BADA]">
          <div className="min-w-0">
            <h1 className="text-[30px] sm:text-[32px] font-bold text-[#152B43]">
              {isEditMode ? 'Chỉnh Sửa Câu Hỏi' : 'Thêm Câu Hỏi'}
            </h1>
          </div>

          {!isEditMode && (
            <Button
              type="button"
              variant="ocean-outline"
              onClick={() => setIsImportModalOpen(true)}
              leftIcon={<FileSpreadsheet className="w-[18px] h-[18px]" strokeWidth={2} />}
              className="h-[44px] px-4 rounded-[10px] text-[14px] font-semibold self-start sm:self-auto"
            >
              Import hàng loạt bằng Excel
            </Button>
          )}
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

        {isLoadingDetail ? (
          <div className="bg-[#FFFFFF] border-[1.5px] border-[#84AED1] rounded-[14px] p-16 flex flex-col items-center justify-center gap-3 text-[#40566D]">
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
                  onChange={(val) => updateMetaField('position', val)}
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
                  onChange={(val) => updateMetaField('category', val)}
                  error={errors.category}
                  disabled={isSubmitting}
                />

                <Select
                  label="Cấp bậc mục tiêu"
                  required
                  labelIcon={<Target className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn cấp bậc..."
                  options={INTERVIEW_TARGET_LEVEL_OPTIONS}
                  value={form.targetLevel}
                  onChange={(val) => updateMetaField('targetLevel', val)}
                  error={errors.targetLevel}
                  disabled={isSubmitting}
                />

                {/* Row 2 */}
                <Select
                  label="Độ khó"
                  required
                  labelIcon={
                    <ChartNoAxesColumnIncreasing className="w-[18px] h-[18px]" strokeWidth={2} />
                  }
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn độ khó..."
                  options={INTERVIEW_DIFFICULTY_OPTIONS}
                  value={form.difficultyLevel}
                  onChange={(val) => updateMetaField('difficultyLevel', val)}
                  error={errors.difficultyLevel}
                  disabled={isSubmitting}
                />

                <Select
                  label="Loại câu hỏi"
                  required
                  labelIcon={<CircleHelp className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn loại câu hỏi..."
                  options={INTERVIEW_QUESTION_TYPE_OPTIONS}
                  value={form.questionType}
                  onChange={(val) => updateMetaField('questionType', val)}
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
                  onChange={(val) => updateMetaField('module_hint', val)}
                  disabled={isSubmitting}
                />

                <Select
                  label="Ngôn ngữ lập trình"
                  labelIcon={<Code2 className="w-[18px] h-[18px]" strokeWidth={2} />}
                  triggerIcon={<UserRound className="w-4 h-4" strokeWidth={2} />}
                  placeholder="Chọn ngôn ngữ..."
                  options={INTERVIEW_CODE_LANGUAGE_OPTIONS}
                  value={form.codeLanguage}
                  onChange={(val) => updateMetaField('codeLanguage', val)}
                  disabled={isSubmitting}
                />
              </div>
            </FormSection>

            {/* SECTION 2 — NỘI DUNG CÂU HỎI (Xếp dọc 1 cột, hỗ trợ chèn khung Code xen kẽ) */}
            <FormSection
              title="Nội dung câu hỏi"
              icon={<FileText className="w-[22px] h-[22px]" strokeWidth={2} />}
            >
              <div className="flex flex-col space-y-6">
                {/* AI Copilot & Kiểm tra trùng lặp (RAG) */}
                <div className="rounded-xl bg-[#F4F9FD] border border-[#CFE2F3] p-4 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={aiTopicHint}
                        onChange={(e) => setAiTopicHint(e.target.value)}
                        placeholder="Chủ đề gợi ý cho AI (VD: Distributed Lock, React Query, SQL Indexing...)"
                        disabled={isSubmitting || isGeneratingAiDraft}
                        className="w-full h-[40px] px-3.5 rounded-[10px] border border-[#B5D6F0] bg-white text-[13.5px] text-[#152B43] placeholder:text-[#7A90A6] focus:outline-none focus:border-[#1769AA]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        type="button"
                        variant="ocean-outline"
                        size="sm"
                        onClick={handleGenerateAiDraft}
                        isLoading={isGeneratingAiDraft}
                        disabled={isSubmitting || isGeneratingAiDraft}
                        leftIcon={<Sparkles className="w-4 h-4" strokeWidth={2} />}
                        className="h-[40px] px-3.5 rounded-[10px] text-[13.5px] font-semibold"
                      >
                        AI Gợi ý Câu hỏi &amp; Barem
                      </Button>
                      <Button
                        type="button"
                        variant="ocean-outline"
                        size="sm"
                        onClick={handleCheckDuplicate}
                        isLoading={isCheckingDuplicate}
                        disabled={isSubmitting || isCheckingDuplicate}
                        leftIcon={<SearchCheck className="w-4 h-4" strokeWidth={2} />}
                        className="h-[40px] px-3.5 rounded-[10px] text-[13.5px] font-semibold"
                      >
                        Kiểm tra trùng lặp (RAG)
                      </Button>
                    </div>
                  </div>

                  {duplicateResults !== null && (
                    duplicateResults.length === 0 ? (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[13px] font-medium">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Không phát hiện câu hỏi trùng lặp ngữ nghĩa trong ngân hàng hiện có.</span>
                      </div>
                    ) : (
                      <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[13px] space-y-1.5">
                        <div className="flex items-center gap-2 font-semibold">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>
                            Phát hiện {duplicateResults.length} câu hỏi có nội dung tương đồng:
                          </span>
                        </div>
                        <ul className="space-y-1 pl-6 list-disc">
                          {duplicateResults.map((dup) => (
                            <li key={dup.id}>
                              <span className="font-semibold">[{dup.similarityPercent}%]</span>{' '}
                              {dup.question}{' '}
                              {dup.category && (
                                <span className="text-[#B45309]">({dup.category})</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  )}
                </div>

                {/* 1. Nội dung câu hỏi (Hỗ trợ chèn khung code xen kẽ trực tiếp) */}
                <InterleavedCodeEditor
                  label="Nội dung câu hỏi"
                  required
                  labelIcon={<Pencil className="w-[18px] h-[18px]" strokeWidth={2} />}
                  blocks={contentBlocks}
                  onChange={handleContentBlocksChange}
                  blockIdMap={serialized.blockIdMap}
                  allCodeExamples={serialized.codeExamples}
                  serializedPreviewText={serialized.contentText}
                  defaultLanguage={defaultInlineLanguage}
                  placeholder="Nhập nội dung câu hỏi (bấm '+ Chèn khung Code' nếu câu hỏi có kèm đoạn mã)..."
                  maxLength={2000}
                  minTextHeight={108}
                  error={errors.content}
                  disabled={isSubmitting}
                />

                {/* 2. Đáp án mẫu (Ưu tiên lớn nhất — chèn nhiều khung code xen kẽ văn bản) */}
                <InterleavedCodeEditor
                  label="Đáp án mẫu"
                  labelIcon={<Lightbulb className="w-[18px] h-[18px]" strokeWidth={2} />}
                  blocks={sampleAnswerBlocks}
                  onChange={handleSampleAnswerBlocksChange}
                  blockIdMap={serialized.blockIdMap}
                  allCodeExamples={serialized.codeExamples}
                  serializedPreviewText={serialized.sampleAnswerText}
                  defaultLanguage={defaultInlineLanguage}
                  placeholder="Nhập đáp án mẫu chi tiết. Đặt con trỏ tại nơi muốn minh họa mã nguồn rồi bấm '+ Chèn khung Code' (hoặc dán {{code:code-1}})..."
                  maxLength={4000}
                  minTextHeight={210}
                  error={errors.sampleAnswer}
                  disabled={isSubmitting}
                />


                {/* 3. Từ khóa mong đợi */}
                <Textarea
                  label="Từ khóa mong đợi"
                  labelIcon={<Target className="w-[18px] h-[18px]" strokeWidth={2} />}
                  placeholder="Nhập các từ khóa quan trọng, phân cách bằng dấu phẩy..."
                  value={form.expectedKeywords}
                  onChange={(e) => updateMetaField('expectedKeywords', e.target.value)}
                  maxLength={1000}
                  showCount
                  disabled={isSubmitting}
                  className="min-h-[100px]"
                />

                {/* 4. Nguồn tham khảo (1 dòng ở cuối cùng) */}
                <Input
                  variant="ocean"
                  type="text"
                  label="Nguồn tham khảo"
                  labelIcon={<LinkIcon className="w-[18px] h-[18px]" strokeWidth={2} />}
                  placeholder="Nhập nguồn tham khảo (link, tài liệu, ...)..."
                  value={form.source}
                  onChange={(e) => updateMetaField('source', e.target.value)}
                  disabled={isSubmitting}
                  rightIcon={<Globe className="w-[18px] h-[18px] text-[#40566D]" strokeWidth={2} />}
                />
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

      {/* Modal Import hàng loạt bằng Excel */}
      <InterviewQuestionImportModal
        isOpen={isImportModalOpen}
        onClose={handleImportModalClose}
        onImported={() => setHasImportedBatch(true)}
      />

      {/* Modal thông báo thành công & tự động điều hướng về danh sách câu hỏi */}
      <FeedbackModal
        isOpen={Boolean(successModal)}
        onClose={handleBackToQuestionList}
        type="success"
        title={successModal?.title || 'Lưu thành công'}
        message={successModal?.message}
        confirmText="Về danh sách câu hỏi"
        onConfirm={handleBackToQuestionList}
      />
    </div>
  );
};
