import * as XLSX from 'xlsx';

/**
 * Cột của file import quiz, khớp với AdminQuizImportServiceImpl ở backend.
 * Mỗi dòng là một đáp án; thông tin bộ quiz và câu hỏi lặp lại trên các dòng.
 * Không có cột "Tổng số câu hỏi": backend tự đếm số câu theo từng bộ cùng tên.
 */
export const QUIZ_IMPORT_HEADERS = [
  'Tên bộ câu hỏi',
  'Chủ đề',
  'Cấp độ',
  'Vị trí mục tiêu',
  'Thời gian (phút)',
  'Trạng thái',
  'Điểm đạt',
  'Nội dung câu hỏi',
  'Đoạn mã',
  'Câu trả lời ngắn',
  'Tài liệu tham khảo',
  'Thứ tự câu hỏi',
  'Nội dung đáp án',
  'Là đáp án đúng',
  'Thứ tự đáp án',
  'Giải thích đáp án',
] as const;

interface SampleQuestion {
  content: string;
  code?: string;
  shortAnswer: string;
  reference: string;
  options: { content: string; correct: boolean; explanation: string }[];
}

interface SampleQuiz {
  title: string;
  topic: string;
  level: string;
  position: string;
  duration: number;
  active: boolean;
  passingScore: number;
  questions: SampleQuestion[];
}

const SAMPLE_QUIZZES: SampleQuiz[] = [
  {
    title: 'JavaScript cơ bản',
    topic: 'JavaScript',
    level: 'INTERN',
    position: 'FRONTEND_DEVELOPER',
    duration: 15,
    active: true,
    passingScore: 70,
    questions: [
      {
        content: 'Kết quả của `typeof null` trong JavaScript là gì?',
        shortAnswer: "typeof null trả về 'object' do lỗi lịch sử của ngôn ngữ.",
        reference: 'https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/typeof',
        options: [
          { content: "'object'", correct: true, explanation: 'Giá trị null được gắn tag object từ phiên bản JS đầu tiên.' },
          { content: "'null'", correct: false, explanation: 'typeof không bao giờ trả về chuỗi null.' },
          { content: "'undefined'", correct: false, explanation: 'undefined là kiểu của biến chưa gán giá trị.' },
          { content: "'boolean'", correct: false, explanation: 'null không phải giá trị boolean.' },
        ],
      },
      {
        content: 'Đoạn mã sau in ra gì?',
        code: 'console.log([1, 2, 3].map((x) => x * 2));',
        shortAnswer: 'map tạo mảng mới với mỗi phần tử nhân 2.',
        reference: 'https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/map',
        options: [
          { content: '[2, 4, 6]', correct: true, explanation: 'map áp dụng hàm lên từng phần tử và trả về mảng mới.' },
          { content: '[1, 2, 3]', correct: false, explanation: 'map không giữ nguyên giá trị cũ.' },
          { content: '12', correct: false, explanation: 'map không cộng dồn, reduce mới cộng dồn.' },
          { content: 'undefined', correct: false, explanation: 'map luôn trả về một mảng.' },
        ],
      },
    ],
  },
  {
    title: 'Java Core',
    topic: 'Java',
    level: 'FRESHER',
    position: 'BACKEND_DEVELOPER',
    duration: 20,
    active: true,
    passingScore: 80,
    questions: [
      {
        content: 'Interface nào trong Java Collections giữ các phần tử không trùng và có thứ tự sắp xếp?',
        shortAnswer: 'SortedSet, cài đặt phổ biến là TreeSet.',
        reference: 'https://docs.oracle.com/javase/8/docs/api/java/util/SortedSet.html',
        options: [
          { content: 'SortedSet', correct: true, explanation: 'SortedSet đảm bảo phần tử duy nhất và được sắp xếp.' },
          { content: 'HashSet', correct: false, explanation: 'HashSet không đảm bảo thứ tự.' },
          { content: 'ArrayList', correct: false, explanation: 'ArrayList cho phép phần tử trùng.' },
          { content: 'Vector', correct: false, explanation: 'Vector là List, cho phép trùng.' },
        ],
      },
      {
        content: 'Từ khóa nào ngăn một class bị kế thừa?',
        shortAnswer: 'Khai báo class với final.',
        reference: 'https://docs.oracle.com/javase/tutorial/java/IandI/final.html',
        options: [
          { content: 'final', correct: true, explanation: 'Class final không thể có class con.' },
          { content: 'static', correct: false, explanation: 'static không áp dụng cho class cấp cao nhất.' },
          { content: 'abstract', correct: false, explanation: 'abstract buộc phải kế thừa mới dùng được.' },
        ],
      },
    ],
  },
];

