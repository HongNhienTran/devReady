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
            1. Câu số 1 (Loại: WARM_UP): Chào hỏi nhẹ nhàng, mời ứng viên giới thiệu ngắn gọn về bản thân, học vấn và định hướng nghề nghiệp (chỉ hỏi giới thiệu bản thân thuần túy, không hỏi dự án ở câu này).
            2. Câu số 2 (Loại: TECHNICAL): Câu hỏi kỹ thuật nền tảng mức CƠ BẢN thứ 1 theo đúng vị trí và tech stack.
            3. Câu số 3 (Loại: TECHNICAL): Câu hỏi kỹ thuật nền tảng mức CƠ BẢN thứ 2.
            4. Câu số 4 (Loại: TECHNICAL): Câu hỏi kỹ thuật nền tảng mức CƠ BẢN thứ 3.
            5. Câu số 5 (Loại: TECHNICAL): Câu hỏi kỹ thuật nền tảng mức CƠ BẢN thứ 4.
            6. Câu số 6 (Loại: TECHNICAL): Câu hỏi kỹ thuật nền tảng mức CƠ BẢN thứ 5.
            7. Câu số 7 (Loại: SITUATIONAL): Đặt bài toán tình huống sự cố kỹ thuật thực tế DỰA TRÊN NGỮ CẢNH DỰ ÁN ứng viên đã từng tham gia trong CV.
            8. Câu số 8 (Loại: BEHAVIORAL): Câu hỏi tình huống ứng xử khi làm việc nhóm, giao tiếp hoặc xử lý deadline gấp theo chuẩn STAR.

            BẮT BUỘC trả về định dạng JSON thuần túy (không kèm bất kỳ văn bản giải thích nào bên ngoài):
            {
              "questions": [
                {
                  "orderIndex": 1,
                  "content": "Nội dung câu hỏi giới thiệu bản thân...",
                  "questionType": "WARM_UP",
                  "category": "Giới thiệu bản thân",
                  "expectedKeywords": "giới thiệu, học vấn, kinh nghiệm, định hướng"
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
                  "category": "Kiến thức nền tảng",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 4,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "TECHNICAL",
                  "category": "Kiến thức nền tảng",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 5,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "TECHNICAL",
                  "category": "Kiến thức nền tảng",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 6,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "TECHNICAL",
                  "category": "Kiến thức nền tảng",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 7,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "SITUATIONAL",
                  "category": "Tình huống thực tế",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 8,
                  "content": "Nội dung câu hỏi...",
                  "questionType": "BEHAVIORAL",
                  "category": "Hành vi STAR & Kỹ năng mềm",
                  "expectedKeywords": "từ khóa mong đợi"
                }
              ]
            }
            """;

    public static final String EVALUATE_ANSWER_PROMPT = """
            [NHANH - TỐI ƯU THỜI GIAN THỰC] Chấm điểm câu trả lời phỏng vấn:
            Vị trí: "%s", Cấp bậc: "%s"
            Câu hỏi: "%s"
            Câu trả lời của ứng viên: "%s"
            Loại câu hỏi: %s

            Quy tắc chấm điểm & rẽ nhánh câu hỏi:
            - Trả lời đúng, đủ ý, có phân tích: Chấm 70.0 - 95.0 điểm.
            - Trả lời ngắn (< 20 từ) hoặc sơ sài: Chấm 25.0 - 45.0 điểm.
            - Trả lời sai hoặc không biết: Chấm 0.0 - 20.0 điểm.
            - QUY CHẾ RẼ NHÁNH CÂU HỎI:
              + Nếu là câu Kỹ thuật nền tảng (TECHNICAL) và ứng viên trả lời xuất sắc (score >= 85.0): Đặt 1 câu hỏi nâng cao (followUpQuestion) đào sâu về bản chất/tối ưu/trường hợp biên; nếu score < 85.0 thì đặt null.
              + Nếu là câu Kỹ thuật nâng cao (FOLLOW_UP): Nếu ứng viên trả lời tốt (score >= 70.0): có thể hỏi sâu tiếp 1 câu nâng cao ngắn gọn; nếu score < 70.0: BẮT BUỘC đặt followUpQuestion: null để quay về câu kỹ thuật nền tảng.
              + Các loại câu khác (WARM_UP, SITUATIONAL, BEHAVIORAL): BẮT BUỘC đặt followUpQuestion: null.

            BẮT BUỘC chỉ trả về JSON ngắn gọn duy nhất (dưới 40 từ, không kèm giải thích ngoài):
            {
              "score": 75.0,
              "feedback": "Nhận xét ngắn gọn trong 1 câu...",
              "followUpQuestion": null
            }
            """;

    public static final String EVALUATE_ANSWER_WITH_GROUND_TRUTH_PROMPT = """
            [NHANH - TỐI ƯU THỜI GIAN THỰC] Chấm điểm câu trả lời đối chiếu với Barem:
            Vị trí: "%s", Cấp bậc: "%s"
            Câu hỏi: "%s"
            Câu trả lời ứng viên: "%s"
            Loại câu hỏi: %s
            Barem cốt lõi: %s

            Quy tắc chấm điểm & rẽ nhánh câu hỏi:
            - Khớp > 70%% ý cốt lõi: 75.0 - 95.0 điểm.
            - Khớp 30%% - 70%% ý: 50.0 - 70.0 điểm.
            - Trả lời dưới 25 từ hoặc sơ sài: 25.0 - 40.0 điểm.
            - Trả lời sai hoặc bỏ qua: 0.0 - 20.0 điểm.
            - QUY CHẾ RẼ NHÁNH CÂU HỎI:
              + Nếu là câu Kỹ thuật nền tảng (TECHNICAL) và ứng viên trả lời xuất sắc (score >= 85.0): Đặt 1 câu hỏi nâng cao (followUpQuestion) đào sâu về bản chất/tối ưu; nếu score < 85.0 đặt null.
              + Nếu là câu Kỹ thuật nâng cao (FOLLOW_UP): Nếu ứng viên trả lời tốt (score >= 70.0): có thể hỏi sâu tiếp; nếu score < 70.0: BẮT BUỘC đặt followUpQuestion: null để quay về câu kỹ thuật nền tảng.
              + Các loại câu khác (WARM_UP, SITUATIONAL, BEHAVIORAL): BẮT BUỘC đặt followUpQuestion: null.

            BẮT BUỘC chỉ trả về JSON ngắn gọn duy nhất (dưới 40 từ, không kèm giải thích ngoài):
            {
              "score": 75.0,
              "feedback": "Nhận xét ngắn gọn trong 1 câu...",
              "followUpQuestion": null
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

            QUY TẮC TÍNH ĐIỂM CHI TIẾT TỪNG PHẦN (WEIGHTED CALCULATION):
            1. technicalScore (0-100): Đánh giá riêng từ các câu hỏi kiến thức chuyên môn (TECHNICAL / WARM_UP). Nếu bỏ qua hoặc chưa trả lời -> điểm = 0.
            2. problemSolvingScore (0-100): Đánh giá năng lực xử lý sự cố thực tế từ câu hỏi tình huống (SITUATIONAL). Nếu bỏ qua hoặc chưa trả lời -> điểm = 0.
            3. communicationScore (0-100): Đánh giá kỹ năng lập luận, cấu trúc diễn đạt STAR từ câu hỏi hành vi (BEHAVIORAL). Nếu bỏ qua hoặc chưa trả lời -> điểm = 0.
            4. NẾU ỨNG VIÊN CHƯA TRẢ LỜI CÂU NÀO TRONG PHIÊN: BẮT BUỘC toàn bộ điểm = 0.0 và recommendation = "NO_HIRE". Tuyệt đối không tự bịa điểm.
            5. overallScore (0-100): BẮT BUỘC tính theo trung bình có trọng số, KHÔNG được lấy trực tiếp 100%% từ technicalScore:
               - Nếu có giám sát Video (Focus/Attire > 0): overallScore = technicalScore * 0.40 + problemSolvingScore * 0.25 + communicationScore * 0.20 + ((focusScore + attireScore) / 2) * 0.15
               - Nếu phỏng vấn Chat (Focus/Attire == 0): overallScore = technicalScore * 0.50 + problemSolvingScore * 0.30 + communicationScore * 0.20

            Hãy tổng hợp và đưa ra báo cáo chi tiết dưới định dạng JSON sau (không kèm văn bản giải thích bên ngoài):
            {
              "overallScore": 0.0,
              "technicalScore": 0.0,
              "problemSolvingScore": 0.0,
              "communicationScore": 0.0,
              "confidenceScore": 0.0,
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

    public static final String GENERATE_SCENARIO_BEHAVIORAL_PROMPT = """
            Dựa trên thông tin ứng viên:
            - Vị trí ứng tuyển: "%s"
            - Cấp bậc: "%s" (Intern/Fresher)
            - Kỹ năng & Tech Stack trong CV: "%s"
            - Dự án thực tế trong CV: "%s"

            Hãy suy luận và tạo ra chính xác 2 câu hỏi phỏng vấn ĐẶC TRÙNG THEO VỊ TRÍ, THỰC TẾ, CỤ THỂ và TUYỆT ĐỐI KHÔNG DÙNG CÂU HỎI MẪU CHUNG CHUNG:
            1. Câu 1 (Loại: SITUATIONAL - Xử lý sự cố kỹ thuật dựa trên ngữ cảnh dự án đã từng tham gia trong CV):
               - BẮT BUỘC ĐẶT CÂU HỎI DỰA TRÊN NGỮ CẢNH DỰ ÁN THỰC TẾ TRONG CV MÀ ỨNG VIÊN ĐÃ TỪNG THAM GIA: "%s". Câu hỏi phải mở đầu gắn liền với dự án này (Ví dụ: "Trong dự án [Tên dự án] bạn từng tham gia phát triển sử dụng [Tech stack], khi...").
               - NẾU LÀ FRONTEND: Đặt sự cố về layout shift (CLS), rò rỉ bộ nhớ (memory leak do unmounted components/event listeners), giật lag do re-render vô hạn, vỡ layout trên mobile/cross-browser, bundle size quá nặng làm chậm First Load, hoặc CORS/xử lý API fail trong dự án đó.
               - NẾU LÀ BACKEND: Đặt sự cố về deadlock cơ sở dữ liệu, slow query làm nghẽn connection pool, tràn bộ nhớ Heap (OutOfMemoryError), race condition khi nhiều request đồng thời, hoặc microservice cascading timeout trong dự án đó.
               - NẾU LÀ MOBILE: Đặt sự cố về crash app trên Android phân mảnh, memory footprint cao bị OS kill ngầm, frame drop / lag giật khi render FlatList/RecyclerView, hoặc mất mạng đột ngột khi đang sync dữ liệu offline trong dự án đó.
               - NẾU LÀ DEVOPS: Đặt sự cố Pod Kubernetes bị CrashLoopBackOff/OOMKilled, pipeline CI/CD fail giờ chót trước khi release, hoặc traffic spike làm sập hệ thống của dự án đó.
               - NẾU LÀ AI / DATA: Đặt sự cố về Out of Memory khi train/inference, inference latency quá cao trên production, data drift hoặc mô hình bị hallucination trong dự án đó.

            2. Câu 2 (Loại: BEHAVIORAL - Kỹ năng mềm, làm việc nhóm theo mô hình STAR):
               - Phải đặt tình huống làm việc nhóm THỰC TẾ, ĐẶC THÙ cho vị trí %s khi tương tác với các vai trò khác (như phối hợp giữa Frontend với Backend/UI-UX Designer, hoặc Backend với DevOps/Product Owner, v.v.).
               - Tình huống về bất đồng quan điểm kỹ thuật, tiếp nhận code review khắt khe, hoặc xử lý áp lực khi dự án bị trễ tiến độ. Yêu cầu ứng viên chia sẻ theo mô hình STAR (Situation, Task, Action, Result).

            BẮT BUỘC trả về định dạng JSON thuần túy (không kèm văn bản giải thích bên ngoài):
            {
              "questions": [
                {
                  "orderIndex": 1,
                  "content": "Nội dung câu hỏi tình huống xử lý sự cố cụ thể...",
                  "questionType": "SITUATIONAL",
                  "category": "Tên chủ đề sự cố cụ thể",
                  "expectedKeywords": "từ khóa mong đợi"
                },
                {
                  "orderIndex": 2,
                  "content": "Nội dung câu hỏi làm việc nhóm STAR...",
                  "questionType": "BEHAVIORAL",
                  "category": "Làm việc nhóm & Phối hợp kỹ thuật",
                  "expectedKeywords": "STAR, lắng nghe, phân tích, thống nhất giải pháp, kết quả"
                }
              ]
            }
            """;
}
