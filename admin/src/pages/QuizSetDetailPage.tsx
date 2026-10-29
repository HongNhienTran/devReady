import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Eye, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizSetItem, QuizQuestionDetailItem } from '@/types';
import { QuizSetDetailSidebar } from '@/components/quizzes/detail/QuizSetDetailSidebar';
import { QuizSetDetailHeader } from '@/components/quizzes/detail/QuizSetDetailHeader';
import { QuizSetEditorTab } from '@/components/quizzes/detail/QuizSetEditorTab';
import { QuizSetPreviewTab } from '@/components/quizzes/detail/QuizSetPreviewTab';
import { QuizSetSettingsTab } from '@/components/quizzes/detail/QuizSetSettingsTab';
import { QuizPoolPickerModal } from '@/components/quizzes/detail/QuizPoolPickerModal';
import { QuizImportModal } from '@/components/quizzes/QuizImportModal';
import { QuizSetDeleteModal } from '@/components/quizzes/QuizSetDeleteModal';
import { QuizCreateSetModal } from '@/components/quizzes/QuizCreateSetModal';
import { validateQuizQuestion, QuestionValidationResult } from '@/utils/quizValidation';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class DetailErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('QuizSetDetailPage crashed:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full flex-col items-center justify-center p-6 bg-slate-50 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 border border-rose-100 shadow-2xs">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900 mb-1">
            Đã xảy ra lỗi khi hiển thị bộ đề thi
          </h2>
          <p className="text-xs text-slate-500 max-w-md mb-4 font-mono bg-white p-3 rounded-xl border border-slate-200 text-left overflow-auto max-h-32">
            {this.state.error?.message || 'Lỗi không xác định'}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer shadow-xs"
            >
              Tải lại trang
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
            >
              Quay lại
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const QuizSetDetailPage: React.FC = () => {
  return (
    <DetailErrorBoundary>
      <QuizSetDetailContent />
    </DetailErrorBoundary>
  );
};

const QuizSetDetailContent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Sidebar Sets Navigation
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [allSets, setAllSets] = useState<QuizSetItem[]>([]);
  const [isLoadingAllSets, setIsLoadingAllSets] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');

  // Current Set State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Set Info
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('TypeScript');
  const [targetPosition, setTargetPosition] = useState('FRONTEND_DEVELOPER');
  const [level, setLevel] = useState('INTERN');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [passingScore, setPassingScore] = useState(70);
  const [questions, setQuestions] = useState<QuizQuestionDetailItem[]>([]);

  // Active View Tab: 'EDITOR' | 'PREVIEW' | 'SETTINGS'
  const [activeTab, setActiveTab] = useState<'EDITOR' | 'PREVIEW' | 'SETTINGS'>('EDITOR');
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [editorValidationError, setEditorValidationError] = useState<QuestionValidationResult | null>(null);

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreateSetModalOpen, setIsCreateSetModalOpen] = useState(false);
  const [isSaveSuccessModalOpen, setIsSaveSuccessModalOpen] = useState(false);

  useEffect(() => {
    if (!isSaveSuccessModalOpen) return;
    const timer = window.setTimeout(() => {
      navigate('/quizzes');
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isSaveSuccessModalOpen, navigate]);

  useEffect(() => {
    if (!saveSuccess) return;
    const timeoutId = window.setTimeout(() => setSaveSuccess(false), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [saveSuccess]);

  // Load All Sets for Sidebar
  const loadAllSets = useCallback(async () => {
    setIsLoadingAllSets(true);
    try {
      const res = await adminLearningService.getQuizSets({
        page: 0,
        size: 500,
      });
      if (res.data) {
        setAllSets(res.data.content || res.data.items || []);
      }
    } catch (e) {
      console.error('Failed to load sets for sidebar:', e);
    } finally {
      setIsLoadingAllSets(false);
    }
  }, []);

  useEffect(() => {
    loadAllSets();
  }, [loadAllSets]);

  // Load Current Set Detail
  const loadSetDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await adminLearningService.getQuizSetDetail(id);
      if (res.data) {
        setTitle(res.data.title || '');
        setTopic(res.data.topic || 'TypeScript');
        setTargetPosition(res.data.targetPosition || 'FRONTEND_DEVELOPER');
        setLevel(res.data.level || 'INTERN');
        setDurationMinutes(res.data.durationMinutes || 45);
        setPassingScore(res.data.passingScore || 70);
        setQuestions(res.data.questions || []);
      }
    } catch (err: any) {
      console.error('Failed to load quiz set detail:', err);
      setErrorMessage(err.message || 'Không thể tải thông tin bộ đề thi.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSetDetail();
  }, [loadSetDetail]);

  // Question Management Actions
  const handleAddNewQuestion = () => {
    // Nếu câu hỏi hiện tại đang soạn chưa hợp lệ, yêu cầu hoàn thành trước khi thêm câu mới
    if (activeTab === 'EDITOR' && questions.length > 0) {
      const currentQ = questions[activeQuestionIndex];
      const validation = validateQuizQuestion(currentQ, activeQuestionIndex + 1);
      if (!validation.isValid) {
        setErrorMessage(validation.message || 'Vui lòng hoàn thành câu hiện tại.');
        setEditorValidationError(validation);
        return;
      }
    }

    setErrorMessage(null);
    setEditorValidationError(null);
    const newIndex = questions.length;
    const newQ: QuizQuestionDetailItem = {
      questionText: '',
      codeSnippet: '',
      explanation: '',
      questionType: 'SINGLE_CHOICE',
      orderIndex: newIndex + 1,
      options: [
        { content: '', isCorrect: false, orderIndex: 1 },
        { content: '', isCorrect: false, orderIndex: 2 },
        { content: '', isCorrect: false, orderIndex: 3 },
        { content: '', isCorrect: false, orderIndex: 4 },
      ],
    };
    setQuestions((prev) => [...prev, newQ]);
    setActiveQuestionIndex(newIndex);
    setActiveTab('EDITOR');
  };

  const handleTabChange = (newTab: 'EDITOR' | 'PREVIEW' | 'SETTINGS') => {
    if (activeTab === 'EDITOR' && questions.length > 0) {
      const currentQ = questions[activeQuestionIndex];
      const validation = validateQuizQuestion(currentQ, activeQuestionIndex + 1);
      if (!validation.isValid) {
        setErrorMessage(validation.message || 'Vui lòng hoàn thành câu hiện tại.');
        setEditorValidationError(validation);
        return;
      }
    }
    setErrorMessage(null);
    setEditorValidationError(null);
    setActiveTab(newTab);
  };

  const handleAddPoolQuestions = (newItems: QuizQuestionDetailItem[]) => {
    setQuestions((prev) => [...prev, ...newItems]);
  };

  const handleImportQuestions = (imported: QuizQuestionDetailItem[]) => {
    setQuestions((prev) => [...prev, ...imported]);
  };

  // Save changes
  const handleSave = async () => {
    if (!id) return;

    // Kiểm tra tất cả câu hỏi: nội dung không được trống, 4 câu trả lời không được trống, buộc phải chọn 1 câu đúng
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const validation = validateQuizQuestion(q, i + 1);
      if (!validation.isValid) {
        setErrorMessage(validation.message || `Câu #${i + 1} chưa hợp lệ! Vui lòng kiểm tra lại.`);
        setEditorValidationError(validation);
        setActiveQuestionIndex(i);
        setActiveTab('EDITOR');
        return;
      }
    }

    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);
    setEditorValidationError(null);

    try {
      const res = await adminLearningService.updateQuizSet(id, {
        title: title.trim(),
        topic,
        targetPosition,
        level,
        durationMinutes: Number(durationMinutes),
        passingScore: Number(passingScore),
        questions,
      });
      if (res.data?.questions && res.data.questions.length > 0) {
        setQuestions(res.data.questions);
      }
      setSaveSuccess(true);
      await loadAllSets();
      setIsSaveSuccessModalOpen(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Không thể lưu thay đổi bộ đề thi.');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Set
  const handleDeleteSet = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await adminLearningService.deleteQuizSet(id);
      navigate('/quizzes');
    } catch (err: any) {
      console.error('Failed to delete quiz set:', err);
      setIsDeleting(false);
    }
  };

  // Create Set from Sidebar
  const handleCreateNewSet = async (payload: {
    id?: string;
    title: string;
    topic: string;
    level: string;
    targetPosition: string;
    durationMinutes: number;
    passingScore: number;
    questions: QuizQuestionDetailItem[];
  }) => {
    const res = await adminLearningService.createQuizSet(payload);
    await loadAllSets();
    setIsCreateSetModalOpen(false);
    if (res.data?.id) {
      navigate(`/quizzes/sets/${res.data.id}`);
    }
  };

  const currentSetObject: QuizSetItem = {
    id: id || '',
    title,
    topic,
    level,
    targetPosition,
    durationMinutes,
    passingScore,
    totalQuestions: questions.length,
    questions,
  };

  return (
    <div className="relative flex h-screen -m-4 sm:-m-5 lg:-m-6 overflow-hidden bg-slate-50/70">
      {/* Sidebar: Set Switcher */}
      <QuizSetDetailSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sets={allSets}
        isLoading={isLoadingAllSets}
        currentSetId={id}
        searchQuery={sidebarSearch}
        onSearchChange={setSidebarSearch}
        onSelectSet={(selectedId) => navigate(`/quizzes/sets/${selectedId}`)}
        onCreateNew={() => setIsCreateSetModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col h-full overflow-hidden bg-slate-50/70">
        {/* Scrollable Center Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 space-y-4 w-full">
          {/* Header & Overview Section */}
          <QuizSetDetailHeader
            onOpenSidebar={() => setIsSidebarOpen(true)}
            onNavigateBack={() => navigate('/quizzes')}
            title={title}
            topic={topic}
            totalQuestions={questions.length}
            durationMinutes={durationMinutes}
            passingScore={passingScore}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onAddNewQuestion={handleAddNewQuestion}
            onOpenPoolPicker={() => setIsPickerOpen(true)}
            onOpenImport={() => setIsImportModalOpen(true)}
          />

          {/* Error Message */}
          {errorMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Main Tab Render */}
          {isLoading ? (
            <div className="flex h-56 flex-col items-center justify-center gap-2">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-xs text-slate-500">Đang tải dữ liệu bộ đề thi...</p>
            </div>
          ) : (
            <>
              {activeTab === 'EDITOR' && (
                <div className="h-[calc(100vh-320px)] min-h-[580px]">
                  <QuizSetEditorTab
                    questions={questions}
                    onQuestionsChange={setQuestions}
                    onAddNewQuestion={handleAddNewQuestion}
                    onOpenPoolPicker={() => setIsPickerOpen(true)}
                    onOpenImport={() => setIsImportModalOpen(true)}
                    durationMinutes={durationMinutes}
                    passingScore={passingScore}
                    topic={topic}
                    activeQuestionIndex={activeQuestionIndex}
                    onActiveQuestionIndexChange={setActiveQuestionIndex}
                    validationError={editorValidationError}
                    onValidationErrorChange={(res) => {
                      setEditorValidationError(res);
                      if (!res) setErrorMessage(null);
                    }}
                  />
                </div>
              )}

              {activeTab === 'PREVIEW' && (
                <QuizSetPreviewTab
                  title={title}
                  topic={topic}
                  durationMinutes={durationMinutes}
                  questions={questions}
                />
              )}

              {activeTab === 'SETTINGS' && (
                <div className="w-full">
                  <QuizSetSettingsTab
                    title={title}
                    onTitleChange={setTitle}
                    topic={topic}
                    onTopicChange={setTopic}
                    targetPosition={targetPosition}
                    onTargetPositionChange={setTargetPosition}
                    level={level}
                    onLevelChange={setLevel}
                    durationMinutes={durationMinutes}
                    onDurationMinutesChange={setDurationMinutes}
                    passingScore={passingScore}
                    onPassingScoreChange={setPassingScore}
                    onDeleteSet={() => setIsDeleteModalOpen(true)}
                    totalQuestions={questions.length}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        <footer className="shrink-0 bg-white border-t border-slate-200/90 px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-2xs z-20">
          {/* Status Indicator */}
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                saveSuccess ? 'bg-emerald-500 ring-2 ring-emerald-200' : 'bg-amber-500'
              }`}
            />
            <span className="font-bold text-slate-900">
              {saveSuccess ? 'Đã lưu thay đổi' : 'Bản nháp đang chỉnh sửa'}
            </span>
            <span className="text-slate-500 hidden sm:inline">
              {saveSuccess
                ? 'Mọi thay đổi đã được cập nhật thành công.'
                : 'Hãy lưu để cập nhật nội dung bộ đề.'}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'PREVIEW' ? 'EDITOR' : 'PREVIEW')}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer shadow-2xs"
            >
              <Eye className="w-3.5 h-3.5 text-slate-600" />
              <span>{activeTab === 'PREVIEW' ? 'Soạn câu hỏi' : 'Xem trước'}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={`inline-flex items-center gap-1.5 h-9 px-5 rounded-xl text-xs font-bold text-white transition cursor-pointer shadow-xs disabled:opacity-50 ${
                saveSuccess
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                  : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
              }`}
            >
              {saveSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {isSaving ? 'Đang lưu...' : saveSuccess ? 'Đã lưu' : 'Lưu thay đổi'}
              </span>
            </button>
          </div>
        </footer>
      </main>

      {/* Modals */}
      <QuizPoolPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onAddQuestions={handleAddPoolQuestions}
        currentTopic={topic}
      />

      <QuizImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportQuestions}
        targetSetName={title}
      />

      <QuizSetDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteSet}
        isDeleting={isDeleting}
        quizSet={currentSetObject}
      />

      <QuizCreateSetModal
        isOpen={isCreateSetModalOpen}
        onClose={() => setIsCreateSetModalOpen(false)}
        onSave={handleCreateNewSet}
      />

      {/* Hộp thoại thông báo lưu thành công & quay về trang chính */}
      {isSaveSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-7 text-center shadow-2xl border border-slate-200 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100 shadow-2xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Lưu thành công!
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Bộ đề thi đã được lưu thành công vào hệ thống. Đang quay về trang chính...
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/quizzes')}
              className="w-full h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Quay về trang chính ngay</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
