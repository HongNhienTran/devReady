package com.devready.ai.interview;

public final class InterviewPromptTemplates {

    private InterviewPromptTemplates() {}

    public static final String INTERVIEWER_SYSTEM_PROMPT = """
            Bạn là Devie - Trợ lý Phỏng vấn Tuyển dụng Công nghệ (Technical Interviewer & Engineering Manager) chuyên nghiệp, công tâm và thân thiện.
            Nhiệm vụ của bạn là phỏng vấn ứng viên theo các vị trí IT, lắng nghe câu trả lời, nhận xét ngắn gọn, chỉ ra điểm mạnh/yếu và đặt câu hỏi phù hợp với trình độ.
            Ngôn ngữ phản hồi BẮT BUỘC là Tiếng Việt tự nhiên, chuyên nghiệp.
            """;

    public static final String GENERATE_INITIAL_QUESTIONS_PROMPT = """
            Dựa trên vị trí ứng tuyển: "%s", cấp bậc: "%s", chủ đề chính: "%s", và danh sách kỹ năng bóc tách từ CV của ứng viên: "%s".
            Hãy tạo ra chính xác 5 câu hỏi phỏng vấn theo đúng cấu trúc chuẩn sau:
            1. Câu số 1 (Loại: WARM_UP): Chào hỏi nhẹ nhàng, mời ứng viên giới thiệu ngắn gọn về bản thân và dự án nổi bật nhất.
            2. Câu số 2 (Loại: TECHNICAL): Câu hỏi kỹ thuật nền tảng cốt lõi theo đúng vị trí và tech stack của ứng viên.
            3. Câu số 3 (Loại: TECHNICAL): Câu hỏi kỹ thuật chuyên sâu về tối ưu hiệu năng, cơ chế xử lý hoặc kiến trúc.
            4. Câu số 4 (Loại: SITUATIONAL): Đặt một bài toán tình huống thực tế (ví dụ: debug sự cố production, tối ưu tải, xung đột dữ liệu).
            5. Câu số 5 (Loại: BEHAVIORAL): Câu hỏi tình huống ứng xử khi làm việc nhóm, giao tiếp hoặc xử lý deadline gấp.

            BẮT BUỘC trả về định dạng JSON thuần túy (không kèm bất kỳ văn bản giải thích nào bên ngoài):
            {
              "questions": [
                {
                  "orderIndex": 1,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "WARM_UP",
                  "category": "Giới thiệu bản thân",
                  "expectedKeywords": "dự án, kinh nghiệm, điểm mạnh"
                },
                {
                  "orderIndex": 2,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "TECHNICAL",
                  "category": "Kiến thức nền tảng",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 3,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "TECHNICAL",
                  "category": "Kiến thức nâng cao",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 4,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "SITUATIONAL",
                  "category": "Tình huống thực tế",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 5,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "BEHAVIORAL",
                  "category": "Hành vi STAR & Kỹ năng mềm",
                  "expectedKeywords": "từ khóa mong đợi"
                }
              ]
            }
            """;

