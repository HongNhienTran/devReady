import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LegalPageLayout, SupportEmail, type LegalSection } from '@/components/legal/LegalPageLayout';

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <strong className="font-semibold text-[#0F172A]">{children}</strong>
);

const sections: LegalSection[] = [
  {
    id: 'thu-thap',
    title: 'Chúng tôi thu thập những thông tin gì?',
    items: [
      <><Label>Thông tin tài khoản:</Label> Họ tên, địa chỉ email, mật khẩu và các thông tin hồ sơ cá nhân bạn chủ động điền vào.</>,
      <><Label>Nội dung CV / Resume:</Label> Các bản CV bạn tạo mới, chỉnh sửa hoặc tải lên để hệ thống hỗ trợ phân tích và góp ý.</>,
      <><Label>Quá trình luyện tập và phỏng vấn:</Label> Các câu trả lời, đoạn code bạn viết, lịch sử trò chuyện cùng trợ lý AI Devie, kết quả đánh giá, tiến độ học Flashcard và lịch sử làm bài Quiz.</>,
      <><Label>Thông tin hỗ trợ và an toàn hệ thống:</Label> Nội dung bạn gửi qua trang Liên hệ, cùng một số dữ liệu truy cập cơ bản nhằm chống spam và đảm bảo trang web hoạt động ổn định.</>,
    ],
  },
  {
    id: 'muc-dich',
    title: 'Chúng tôi dùng thông tin này để làm gì?',
    items: [
      'Vận hành các tính năng cốt lõi: phỏng vấn thử cùng AI, chấm điểm và gợi ý sửa CV, xuất báo cáo cũng như lưu lại tiến độ học tập của bạn.',
      'Quản lý tài khoản của bạn, hỗ trợ lấy lại mật khẩu và gửi các thông báo cần thiết về dịch vụ.',
      'Tiếp nhận và giải đáp các thắc mắc bạn gửi về cho đội ngũ hỗ trợ.',
      'Phát hiện sớm các hành vi lạm dụng, gian lận để giữ môi trường luyện tập an toàn cho mọi người.',
    ],
  },
  {
    id: 'chia-se',
    title: 'Dữ liệu của bạn có được chia sẻ ra ngoài không?',
    items: [
      'Để chấm điểm CV và tạo phản hồi phỏng vấn, các nội dung bạn nhập vào (như CV, câu trả lời, đoạn code) sẽ được gửi qua đường truyền bảo mật tới đối tác cung cấp công nghệ AI để xử lý.',
      'devReady cam kết không bao giờ bán, cho thuê hay trao đổi thông tin cá nhân của bạn cho bất kỳ bên thứ ba nào vì mục đích quảng cáo hay thương mại.',
    ],
  },
  {
    id: 'bao-ve',
    title: 'Chúng tôi bảo vệ dữ liệu của bạn như thế nào?',
    items: [
      'Toàn bộ dữ liệu trao đổi giữa thiết bị của bạn và hệ thống đều được mã hóa an toàn.',
      'Mật khẩu của bạn được bảo vệ nghiêm ngặt để không ai — kể cả đội ngũ quản trị — có thể xem được mật khẩu gốc.',
      'Dữ liệu của mỗi tài khoản đều được tách biệt hoàn toàn, đảm bảo chỉ có bạn mới có quyền xem và quản lý thông tin của mình.',
      'Chúng tôi chỉ lưu trữ dữ liệu trong thời gian tài khoản còn hoạt động, hoặc cho đến khi bạn yêu cầu xóa.',
    ],
  },
  {
    id: 'quyen-nguoi-dung',
    title: 'Quyền của bạn đối với dữ liệu cá nhân',
    items: [
      'Chủ động xem, cập nhật hoặc chỉnh sửa hồ sơ và CV của mình bất cứ lúc nào trên hệ thống.',
      <>
        Yêu cầu xóa toàn bộ dữ liệu cá nhân hoặc xóa vĩnh viễn tài khoản thông qua{' '}
        <Link to="/contact" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">trang Liên hệ</Link>{' '}
        hoặc gửi email tới <SupportEmail />.
      </>,
      'Từ chối nhận các email thông báo không bắt buộc nếu bạn không muốn bị làm phiền.',
    ],
  },
];

export const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Chính sách quyền riêng tư | devReady';
    window.scrollTo(0, 0);
  }, []);

  return (
    <LegalPageLayout
      title="Chính sách quyền riêng tư"
      description="Trang này giải thích ngắn gọn và minh bạch cách devReady thu thập, sử dụng và bảo vệ thông tin của bạn khi sử dụng nền tảng."
      lastUpdated="09/12/2026"
      intro={
        <>
          Nền tảng <strong>devReady</strong> do <strong>devReady Team</strong> (TP. Hồ Chí Minh, Việt Nam) vận hành.
          Nếu có bất kỳ câu hỏi nào liên quan đến quyền riêng tư, bạn có thể nhắn cho chúng tôi qua email <SupportEmail />.
        </>
      }
      sections={sections}
      relatedLink={{ to: '/terms', label: 'Điều khoản sử dụng' }}
      closingNote="Đừng ngại gửi câu hỏi cho devReady Team, chúng tôi sẽ kiểm tra và phản hồi qua email cho bạn sớm nhất có thể."
    />
  );
};
