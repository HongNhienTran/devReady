import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LegalPageLayout, SupportEmail, type LegalSection } from '@/components/legal/LegalPageLayout';

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <strong className="font-semibold text-[#0F172A]">{children}</strong>
);

const sections: LegalSection[] = [
  {
    id: 'tai-khoan',
    title: 'Tài khoản của bạn',
    items: [
      'Bạn cần cung cấp thông tin chính xác khi đăng ký và tự chịu trách nhiệm bảo mật mật khẩu của mình.',
      <>
        Mỗi tài khoản chỉ dành cho một người sử dụng. Nếu phát hiện tài khoản có dấu hiệu bị truy cập trái phép, hãy báo ngay cho chúng tôi qua email <SupportEmail />.
      </>,
    ],
  },
  {
    id: 'su-dung-van-minh',
    title: 'Sử dụng nền tảng một cách văn minh',
    items: [
      'devReady được xây dựng để hỗ trợ bạn luyện tập phỏng vấn, tối ưu CV và trau dồi kiến thức IT.',
      'Vui lòng không sử dụng nền tảng để tải lên nội dung vi phạm pháp luật, gây hại, spam hoặc cố tình phá hoại, can thiệp vào hoạt động của hệ thống và trợ lý AI Devie.',
      'Chúng tôi có quyền tạm khóa hoặc chấm dứt tài khoản nếu phát hiện hành vi lạm dụng hoặc vi phạm nghiêm trọng các quy tắc này.',
    ],
  },
  {
    id: 'so-huu-noi-dung',
    title: 'Quyền sở hữu nội dung',
    items: [
      <><Label>Nội dung của bạn:</Label> Mọi bản CV, câu trả lời, đoạn code và ghi chú bạn tạo ra trên nền tảng đều thuộc quyền sở hữu của bạn. Bạn chỉ cho phép devReady xử lý các nội dung này để phục vụ việc chấm điểm, phân tích và lưu trữ tiến độ cho chính bạn.</>,
      <><Label>Nội dung của devReady:</Label> Giao diện, bộ câu hỏi, thẻ Flashcard, bài Quiz và các tính năng trên nền tảng thuộc quyền sở hữu của devReady Team. Vui lòng không sao chép hoặc sử dụng lại cho mục đích thương mại khi chưa có sự đồng ý của chúng tôi.</>,
    ],
  },
  {
    id: 'phan-hoi-ai',
    title: 'Lưu ý về phản hồi từ trợ lý AI',
    items: [
      'Các gợi ý sửa CV, điểm số và nhận xét phỏng vấn từ trợ lý AI Devie được tạo ra nhằm mục đích hỗ trợ luyện tập và tham khảo.',
      'Kết quả đánh giá trên devReady không đảm bảo chắc chắn kết quả tuyển dụng thực tế của bạn tại các doanh nghiệp. Bạn nên chủ động kiểm tra lại thông tin trước khi nộp CV hoặc tham gia phỏng vấn chính thức.',
    ],
  },
  {
    id: 'thay-doi',
    title: 'Thay đổi và cập nhật dịch vụ',
    items: [
      'Chúng tôi liên tục cải thiện devReady, vì vậy một số tính năng hoặc điều khoản có thể được cập nhật theo thời gian.',
      'Khi có thay đổi quan trọng, chúng tôi sẽ cập nhật ngày sửa đổi ở đầu trang này hoặc gửi thông báo qua email để bạn tiện theo dõi.',
    ],
  },
];

export const TermsOfServicePage: React.FC = () => {
  useEffect(() => {
    document.title = 'Điều khoản sử dụng | devReady';
    window.scrollTo(0, 0);
  }, []);

  return (
    <LegalPageLayout
      title="Điều khoản sử dụng"
      description="Trang này quy định những nguyên tắc cơ bản khi bạn sử dụng devReady, giúp nền tảng luôn hoạt động ổn định, công bằng và an toàn cho tất cả mọi người."
      lastUpdated="09/12/2026"
      intro={
        <>
          Bằng việc tạo tài khoản và sử dụng <strong>devReady</strong> (do <strong>devReady Team</strong> vận hành tại TP. Hồ Chí Minh, Việt Nam), bạn đồng ý tuân thủ các điều khoản dưới đây.
        </>
      }
      sections={sections}
      relatedLink={{ to: '/privacy', label: 'Chính sách quyền riêng tư' }}
      closingNote={
        <>
          Nếu có câu hỏi hoặc góp ý về các điều khoản trên, hãy nhắn cho chúng tôi qua{' '}
          <Link to="/contact" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">trang Liên hệ</Link>{' '}
          hoặc gửi email về <SupportEmail />.
        </>
      }
    />
  );
};
