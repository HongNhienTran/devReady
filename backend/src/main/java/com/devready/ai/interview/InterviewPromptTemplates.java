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

            QUY TẮC CHẤM ĐIỂM CHẶT CHẼ, CÔNG TÂM & PHẠT NẶNG CÂU TRẢ LỜI NGẮN / SƠ SÀI:
            1. ĐÁNH GIÁ ĐỘ DÀI & ĐỘ SÂU (BẮT BUỘC TUÂN THỦ):
               - NẾU CÂU TRẢ LỜI QUÁ NGẮN (< 20 từ, chỉ 1-2 câu ngắn cụt ngủn) HOẶC SƠ SÀI:
                 Dù có nêu đúng tên từ khóa hay định nghĩa bề nổi, ĐIỂM TỐI ĐA CHỈ ĐƯỢC 25.0 ĐẾN 40.0 ĐIỂM (Không được cho điểm trung bình hoặc khá).
                 Phải nhận xét rõ: "Câu trả lời quá ngắn và sơ sài, chỉ nêu tên công nghệ mà chưa giải thích bản chất, nguyên lý hoạt động hay cách ứng dụng thực tế."
               - NẾU KHÔNG BIẾT / TRẢ LỜI SAI HOẶC BỎ QUA ("em chưa biết", "không rõ", "bỏ qua",...): BẮT BUỘC chấm từ 0.0 đến 20.0 điểm.
               - NẾU CÂU TRẢ LỜI TỪ 20 - 45 TỪ: Nếu chỉ nêu lý thuyết đại cương, thiếu phân tích nguyên lý: Chấm từ 45.0 đến 60.0 điểm.
            2. PHÂN HÓA ĐỘ KHÓ THEO CẤP BẬC:
               - ĐỐI VỚI CẤP BẬC INTERN: Để đạt >= 70.0 điểm, phải giải thích được bản chất (What & Why), hiểu đúng logic cơ bản và có ví dụ minh họa.
               - ĐỐI VỚI CẤP BẬC FRESHER (ĐÒI HỎI KHẮT KHE): Không chấp nhận định nghĩa suông. BẮT BUỘC phải hiểu cơ chế hoạt động bên dưới (How it works under the hood), cách xử lý lỗi và ứng dụng trong dự án. Nếu chỉ trả lời lý thuyết bề nổi, CHỈ CHẤM TỐI ĐA 45.0 đến 55.0 điểm. Để đạt >= 80.0 điểm, Fresher phải có phân tích sâu hoặc ví dụ thực tế.
            3. NẾU TRẢ LỜI XUẤT SẮC (85.0 - 100.0 điểm): Trả lời đầy đủ, mạch lạc, phân tích đa chiều (ưu/nhược điểm, tối ưu hiệu năng, trường hợp biên).
            4. CƠ CHẾ HỎI XOÁY ĐÁP XOAY (Follow-up Question): Nếu câu hỏi này là câu hỏi chính và ứng viên trả lời tốt (Score >= 80), hãy sinh 1 câu hỏi phụ đào sâu. Nếu ứng viên trả lời ngắn hoặc không biết, đặt followUpQuestion là null.

            BẮT BUỘC trả về kết quả dưới định dạng JSON sau (không kèm văn bản giải thích bên ngoài):
            {
              "score": 40.0,
              "feedback": "Nhận xét chi tiết chỉ rõ điểm thiếu sót...",
              "suggestedAnswer": "Mẫu câu trả lời gợi ý chuẩn xác và đầy đủ...",
              "followUpQuestion": "Câu hỏi phụ đào sâu (hoặc null nếu không cần)"
            }
            """;

    public static final String EVALUATE_ANSWER_WITH_GROUND_TRUTH_PROMPT = """
            Hãy đánh giá câu trả lời của ứng viên dựa trên ĐỐI CHIẾU VỚI ĐÁP ÁN CHUẨN KỸ THUẬT (Ground Truth) dưới đây:

            Vị trí ứng tuyển: "%s"
            Cấp bậc mục tiêu: "%s" (Intern/Fresher)
            Câu hỏi phỏng vấn: "%s"
            Câu trả lời của ứng viên: "%s"
            Loại câu hỏi: %s

            ĐÁP ÁN CHUẨN & BAREM ĐỐI SOÁT TỪ CHUYÊN GIA:
            - Từ khóa & Tóm tắt cốt lõi: %s
            - Phân tích chi tiết & Các điểm bẫy hay sai: %s
            - Code mẫu minh họa: %s

            QUY TẮC ĐỐI SOÁT BAREM & PHẠT NẶNG CÂU TRẢ LỜI SƠ SÀI:
            1. PHẠT CÂU TRẢ LỜI NGẮN / HỜI HỢT / THIẾU Ý:
               - Nếu câu trả lời dưới 25 từ, chỉ nêu lặp lại từ khóa mà không trình bày được các luận điểm trong Đáp án chuẩn: CHỈ CHẤM TỐI ĐA 25.0 ĐẾN 40.0 ĐIỂM. TUYỆT ĐỐI KHÔNG nhân nhượng cho điểm cao khi câu trả lời cụt lủn.
               - Nếu ứng viên trả lời sai lệch, nói "không biết", "chưa học", "bỏ qua": Chấm từ 0.0 đến 20.0 điểm.
            2. ĐỐI SOÁT VỚI ĐÁP ÁN CHUẨN (ĐỘ PHỦ Ý CHÍNH):
               - Trả lời được dưới 30%% các ý chính của Đáp án chuẩn: Chấm 30.0 - 45.0 điểm.
               - Trả lời được 30%% - 60%% các ý chính: Chấm 50.0 - 65.0 điểm.
               - Trả lời được 60%% - 80%% các ý chính, hiểu đúng nguyên lý: Chấm 70.0 - 80.0 điểm.
               - Trả lời bao quát trên 80%% ý chính, tránh được các điểm bẫy và có ví dụ thực tế: Chấm 85.0 - 100.0 điểm.
            3. PHÂN HÓA THEO CẤP BẬC:
               - INTERN: Nắm chắc khái niệm cốt lõi, không sai cơ bản -> 70.0 - 75.0 điểm.
               - FRESHER: Đòi hỏi phải nêu được cơ chế vận hành bên dưới (Under the hood) và cách xử lý lỗi thực tế. Nếu Fresher trả lời sơ sài -> Bắt buộc trừ thêm 15 điểm.
            4. Đưa ra nhận xét chi tiết bằng tiếng Việt chỉ rõ ứng viên đã trả lời được ý nào và còn thiếu những luận điểm quan trọng nào so với Đáp án chuẩn.

            BẮT BUỘC trả về kết quả dưới định dạng JSON sau:
            {
              "score": 45.0,
              "feedback": "Nhận xét chi tiết đối chiếu với đáp án chuẩn, chỉ rõ các ý còn thiếu...",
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

            QUY TẮC TÍNH ĐIỂM CHI TIẾT TỪNG PHẦN (WEIGHTED CALCULATION):
            1. technicalScore (0-100): Đánh giá riêng từ các câu hỏi kiến thức chuyên môn (TECHNICAL / WARM_UP).
            2. problemSolvingScore (0-100): Đánh giá năng lực xử lý sự cố thực tế từ câu hỏi tình huống (SITUATIONAL). Nếu ứng viên không giải quyết được hoặc bỏ qua -> điểm < 40.
            3. communicationScore (0-100): Đánh giá kỹ năng lập luận, cấu trúc diễn đạt STAR và làm việc nhóm từ câu hỏi hành vi (BEHAVIORAL). TUYỆT ĐỐI KHÔNG tự nâng điểm nếu ứng viên trả lời cụt ngủn hoặc bỏ qua.
            4. overallScore (0-100): BẮT BUỘC tính theo trung bình có trọng số, KHÔNG được lấy trực tiếp 100%% từ technicalScore:
               - Nếu có giám sát Video (Focus/Attire > 0): overallScore = technicalScore * 0.40 + problemSolvingScore * 0.25 + communicationScore * 0.20 + ((focusScore + attireScore) / 2) * 0.15
               - Nếu phỏng vấn Chat (Focus/Attire == 0): overallScore = technicalScore * 0.50 + problemSolvingScore * 0.30 + communicationScore * 0.20

            Hãy tổng hợp và đưa ra báo cáo chi tiết dưới định dạng JSON sau (không kèm văn bản giải thích bên ngoài):
            {
              "overallScore": 72.5,
              "technicalScore": 75.0,
              "problemSolvingScore": 70.0,
              "communicationScore": 70.0,
              "confidenceScore": 72.0,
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
            1. Câu 1 (Loại: SITUATIONAL - Xử lý sự cố kỹ thuật thực tế):
               - Phải đặt một bài toán sự cố kỹ thuật ĐẶC THÙ của vị trí %s và gắn liền với tech stack / dự án của ứng viên.
               - NẾU LÀ FRONTEND: Đặt sự cố về layout shift (CLS), rò rỉ bộ nhớ (memory leak do unmounted components/event listeners), giật lag do re-render vô hạn, vỡ layout trên mobile/cross-browser, bundle size quá nặng làm chậm First Load, hoặc CORS/xử lý API fail.
               - NẾU LÀ BACKEND: Đặt sự cố về deadlock cơ sở dữ liệu, slow query làm nghẽn connection pool, tràn bộ nhớ Heap (OutOfMemoryError), race condition khi nhiều request đồng thời, hoặc microservice cascading timeout.
               - NẾU LÀ MOBILE: Đặt sự cố về crash app trên Android phân mảnh, memory footprint cao bị OS kill ngầm, frame drop / lag giật khi render FlatList/RecyclerView, hoặc mất mạng đột ngột khi đang sync dữ liệu offline.
               - NẾU LÀ DEVOPS: Đặt sự cố Pod Kubernetes bị CrashLoopBackOff/OOMKilled, pipeline CI/CD fail giờ chót trước khi release, hoặc traffic spike làm sập hệ thống.
               - NẾU LÀ AI / DATA: Đặt sự cố về Out of Memory khi train/inference, inference latency quá cao trên production, data drift hoặc mô hình bị hallucination.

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