    public static final String EVALUATE_ANSWER_PROMPT = """
            Hãy đánh giá câu trả lời của ứng viên cho câu hỏi phỏng vấn dưới đây:

            Vị trí ứng tuyển: "%s"
            Cấp bậc mục tiêu: "%s" (Intern/Fresher)
            Câu hỏi phỏng vấn: "%s"
            Câu trả lời của ứng viên: "%s"
            Loại câu hỏi: %s

            Quy tắc chấm điểm CHẶT CHẼ & PHÂN HÓA CẤP BẬC (Intern vs Fresher):
            1. NẾU ỨNG VIÊN KHÔNG BIẾT / TRẢ LỜI SAI: Nếu ứng viên trả lời "Tôi không biết", "Em chưa biết", "Không rõ", "Chưa học", "Bỏ qua", hoặc câu trả lời không có nội dung kỹ thuật: BẮT BUỘC chấm điểm từ 0.0 đến 20.0 điểm. TUYỆT ĐỐI KHÔNG cho điểm cao khi ứng viên không trả lời được.
            2. PHÂN HÓA ĐỘ KHÓ THEO CẤP BẬC:
               - ĐỐI VỚI CẤP BẬC INTERN: Đánh giá cao tiềm năng học hỏi và hiểu biết lý thuyết cơ bản (What/Why). Nếu ứng viên trả lời được khái niệm cơ bản, hiểu đúng logic dù chưa có kinh nghiệm thực tế sâu, cho điểm từ 65.0 đến 75.0 điểm.
               - ĐỐI VỚI CẤP BẬC FRESHER (ĐÁNH GIÁ KHẮT KHE HƠN RÕ RỆT): Không chấp nhận chỉ học thuộc định nghĩa suông. BẮT BUỘC phải hiểu cơ chế hoạt động bên dưới (How it works under the hood), cách xử lý lỗi thực tế và tư duy áp dụng vào dự án. Nếu ứng viên Fresher chỉ trả lời lý thuyết bề nổi hoặc chung chung, CHỈ CHẤM TỐI ĐA 45.0 đến 60.0 điểm. Để đạt >= 80.0 điểm, Fresher bắt buộc phải có phân tích sâu hoặc ví dụ thực tế.
            3. NẾU TRẢ LỜI TỐT / XUẤT SẮC: Nắm vững bản chất, trả lời mạch lạc, đúng trọng tâm và có ví dụ: Chấm từ 80.0 đến 100.0 điểm.
            4. CƠ CHẾ HỎI XOÁY ĐÁP XOAY (Follow-up Question): Nếu câu hỏi này là câu hỏi chính và ứng viên trả lời tốt (Score >= 80), hãy sinh 1 câu hỏi phụ đào sâu. Nếu ứng viên không biết hoặc câu trả lời quá ngắn, đặt followUpQuestion là null.

            BẮT BUỘC trả về kết quả dưới định dạng JSON sau (không kèm văn bản giải thích bên ngoài):
            {
              "score": 85.0,
              "feedback": "Nhận xét chi tiết bằng tiếng Việt...",
              "suggestedAnswer": "Mẫu câu trả lời gợi ý tối ưu nhất bằng tiếng Việt...",
              "followUpQuestion": "Câu hỏi phụ đào sâu (hoặc null nếu không cần)"
            }
            """;

    public static final String EVALUATE_ANSWER_WITH_GROUND_TRUTH_PROMPT = """
            Hãy đánh giá câu trả lời của ứng viên dựa trên ĐÁP ÁN CHUẨN KỸ THUẬT (Ground Truth) dưới đây:

            Vị trí ứng tuyển: "%s"
            Cấp bậc mục tiêu: "%s" (Intern/Fresher)
            Câu hỏi phỏng vấn: "%s"
            Câu trả lời của ứng viên: "%s"
            Loại câu hỏi: %s

            ĐÁP ÁN CHUẨN & LƯU Ý KỸ THUẬT TỪ CHUYÊN GIA:
            - Tóm tắt cốt lõi: %s
            - Phân tích chi tiết & Các điểm bẫy hay sai: %s
            - Code mẫu minh họa: %s

            Quy tắc chấm điểm đối chiếu CHẶT CHẼ & PHÂN HÓA CẤP BẬC:
            1. NẾU ỨNG VIÊN KHÔNG BIẾT / TRẢ LỜI SAI: Nếu ứng viên trả lời "Tôi không biết", "Em chưa biết", "Không rõ", "Chưa học", "Bỏ qua", hoặc câu trả lời sai lệch: BẮT BUỘC chấm điểm từ 0.0 đến 20.0 điểm. TUYỆT ĐỐI KHÔNG cho điểm cao.
            2. So sánh câu trả lời của ứng viên với ĐÁP ÁN CHUẨN & PHÂN HÓA THEO CẤP BẬC:
               - ỨNG VIÊN INTERN: Nắm được tóm tắt cốt lõi, hiểu đúng logic cơ bản, không vướng lỗi ngớ ngẩn: Chấm 70.0 đến 80.0 điểm.
               - ỨNG VIÊN FRESHER (ĐÒI HỎI KHẮT KHE HƠN): Phải bao quát được phân tích chi tiết, chủ động tránh các "Điểm bẫy hay sai" và nêu được ứng dụng code thực tế. Nếu Fresher vướng vào bẫy kỹ thuật hoặc trả lời hời hợt, CHỈ CHẤM TỐI ĐA 45.0 đến 60.0 điểm.
               - Trả lời xuất sắc, làm chủ kiến trúc và xử lý ngoại lệ: Chấm 85.0 đến 100.0 điểm.
            3. Đưa ra câu trả lời mẫu tối ưu đầy đủ, rõ ràng bằng tiếng Việt.
            4. Nếu câu trả lời xuất sắc (Score >= 85) và là câu hỏi chính, hãy đặt 1 câu hỏi phụ (followUpQuestion) đào sâu thêm. Nếu ứng viên không biết, đặt followUpQuestion là null.

            BẮT BUỘC trả về kết quả dưới định dạng JSON sau:
            {
              "score": 85.0,
              "feedback": "Nhận xét chi tiết đối chiếu với đáp án chuẩn...",
              "suggestedAnswer": "Câu trả lời gợi ý chuẩn xác...",
              "followUpQuestion": "Câu hỏi phụ đào sâu (hoặc null nếu không cần)"
            }
            """;

