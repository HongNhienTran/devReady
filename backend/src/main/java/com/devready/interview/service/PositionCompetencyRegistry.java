package com.devready.interview.service;

import com.devready.common.enums.Position;
import com.devready.common.enums.InterviewModule;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class PositionCompetencyRegistry {

    private final Map<Position, Map<InterviewModule, List<String>>> internCompetencies = new EnumMap<>(Position.class);
    private final Map<Position, Map<InterviewModule, List<String>>> fresherCompetencies = new EnumMap<>(Position.class);

    public PositionCompetencyRegistry() {
        initInternCompetencies();
        initFresherCompetencies();
    }

    public List<String> getCompetencies(Position position, String level, InterviewModule module) {
        Position pos = position != null ? position : Position.BACKEND_DEVELOPER;
        boolean isIntern = level != null && level.toUpperCase().contains("INTERN");
        Map<InterviewModule, List<String>> moduleMap = isIntern
                ? internCompetencies.getOrDefault(pos, Collections.emptyMap())
                : fresherCompetencies.getOrDefault(pos, Collections.emptyMap());

        List<String> list = moduleMap.get(module);
        if (list != null && !list.isEmpty()) {
            return list;
        }

        // Fallback default competency
        return List.of(module.getDescription() + " cho vị trí " + pos.name() + " (" + (isIntern ? "INTERN" : "FRESHER") + ")");
    }

    public List<String> getAllTargetCompetencies(Position position, String level, Set<InterviewModule> enabledModules) {
        List<String> result = new ArrayList<>();
        if (enabledModules == null) return result;
        for (InterviewModule m : enabledModules) {
            result.addAll(getCompetencies(position, level, m));
        }
        return result;
    }

    private void initInternCompetencies() {
        for (Position p : Position.values()) {
            Map<InterviewModule, List<String>> map = new EnumMap<>(InterviewModule.class);
            switch (p) {
                case BACKEND_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "OOP, cấu trúc dữ liệu cơ bản, kiểu dữ liệu nguyên thủy vs tham chiếu",
                            "Nguyên lý cơ bản của RESTful API và giao thức HTTP",
                            "Cơ sở dữ liệu quan hệ, cú pháp SQL cơ bản (SELECT, JOIN, WHERE)"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Tư duy giải quyết bài toán xử lý chuỗi/mảng đơn giản",
                            "Hiểu độ phức tạp thời gian O(n) cơ bản"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu đoạn mã Java/Node/Python và dự đoán kết quả đầu ra"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Nhận diện lỗi NullPointerException/Reference Error và xử lý ngoại lệ cơ bản"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Cài đặt hàm thuật toán cơ bản, đảo ngược chuỗi hoặc lọc dữ liệu mảng"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Khái niệm Unit Test và viết test case kiểm tra biên đầu vào"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Trình bày đồ án môn học hoặc bài tập lớn backend đã tham gia"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Tinh thần tự học, cách tiếp cận tài liệu chính thống và khắc phục khó khăn khi làm bài tập"
                    ));
                }
                case FRONTEND_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "HTML5 Semantic, CSS Box Model, Flexbox, và JavaScript ES6 căn bản",
                            "DOM manipulation, cơ chế bất đồng bộ Promise/async-await",
                            "Component lifecycle và state cơ bản trong React/Vue"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Tư duy render dữ liệu danh sách động và xử lý form validation"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu đoạn mã JSX/CSS và dự đoán kết quả hiển thị trên trình duyệt"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Sử dụng Console/DevTools để phát hiện lỗi undefined props hoặc lỗi style bị ghi đè"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết component hiển thị danh sách đơn giản có tìm kiếm/lọc"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Khái niệm kiểm thử giao diện và viết assertion đơn giản"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Chia sẻ về giao diện đồ án hoặc website cá nhân đã xây dựng"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Cách cập nhật kiến thức CSS/JS mới và tiếp nhận góp ý chỉnh sửa UI"
                    ));
                }
                case FULLSTACK_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến trúc Client-Server, cách kết nối Frontend (fetch/axios) với Backend API",
                            "Cú pháp cơ bản của ngôn ngữ backend và JavaScript/TypeScript",
                            "CRUD cơ bản với CSDL quan hệ hoặc NoSQL"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Thiết kế luồng truyền dữ liệu từ form UI xuống database và phản hồi lỗi"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu endpoint API và component gọi API tương ứng"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Xử lý lỗi CORS, sai kiểu dữ liệu JSON giữa FE và BE"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Cài đặt một hàm xử lý dữ liệu trung gian giữa request và response"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kiểm thử tích hợp luồng API cơ bản bằng Postman"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Trình bày đồ án Fullstack cá nhân hoặc nhóm"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Kỹ năng cân bằng học hỏi giữa cả Frontend và Backend"
                    ));
                }
                case MOBILE_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Vòng đời Activity/ViewController hoặc Component trong Flutter/React Native",
                            "Quản lý state cơ bản và bố cục layout màn hình di động",
                            "Gọi REST API và hiển thị danh sách dạng List/RecyclerView"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Xử lý hiển thị trạng thái Loading, Empty và Error trên màn hình mobile"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu luồng chuyển màn hình (Navigation) và truyền tham số"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Đọc Logcat / Console để tìm nguyên nhân crash app phổ biến"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết hàm format dữ liệu hiển thị cho màn hình di động"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kiểm thử ứng dụng trên các kích thước màn hình thiết bị khác nhau"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Trình bày ứng dụng demo đồ án di động đã làm"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Kinh nghiệm tự cài đặt môi trường Android Studio/Xcode và học SDK di động"
                    ));
                }
                case DEVOPS_ENGINEER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Lệnh Linux cơ bản, quyền file, tiến trình và mạng cơ bản (IP, DNS, Port)",
                            "Khái niệm Container, Dockerfile cơ bản và Docker image",
                            "Khái niệm Git branching và CI/CD cơ bản"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Tư duy tự động hóa thao tác thủ công bằng Bash script đơn giản"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu Dockerfile hoặc file cấu hình YAML pipeline đơn giản"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Kiểm tra log container Docker khi container bị thoát (exited)"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết shell script đơn giản để kiểm tra tình trạng dịch vụ hoặc sao lưu file"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kiểm tra kết nối mạng bằng ping, curl, netstat"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Chia sẻ kinh nghiệm đóng gói đồ án môn học bằng Docker"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Cách tiếp cận công cụ DevOps mới và cẩn trọng khi thực thi lệnh hệ thống"
                    ));
                }
                case DATA_ENGINEER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "SQL truy vấn dữ liệu (JOIN, GROUP BY, HAVING, AGGREGATE)",
                            "Lập trình Python cơ bản với cấu trúc dữ liệu list, dict, pandas dataframe",
                            "Khái niệm ETL/ELT và các định dạng file dữ liệu (CSV, JSON, Parquet)"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Xử lý làm sạch dữ liệu khuyết thiếu hoặc dữ liệu trùng lặp"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu câu truy vấn SQL phức tạp hoặc hàm biến đổi dữ liệu Pandas"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Phát hiện lỗi ép kiểu dữ liệu (data type mismatch) khi import dữ liệu"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết hàm Python/SQL tổng hợp chỉ số thống kê từ dataset"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kiểm thử tính toàn vẹn và độ chính xác của số liệu sau biến đổi"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Trình bày bài tập phân tích dữ liệu hoặc pipeline nhỏ đã thực hiện"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Cách tra cứu tài liệu SQL/Python và kiên nhẫn khi xử lý dữ liệu thô"
                    ));
                }
                case AI_ENGINEER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến thức Python, NumPy, Ma trận và Đại số tuyến tính cơ bản",
                            "Khái niệm cơ bản về Supervised/Unsupervised Learning, Overfitting/Underfitting",
                            "Các metric đánh giá mô hình cơ bản: Accuracy, Precision, Recall, F1"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Chọn mô hình phù hợp cho bài toán phân loại nhị phân đơn giản"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu đoạn code train mô hình bằng Scikit-Learn hoặc PyTorch cơ bản"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Khắc phục lỗi kích thước ma trận (dimension mismatch) khi xử lý tensor"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết hàm tính toán metric hoặc tiền xử lý vector đặc trưng"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Chia tập train/test/val đúng chuẩn và tránh data leakage"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Đồ án môn học áp dụng machine learning hoặc deep learning cơ bản"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Khả năng đọc hiểu bài báo khoa học cơ bản và tìm hiểu thư viện AI mới"
                    ));
                }
                case QA_AUTOMATION -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Quy trình kiểm thử phần mềm cơ bản (STLC), phân biệt Manual vs Automation Test",
                            "Các mức độ kiểm thử: Unit, Integration, System, Acceptance",
                            "Nguyên tắc viết Test Case, Test Plan, và phân loại mức độ nghiêm trọng của Bug"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Thiết kế test cases cho chức năng Login có tính đến edge cases"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu đoạn script automation test (Selenium/Playwright/Cypress cơ bản)"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Điều tra nguyên nhân test case bị flaky hoặc không tìm thấy locator phần tử"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết script kiểm tra validation input bằng ngôn ngữ lập trình cơ bản"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kỹ thuật phân vùng tương đương (Equivalence Partitioning) và phân tích giá trị biên (BVA)"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Kinh nghiệm viết test case và báo cáo lỗi trong đồ án nhóm"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Sự tỉ mỉ, kiên nhẫn khi tái hiện lỗi và học hỏi công cụ automation mới"
                    ));
                }
            }
            internCompetencies.put(p, map);
        }
    }

    private void initFresherCompetencies() {
        for (Position p : Position.values()) {
            Map<InterviewModule, List<String>> map = new EnumMap<>(InterviewModule.class);
            switch (p) {
                case BACKEND_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến trúc Backend chuẩn, Clean Architecture/Layered Architecture, Dependency Injection",
                            "Thiết kế RESTful API chuẩn REST, phân trang, caching HTTP, Authentication/JWT",
                            "Thiết kế CSDL quan hệ chuẩn hóa (3NF), đánh Index tối ưu truy vấn SQL, Transaction & ACID"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Xử lý bài toán concurrency, race condition, hoặc thiết kế cache với Redis",
                            "Phân tích đánh đổi giữa tính nhất quán và hiệu năng (Consistency vs Latency)"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu luồng code đa tầng (Controller - Service - Repository), cơ chế Transactional"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Truy vết sự cố rò rỉ Connection Pool (HikariCP), Slow Query, Deadlock CSDL",
                            "Phân tích stack trace lỗi bất đồng bộ hoặc timeout trong microservices"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết service method xử lý nghiệp vụ thanh toán/đặt chỗ có kiểm tra điều kiện biên",
                            "Cài đặt thuật toán xử lý dữ liệu với độ phức tạp tối ưu O(n)"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Viết Unit Test và Integration Test với Mockito/JUnit/Testcontainers",
                            "Độ bao phủ kiểm thử (Code Coverage) và mock external API"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Phân tích kiến trúc dự án thực tế, các quyết định lựa chọn tech stack và giải quyết sự cố sản phẩm"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Kỹ năng làm việc nhóm theo mô hình STAR, tiếp thu code review khắt khe, chủ động giải quyết nợ kỹ thuật"
                    ));
                }
                case FRONTEND_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Cơ chế Rendering của Browser, Virtual DOM, React Fiber, Component Lifecycle & Hooks sâu sắc",
                            "TypeScript nâng cao (Generics, Type Guards, Discriminated Unions)",
                            "Quản lý Global State (Redux Toolkit, Zustand, Context API) và cơ chế Re-rendering tối ưu"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Tối ưu hiệu năng Core Web Vitals (LCP, FID, CLS), giảm Bundle Size",
                            "Chiến lược tải dữ liệu bất đồng bộ: Server-Side Rendering (SSR), SSG, Client hydration"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Phân tích custom hook phức tạp, nhận diện anti-pattern trong React state/effects"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Xử lý Memory Leak do unmounted event listeners, re-render vô hạn trong useEffect",
                            "Sửa lỗi layout shift và cross-browser compatibility bằng DevTools Profiler"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Cài đặt custom hook debounce/throttle hoặc virtualized list cho dữ liệu lớn"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Viết Unit/Component Test bằng Jest và React Testing Library cho tương tác người dùng"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Trình bày kiến trúc Frontend dự án thực chiến, giải pháp xử lý state phức tạp và tích hợp API"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Giao tiếp phối hợp chặt chẽ với Backend/Designers (STAR), chủ động cải tiến trải nghiệm người dùng"
                    ));
                }
                case FULLSTACK_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến trúc toàn diện ứng dụng Web: API Contract, SSR vs SPA, Session/Cookie vs JWT Token",
                            "Thành thạo cả ngôn ngữ Backend và Frontend hiện đại (TypeScript, React/Next.js + Node/Java/Python)",
                            "Thiết kế CSDL tối ưu kết hợp ORM và raw SQL hiệu quả"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Thiết kế hệ thống upload file dung lượng lớn an toàn từ giao diện tới cloud storage",
                            "Xử lý bất đồng bộ, webhook hoặc gửi email/thông báo real-time với WebSockets"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu toàn bộ luồng request từ Frontend Form -> API Gateway -> Service -> Database"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Cô lập sự cố lỗi xảy ra ở tầng Frontend, tầng Backend hay tầng Database",
                            "Xử lý lỗi lệch timezone, định dạng datetime và encoding UTF-8"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết trọn vẹn một tính năng nhỏ từ data validation, service logic đến API contract"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Chiến lược End-to-End Test (E2E) và kiểm thử hợp đồng API (API contract testing)"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Kinh nghiệm triển khai sản phẩm thực tế, quản lý source code và quy trình release"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Khả năng đa nhiệm, giải quyết sự cố độc lập và tinh thần chịu trách nhiệm cao về sản phẩm"
                    ));
                }
                case MOBILE_DEVELOPER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến trúc Mobile hiện đại: MVVM, Clean Architecture, BLoC (Flutter) hoặc Redux (React Native)",
                            "Cơ chế quản lý luồng Main Thread / Background Thread và tối ưu khung hình 60 FPS",
                            "Lưu trữ dữ liệu offline (Room, SQLite, Hive) và cơ chế đồng bộ dữ liệu hai chiều"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Tối ưu mức tiêu thụ pin, hạn chế bộ nhớ chiếm dụng (Memory Footprint)",
                            "Xử lý mất kết nối mạng đột ngột (Offline Mode) và phục hồi trạng thái ứng dụng"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Phân tích đoạn mã quản lý state phức tạp và xử lý background task / push notification"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Debug hiện tượng rò rỉ bộ nhớ (Memory Leak) bằng Memory Profiler / LeakCanary",
                            "Điều tra crash app phân mảnh trên các phiên bản OS khác nhau"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết class xử lý caching dữ liệu offline có giới hạn kích thước"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Viết Unit Test cho ViewModel/Business Logic và UI Test tự động"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Chia sẻ kinh nghiệm phát triển ứng dụng di động đã publish lên Google Play/App Store hoặc dự án thực tế"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Thích nghi nhanh khi OS nâng cấp phiên bản mới, tuân thủ hướng dẫn thiết kế Human Interface / Material"
                    ));
                }
                case DEVOPS_ENGINEER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Quản trị Linux nâng cao, Networking (TCP/IP, Subnet, Load Balancer, Ingress, TLS/SSL)",
                            "Kubernetes Core: Pod, Deployment, Service, ConfigMap, Ingress Controller",
                            "Infrastructure as Code (Terraform) và CI/CD Automation (GitLab CI, GitHub Actions)"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Thiết kế Zero-Downtime Deployment (Blue-Green / Canary) và chiến lược sao lưu phục hồi thảm họa (DR)",
                            "Giám sát hệ thống (Monitoring & Observability) với Prometheus, Grafana, ELK/Loki"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu Kubernetes Manifests, Helm Charts và Terraform scripts phức tạp"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Xử lý sự cố Pod bị CrashLoopBackOff, OOMKilled, lỗi NetworkPolicy và sự cố disk pressure",
                            "Điều tra lỗi nghẽn pipeline build hoặc rò rỉ secret credentials"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết script tự động hóa bằng Python/Bash kiểm tra health check và cảnh báo qua Telegram/Slack"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kiểm thử bảo mật container (vulnerability scanning) và stress test tải mạng"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Kinh nghiệm xây dựng và vận hành hạ tầng production, ứng phó sự cố khẩn cấp (Incident Management)"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Kỹ năng phối hợp văn hóa DevOps giữa Dev và Ops theo chuẩn STAR, quy trình Post-mortem bài học sau sự cố"
                    ));
                }
                case DATA_ENGINEER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến trúc Data Warehouse (Star Schema, Snowflake), Data Lake, Data Lakehouse",
                            "SQL nâng cao (Window Functions, CTE, Partitioning, Indexing tối ưu)",
                            "Xử lý dữ liệu phân tán (Apache Spark, PySpark) và Orchestration (Apache Airflow)"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Xử lý Data Skew trong Spark, tối ưu thời gian chạy pipeline dữ liệu lớn hàng chục triệu bản ghi",
                            "Chiến lược kiểm soát dữ liệu đến muộn (Late-arriving data) và xử lý Idempotency trong ETL"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Phân tích Spark execution plan (Physical/Logical Plan), DAG của Airflow"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Điều tra nguyên nhân Spark OOM (Java heap space / overhead), pipeline bị deadlock hoặc failed stage",
                            "Phát hiện lỗi suy giảm chất lượng dữ liệu (Data Quality issues) và data schema drift"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết code PySpark / SQL tổng hợp số liệu thời gian thực hoặc cửa sổ trượt (sliding window)"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kiểm thử tính toàn vẹn dữ liệu tự động với Great Expectations hoặc dbt tests"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Trình bày pipeline dữ liệu hoàn chỉnh đã xây dựng, số lượng dữ liệu và các thách thức đã xử lý"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Khả năng cộng tác với Data Analysts và Data Scientists, tinh thần trách nhiệm bảo vệ dữ liệu nhạy cảm"
                    ));
                }
                case AI_ENGINEER -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Kiến trúc Deep Learning hiện đại: CNN, RNN/LSTM, Transformer Architecture & Attention Mechanism",
                            "Kỹ thuật Fine-tuning, RAG (Retrieval-Augmented Generation), Vector Database (Pinecone, Chroma)",
                            "Quy trình MLOps: Quản lý vòng đời mô hình, Versioning (MLflow, DVC), Model Serving (FastAPI, Triton)"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Tối ưu Inference Latency: Model Quantization (INT8/FP16), Pruning, Batching, Caching embedding",
                            "Xử lý hiện tượng Hallucination trong LLM và cân bằng Precision/Recall trong bài toán thực tế"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu code pipeline RAG nâng cao (chunking, hybrid search, re-ranking) hoặc custom training loop PyTorch"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Xử lý lỗi CUDA Out of Memory (OOM) trong quá trình huấn luyện hoặc phục vụ mô hình",
                            "Phát hiện và xử lý hiện tượng Data Drift / Concept Drift trên production"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết module trích xuất đặc trưng và tính độ tương đồng cosine giữa các vector embeddings"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Đánh giá mô hình LLM với benchmark chuẩn (RAGAS, BLEU, ROUGE) và kiểm thử bias"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Dự án ứng dụng AI/LLM thực tế đã phát triển, phương án triển khai và số liệu hiệu năng đạt được"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Tốc độ nắm bắt các mô hình và kỹ thuật AI mới ra mắt hàng tuần, tinh thần trách nhiệm về AI an toàn"
                    ));
                }
                case QA_AUTOMATION -> {
                    map.put(InterviewModule.FUNDAMENTALS, List.of(
                            "Thiết kế Test Automation Framework: Page Object Model (POM), BDD (Cucumber), Data-Driven Testing",
                            "Tự động hóa kiểm thử API (RestAssured, Postman Newman) và Web/Mobile (Selenium, Playwright, Appium)",
                            "Tích hợp Automation Test vào quy trình CI/CD Pipeline và quản lý báo cáo tự động (Allure Report)"
                    ));
                    map.put(InterviewModule.PROBLEM_SOLVING, List.of(
                            "Chiến lược xử lý Flaky Tests và tối ưu thời gian thực thi test suites bằng chạy song song (Parallel execution)",
                            "Thiết kế dữ liệu kiểm thử (Test Data Management) độc lập, tự dọn dẹp sau khi chạy test"
                    ));
                    map.put(InterviewModule.CODE_READING, List.of(
                            "Đọc hiểu cấu trúc Automation Framework, các Base Classes, Wait strategies và Custom Assertions"
                    ));
                    map.put(InterviewModule.DEBUGGING, List.of(
                            "Phân tích lỗi Timeout, StaleElementReferenceException, NoSuchElementException khi DOM thay đổi động",
                            "Truy vết nguyên nhân API test fail do môi trường dữ liệu hay do lỗi logic code của Dev"
                    ));
                    map.put(InterviewModule.CODING, List.of(
                            "Viết một Page Object class và kịch bản test hoàn chỉnh có assertions rõ ràng"
                    ));
                    map.put(InterviewModule.TESTING, List.of(
                            "Kỹ thuật kiểm thử hồi quy (Regression Testing), Smoke Test, và phân tích độ bao phủ rủi ro (Risk-based testing)"
                    ));
                    map.put(InterviewModule.PROJECT_EXPERIENCE, List.of(
                            "Kinh nghiệm xây dựng framework tự động từ đầu hoặc mở rộng test coverage trong dự án thực tế"
                    ));
                    map.put(InterviewModule.LEARNING_OWNERSHIP, List.of(
                            "Kỹ năng phản hồi lỗi mang tính xây dựng cho Developers, phối hợp theo chuẩn STAR để nâng cao chất lượng chung"
                    ));
                }
            }
            fresherCompetencies.put(p, map);
        }
    }
}
