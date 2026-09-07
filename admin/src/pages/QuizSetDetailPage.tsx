import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

export const QuizSetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Sidebar Sets State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allSets, setAllSets] = useState<QuizSetItem[]>([]);
  const [sidebarSearch, setSidebarSearch] = useState('');

  // Current Set State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Set Info
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('JavaScript');
  const [targetPosition, setTargetPosition] = useState('FRONTEND_DEVELOPER');
  const [level, setLevel] = useState('INTERN');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [passingScore, setPassingScore] = useState(70);
  const [questions, setQuestions] = useState<QuizQuestionDetailItem[]>([]);

  // Active View Tab: 'EDITOR' | 'PREVIEW' | 'SETTINGS'
  const [activeTab, setActiveTab] = useState<'EDITOR' | 'PREVIEW' | 'SETTINGS'>('EDITOR');

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load All Sets for Sidebar
  const loadAllSets = async () => {
    try {
      const res = await adminLearningService.getQuizSets({
        page: 0,
        size: 100,
      });
      if (res.data) {
        setAllSets(res.data.content || res.data.items || []);
      }
    } catch (e) {
      console.error('Failed to load sets for sidebar:', e);
    }
  };

  useEffect(() => {
    loadAllSets();
  }, []);

  // Load Current Set Detail
  const loadSetDetail = async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await adminLearningService.getQuizSetDetail(id);
      if (res.data) {
        setTitle(res.data.title || '');
        setTopic(res.data.topic || 'JavaScript');
        setTargetPosition(res.data.targetPosition || 'FRONTEND_DEVELOPER');
        setLevel(res.data.level || 'INTERN');
        setDurationMinutes(res.data.durationMinutes || 20);
        setPassingScore(res.data.passingScore || 70);
        setQuestions(res.data.questions || []);
      }
    } catch (err: any) {
      console.error('Failed to load quiz set detail:', err);
      setErrorMessage(err.message || 'Không thể tải thông tin bộ đề thi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSetDetail();
  }, [id]);

  // Question Management Actions
  const handleAddNewQuestion = () => {
    const newQ: QuizQuestionDetailItem = {
      questionText: '',
      codeSnippet: '',
      explanation: '',
      questionType: 'SINGLE_CHOICE',
      orderIndex: questions.length + 1,
      options: [
        { content: '', isCorrect: true, orderIndex: 1 },
        { content: '', isCorrect: false, orderIndex: 2 },
        { content: '', isCorrect: false, orderIndex: 3 },
        { content: '', isCorrect: false, orderIndex: 4 },
      ],
    };
    setQuestions((prev) => [...prev, newQ]);
    setActiveTab('EDITOR');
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
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      await adminLearningService.updateQuizSet(id, {
        title: title.trim(),
        topic,
        targetPosition,
        level,
        durationMinutes: Number(durationMinutes),
        passingScore: Number(passingScore),
        questions,
      });
      setSaveSuccess(true);
      loadAllSets();
      setTimeout(() => setSaveSuccess(false), 3000);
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
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar navigation */}
      <QuizSetDetailSidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        sets={allSets}
        currentSetId={id}
        searchQuery={sidebarSearch}
        onSearchChange={setSidebarSearch}
        onCreateNew={() => navigate('/quizzes')}
      />

      {/* Main detail area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <QuizSetDetailHeader
          title={title}
          topic={topic}
          level={level}
          targetPosition={targetPosition}
          durationMinutes={durationMinutes}
          passingScore={passingScore}
          totalQuestions={questions.length}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onSave={handleSave}
          isSaving={isSaving}
          saveSuccess={saveSuccess}
          onAddNewQuestion={handleAddNewQuestion}
          onOpenPoolPicker={() => setIsPickerOpen(true)}
          onOpenImport={() => setIsImportModalOpen(true)}
        />

        {/* Content Tab Render */}
        <div className="flex-1 overflow-y-auto">
          {errorMessage && (
            <div className="m-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              {errorMessage}
            </div>
          )}

          {isLoading ? (
            <div className="p-16 text-center text-xs text-slate-400">
              Đang tải dữ liệu bộ đề thi...
            </div>
          ) : (
            <>
              {activeTab === 'EDITOR' && (
                <QuizSetEditorTab
                  questions={questions}
                  onQuestionsChange={setQuestions}
                  onAddNewQuestion={handleAddNewQuestion}
                />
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
                />
              )}
            </>
          )}
        </div>
      </div>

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
    </div>
  );
};