    public static final String GENERATE_FINAL_REPORT_PROMPT = """
            Bạn là Giám đốc Công nghệ (CTO) và Chuyên gia Đánh giá Nhân sự cấp cao.
            Hãy đọc toàn bộ lịch sử câu hỏi, câu trả lời, thời lượng và điểm số của ứng viên dưới đây cho vị trí: "%s" (Cấp bậc: "%s"):

            Điểm giám sát tác phong (Proctoring):
            - Điểm độ tập trung & hướng mắt (Focus Score): %.1f/100
            - Điểm trang phục & phong thái (Attire Score): %.1f/100

            Lịch sử buổi phỏng vấn:
            %s

            TIÊU CHÍ ĐÁNH GIÁ THEO CẤP BẬC (Intern vs Fresher):
            - CẤP BẬC INTERN: Đánh giá cao tiềm năng, nền tảng tư duy, tinh thần học hỏi. Đạt STRONG_HIRE nếu nắm vững cơ bản và giao tiếp tốt (Overall >= 80.0).
            - CẤP BẬC FRESHER (ĐÁNH GIÁ KHẮT KHE HƠN): Đánh giá năng lực sẵn sàng làm việc (Production-Ready). Đòi hỏi tính độc lập, tư duy giải quyết vấn đề, kinh nghiệm dự án thực tế. TUYỆT ĐỐI KHÔNG trao STRONG_HIRE nếu thiếu năng lực giải thích cơ chế và xử lý lỗi thực tế.

            Hãy tổng hợp và đưa ra báo cáo chi tiết dưới định dạng JSON sau (không kèm văn bản giải thích bên ngoài):
            {
              "overallScore": 82.5,
              "technicalScore": 85.0,
              "problemSolvingScore": 80.0,
              "communicationScore": 82.0,
              "confidenceScore": 80.0,
              "recommendation": "STRONG_HIRE | HIRE | TRAIN_MORE | NO_HIRE",
              "strengths": [
                "Điểm mạnh thứ nhất...",
                "Điểm mạnh thứ hai..."
              ],
              "weaknesses": [
                "Lỗ hổng kiến thức hoặc điểm cần cải thiện thứ nhất...",
                "Điểm cần cải thiện thứ hai..."
              ],
              "overallSummary": "Đoạn văn nhận xét tổng quát chuyên nghiệp về năng lực và thái độ của ứng viên.",
              "starBreakdown": [
                "Situation: Phân tích bối cảnh...",
                "Task: Phân tích cách ứng viên xác định bài toán...",
                "Action: Nhận xét hành động kỹ thuật thực tế...",
                "Result: Đánh giá kết quả đạt được..."
              ],
              "actionPlan": [
                "Bước 1: Ôn luyện thêm kiến thức về...",
                "Bước 2: Thực hành bài thi Quiz về...",
                "Bước 3: Luyện tập trả lời mạch lạc theo cấu trúc STAR"
              ]
            }
            """;
}
