import { useCallback, useEffect, useState } from 'react';

interface AnswerDraft {
  questionId: string;
  text: string;
  code: string;
  language: string;
}

const draftKey = (sessionId: string, questionId: string) =>
  `devready_draft_${sessionId}_${questionId}`;

const loadDraft = (sessionId: string, questionId: string): AnswerDraft => {
  const empty: AnswerDraft = { questionId, text: '', code: '', language: 'java' };
  if (!questionId) return empty;
  try {
    const saved = sessionStorage.getItem(draftKey(sessionId, questionId));
    return saved ? { ...empty, ...JSON.parse(saved), questionId } : empty;
  } catch {
    return empty;
  }
};

/**
 * Bản nháp câu trả lời theo từng câu hỏi, lưu trong sessionStorage để không mất khi tải lại trang.
 */
export const useAnswerDraft = (sessionId: string, questionId: string) => {
  const [draft, setDraft] = useState<AnswerDraft>(() => loadDraft(sessionId, questionId));

  // Đổi câu hỏi: nạp bản nháp tương ứng ngay trong lúc render để không ghi đè nhầm sang câu khác
  if (draft.questionId !== questionId) {
    setDraft(loadDraft(sessionId, questionId));
  }

  useEffect(() => {
    if (!draft.questionId) return;
    try {
      const key = draftKey(sessionId, draft.questionId);
      if (draft.text || draft.code) {
        sessionStorage.setItem(key, JSON.stringify(draft));
      } else {
        sessionStorage.removeItem(key);
      }
    } catch {}
  }, [sessionId, draft]);

  const setText = useCallback((text: string) => setDraft((d) => ({ ...d, text })), []);
  const setCode = useCallback((code: string) => setDraft((d) => ({ ...d, code })), []);
  const setLanguage = useCallback((language: string) => setDraft((d) => ({ ...d, language })), []);

  const clearDraft = useCallback(
    (targetQuestionId: string) => {
      try {
        sessionStorage.removeItem(draftKey(sessionId, targetQuestionId));
      } catch {}
      setDraft((d) => (d.questionId === targetQuestionId ? { ...d, text: '', code: '' } : d));
    },
    [sessionId]
  );

  return {
    text: draft.text,
    code: draft.code,
    language: draft.language,
    setText,
    setCode,
    setLanguage,
    clearDraft,
  };
};
