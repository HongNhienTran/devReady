import * as XLSX from 'xlsx';

export const FLASHCARD_SAMPLE_DATA = [
  {
    title: 'Java Core',
    topic: 'Java',
    targetPosition: 'BACKEND_DEVELOPER',
    term: 'Dependency Injection',
    definition: 'Design pattern cho phép inject dependencies từ bên ngoài vào object thay vì object tự khởi tạo.',
  },
  {
    title: 'Java Core', topic: 'Java', targetPosition: 'BACKEND_DEVELOPER', term: 'RESTful API',
    definition: 'Kiến trúc API tuân theo các nguyên tắc REST: stateless, client-server, cacheable, uniform interface.',
  },
  {
    title: 'Database Basics', topic: 'Database', targetPosition: 'BACKEND_DEVELOPER', term: 'B-Tree Index',
    definition: 'Cấu trúc dữ liệu chỉ mục phổ biến trong RDBMS giúp tối ưu hóa tốc độ truy vấn tìm kiếm dữ liệu.',
  },
  {
    title: 'Database Basics', topic: 'Database', targetPosition: 'BACKEND_DEVELOPER', term: 'ACID Properties',
    definition: '4 đặc tính đảm bảo tính toàn vẹn giao dịch: Atomicity, Consistency, Isolation, Durability.',
  },
  {
    title: 'JavaScript Core', topic: 'JavaScript', targetPosition: 'FRONTEND_DEVELOPER', term: 'Event Loop',
    definition: 'Cơ chế xử lý non-blocking I/O trong JavaScript single-threaded bằng call stack và callback queue.',
  },
];

export const downloadFlashcardsCsv = (filename = 'flashcards_template.csv') => {
  const headers = 'term,definition\n';
  const rows = FLASHCARD_SAMPLE_DATA
    .map((item) => `"${item.term.replace(/"/g, '""')}","${item.definition.replace(/"/g, '""')}"`)
    .join('\n');
  const blob = new Blob(['\uFEFF' + headers + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadFlashcardsXlsx = (filename = 'flashcards_template.xlsx') => {
  const worksheetData = [
    ['Tên bộ flashcard', 'Chủ đề', 'Vị trí mục tiêu', 'Thuật ngữ', 'Định nghĩa'],
    ...FLASHCARD_SAMPLE_DATA.map((d) => [d.title, d.topic, d.targetPosition, d.term, d.definition]),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  worksheet['!cols'] = [{ wch: 24 }, { wch: 18 }, { wch: 24 }, { wch: 25 }, { wch: 70 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Flashcards');
  XLSX.writeFile(workbook, filename);
};

export const downloadFlashcardsJson = (filename = 'flashcards_template.json') => {
  const blob = new Blob([JSON.stringify(FLASHCARD_SAMPLE_DATA, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// ==========================================
// TEMPLATES CHO NHẬP THẺ VÀO BỘ HIỆN TẠI (2 CỘT)
// ==========================================
export const SET_CARDS_SAMPLE_DATA = [
  {
    term: 'Dependency Injection',
    definition: 'Design pattern cho phép inject dependencies từ bên ngoài vào object thay vì object tự khởi tạo.',
  },
  {
    term: 'RESTful API',
    definition: 'Kiến trúc API tuân theo các nguyên tắc REST: stateless, client-server, cacheable, uniform interface.',
  },
  {
    term: 'B-Tree Index',
    definition: 'Cấu trúc dữ liệu chỉ mục phổ biến trong RDBMS giúp tối ưu hóa tốc độ truy vấn tìm kiếm dữ liệu.',
  },
  {
    term: 'ACID Properties',
    definition: '4 đặc tính đảm bảo tính toàn vẹn giao dịch: Atomicity, Consistency, Isolation, Durability.',
  },
  {
    term: 'Event Loop',
    definition: 'Cơ chế xử lý non-blocking I/O trong JavaScript single-threaded bằng call stack và callback queue.',
  },
];

export const downloadSetCardsTemplateXlsx = (filename = 'mau_nhap_the_flashcard.xlsx') => {
  const worksheetData = [
    ['Thuật ngữ', 'Định nghĩa'],
    ...SET_CARDS_SAMPLE_DATA.map((d) => [d.term, d.definition]),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  worksheet['!cols'] = [{ wch: 28 }, { wch: 75 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Cards');
  XLSX.writeFile(workbook, filename);
};

export const downloadSetCardsTemplateCsv = (filename = 'mau_nhap_the_flashcard.csv') => {
  const headers = 'Thuật ngữ,Định nghĩa\n';
  const rows = SET_CARDS_SAMPLE_DATA
    .map((item) => `"${item.term.replace(/"/g, '""')}","${item.definition.replace(/"/g, '""')}"`)
    .join('\n');
  const blob = new Blob(['\uFEFF' + headers + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