const buildSampleRows = (): (string | number | boolean)[][] =>
  SAMPLE_QUIZZES.flatMap((quiz) =>
    quiz.questions.flatMap((q, qIdx) =>
      q.options.map((opt, oIdx) => [
        quiz.title,
        quiz.topic,
        quiz.level,
        quiz.position,
        quiz.duration,
        quiz.active,
        quiz.passingScore,
        q.content,
        q.code ?? '',
        q.shortAnswer,
        q.reference,
        qIdx + 1,
        opt.content,
        opt.correct,
        oIdx + 1,
        opt.explanation,
      ])
    )
  );

const GUIDE_ROWS: string[][] = [
  ['Cột', 'Bắt buộc', 'Ý nghĩa và giá trị hợp lệ'],
  ['Cách đọc file', '', 'Mỗi dòng là MỘT đáp án. Thông tin bộ quiz và câu hỏi lặp lại trên mọi dòng đáp án của câu đó. Hệ thống chỉ đọc sheet đầu tiên.'],
  ['Tổng số câu hỏi', '', 'Không cần nhập. Hệ thống tự đếm số câu hỏi khác nhau trong các dòng có cùng "Tên bộ câu hỏi".'],
  ['Tên bộ câu hỏi', 'Có', 'Các dòng cùng tên (không phân biệt hoa thường) gộp thành một bộ. Tên không được trùng bộ đã có trong hệ thống. Tối đa 255 ký tự.'],
  ['Chủ đề', 'Không', 'Ví dụ: Java, JavaScript, React. Tối đa 100 ký tự.'],
  ['Cấp độ', 'Không', 'INTERN, FRESHER, BEGINNER, INTERMEDIATE.'],
  ['Vị trí mục tiêu', 'Không', 'BACKEND_DEVELOPER, FRONTEND_DEVELOPER, FULLSTACK_DEVELOPER, MOBILE_DEVELOPER, DEVOPS_ENGINEER, DATA_ENGINEER, AI_ENGINEER, QA_AUTOMATION.'],
  ['Thời gian (phút)', 'Không', 'Số nguyên lớn hơn 0. Bỏ trống thì mặc định 15.'],
  ['Trạng thái', 'Không', 'TRUE là đang hoạt động, FALSE là ẩn. Bỏ trống thì mặc định TRUE.'],
  ['Điểm đạt', 'Không', 'Số nguyên từ 0 đến 100. Bỏ trống thì mặc định 70.'],
  ['', '', 'Chủ đề, cấp độ, vị trí, thời gian, trạng thái và điểm đạt phải giống nhau trên mọi dòng của cùng một bộ.'],
  ['Nội dung câu hỏi', 'Có', 'Các dòng có cùng "Thứ tự câu hỏi" và cùng nội dung trong một bộ là một câu hỏi.'],
  ['Đoạn mã', 'Không', 'Code minh họa, giữ nguyên thụt đầu dòng.'],
  ['Câu trả lời ngắn', 'Không', 'Tóm tắt đáp án hiển thị sau khi làm bài.'],
  ['Tài liệu tham khảo', 'Không', 'Link tài liệu.'],
  ['Thứ tự câu hỏi', 'Không', 'Số nguyên từ 1. Không được trùng giữa hai câu khác nhau trong cùng bộ.'],
  ['Nội dung đáp án', 'Có', 'Mỗi câu hỏi cần ít nhất 2 đáp án, không trùng nội dung.'],
  ['Là đáp án đúng', 'Có', 'TRUE hoặc FALSE. Mỗi câu hỏi phải có đúng 1 đáp án TRUE.'],
  ['Thứ tự đáp án', 'Không', 'Số nguyên từ 1, không trùng trong cùng câu hỏi.'],
  ['Giải thích đáp án', 'Không', 'Lý do đáp án đúng hoặc sai.'],
];

export const downloadQuizImportTemplate = (filename = 'mau_import_quiz.xlsx') => {
  const dataSheet = XLSX.utils.aoa_to_sheet([[...QUIZ_IMPORT_HEADERS], ...buildSampleRows()]);
  dataSheet['!cols'] = [
    { wch: 22 }, { wch: 14 }, { wch: 12 }, { wch: 22 }, { wch: 10 }, { wch: 10 }, { wch: 9 },
    { wch: 55 }, { wch: 40 }, { wch: 40 }, { wch: 40 }, { wch: 10 },
    { wch: 30 }, { wch: 10 }, { wch: 10 }, { wch: 50 },
  ];
  dataSheet['!freeze'] = { xSplit: 0, ySplit: 1 };

  const guideSheet = XLSX.utils.aoa_to_sheet(GUIDE_ROWS);
  guideSheet['!cols'] = [{ wch: 20 }, { wch: 10 }, { wch: 110 }];

  const workbook = XLSX.utils.book_new();
  // Sheet dữ liệu phải đứng đầu vì backend chỉ đọc sheet đầu tiên.
  XLSX.utils.book_append_sheet(workbook, dataSheet, 'Quiz');
  XLSX.utils.book_append_sheet(workbook, guideSheet, 'Hướng dẫn');
  XLSX.writeFile(workbook, filename);
};
