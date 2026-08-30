-- =========================================================================
-- V8__enhance_flashcard_schema_and_seed_data.sql
-- Bổ sung trường và tạo Seed Data cho Phân hệ Học tập Flashcards
-- =========================================================================

-- 1. Bổ sung các cột mở rộng cho bảng FLASHCARD_SETS
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS technology VARCHAR(100);
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS level VARCHAR(50) DEFAULT 'ALL';
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS target_position VARCHAR(50) DEFAULT 'ALL';
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE flashcard_sets ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Bổ sung các cột mở rộng cho bảng FLASHCARDS
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS code_example TEXT;
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0;
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Tạo chỉ mục tối ưu truy vấn danh sách Flashcard
CREATE INDEX IF NOT EXISTS idx_flashcard_sets_technology ON flashcard_sets(technology);
CREATE INDEX IF NOT EXISTS idx_flashcard_sets_level ON flashcard_sets(level);
CREATE INDEX IF NOT EXISTS idx_flashcard_sets_target_pos ON flashcard_sets(target_position);
CREATE INDEX IF NOT EXISTS idx_flashcards_set_id ON flashcards(set_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_attempts_candidate ON flashcard_attempts(candidate_id);

-- =========================================================================
-- 4. SEED DATA: 6 BỘ FLASHCARD MẪU CHUẨN KÈM THẺ CHI TIẾT
-- =========================================================================

-- BỘ 1: JavaScript ES6+ & Async/Await (Frontend / Fullstack)
INSERT INTO flashcard_sets (id, title, topic, technology, level, target_position)
VALUES 
('11111111-1111-1111-1111-111111111111', 'Cú pháp & Phương thức JavaScript ES6+', 'JavaScript', 'JavaScript', 'INTERN', 'FRONTEND_DEVELOPER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, code_example, sort_order)
VALUES
('11111111-1111-1111-1111-000000000001', '11111111-1111-1111-1111-111111111111', 'Closure trong JavaScript là gì?', 'Closure là một hàm có khả năng ghi nhớ và truy cập vào các biến thuộc phạm vi cha (lexical scope) của nó, ngay cả khi hàm cha đã thực thi xong và thoát khỏi call stack.', 'function createCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst counter = createCounter();\nconsole.log(counter()); // 1', 1),
('11111111-1111-1111-1111-000000000002', '11111111-1111-1111-1111-111111111111', 'Sự khác biệt giữa var, let và const?', 'var có function scope và bị hoisting (gán undefined). let và const có block scope {}, nằm trong Temporal Dead Zone (TDZ) trước khi khai báo. const không thể gán lại giá trị định danh.', 'let a = 10;\na = 20; // Hợp lệ\nconst b = 30;\n// b = 40; // TypeError', 2),
('11111111-1111-1111-1111-000000000003', '11111111-1111-1111-1111-111111111111', 'Event Loop & Microtask vs Macrotask?', 'Event Loop điều phối các tác vụ bất đồng bộ. Microtasks (Promise.then, queueMicrotask) luôn được ưu tiên xử lý sạch trước khi chuyển sang Macrotasks (setTimeout, setInterval, I/O).', 'console.log("1");\nsetTimeout(() => console.log("2"), 0);\nPromise.resolve().then(() => console.log("3"));\nconsole.log("4");\n// Thứ tự log: 1, 4, 3, 2', 3),
('11111111-1111-1111-1111-000000000004', '11111111-1111-1111-1111-111111111111', 'Arrow Function khác Regular Function điểm nào?', 'Arrow Function không có từ khóa `this` riêng (kế thừa `this` từ ngữ cảnh xung quanh), không có đối tượng `arguments`, không thể dùng làm Constructor (`new`) và không có prototype.', 'const obj = {\n  name: "Devie",\n  greet: () => console.log(this.name) // undefined\n};', 4),
('11111111-1111-1111-1111-000000000005', '11111111-1111-1111-1111-111111111111', 'Promise.all vs Promise.allSettled?', 'Promise.all sẽ reject ngay lập tức nếu có 1 promise lỗi (Fail-fast). Promise.allSettled đợi tất cả hoàn thành (fulfilled hoặc rejected) và trả về mảng trạng thái kết quả.', 'const results = await Promise.allSettled([\n  fetch("/api/user"),\n  fetch("/api/orders")\n]);', 5)
ON CONFLICT (id) DO NOTHING;

-- BỘ 2: React Hooks & Performance Optimization (Frontend)
INSERT INTO flashcard_sets (id, title, topic, technology, level, target_position)
VALUES 
('22222222-2222-2222-2222-222222222222', 'React Hooks & Tối Ưu Render', 'React', 'React', 'JUNIOR', 'FRONTEND_DEVELOPER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, code_example, sort_order)
VALUES
('22222222-2222-2222-2222-000000000001', '22222222-2222-2222-2222-222222222222', 'useEffect vs useLayoutEffect?', 'useEffect chạy bất đồng bộ sau khi browser hoàn tất painting màn hình (tránh chặn UI). useLayoutEffect chạy đồng bộ ngay sau khi DOM được cập nhật nhưng trước khi browser vẽ (thích hợp đo lường kích thước DOM để tránh giật giao diện).', 'useLayoutEffect(() => {\n  const { height } = ref.current.getBoundingClientRect();\n  setHeight(height);\n}, []);', 1),
('22222222-2222-2222-2222-000000000002', '22222222-2222-2222-2222-222222222222', 'useMemo vs useCallback?', 'useMemo lưu lại kết quả tính toán phức tạp (memoized value). useCallback lưu lại tham chiếu hàm (memoized callback) để tránh tạo mới hàm khi component re-render, hạn chế re-render component con.', 'const memoizedValue = useMemo(() => computeHeavy(a, b), [a, b]);\nconst handleClick = useCallback(() => doSomething(a), [a]);', 2),
('22222222-2222-2222-2222-000000000003', '22222222-2222-2222-2222-222222222222', 'Cơ chế Reconciliation và Virtual DOM trong React?', 'React dùng Virtual DOM biểu diễn cây UI trong bộ nhớ. Khi state thay đổi, React so sánh Virtual DOM mới và cũ bằng thuật toán Diffing (Reconciliation) với độ phức tạp O(n) để cập nhật tối thiểu lên Real DOM.', '// React so sánh theo key và component type\n<li key={item.id}>{item.name}</li>', 3),
('22222222-2222-2222-2222-000000000004', '22222222-2222-2222-2222-222222222222', 'React.memo hoạt động như thế nào?', 'React.memo là một Higher-Order Component dùng để bọc component con. Nó thực hiện shallow comparison (so sánh nông) các props. Nếu props không đổi, component con sẽ không bị re-render khi component cha re-render.', 'export const MyComponent = React.memo(({ title }) => {\n  return <h2>{title}</h2>;\n});', 4),
('22222222-2222-2222-2222-000000000005', '22222222-2222-2222-2222-222222222222', 'Custom Hook là gì và quy tắc đặt tên?', 'Custom Hook là hàm JavaScript bắt đầu bằng tiền tố `use`, có thể gọi các hook khác của React. Cho phép tái sử dụng logic xử lý state giữa nhiều component mà không cần thay đổi cấu trúc cây component.', 'function useDebounce(value, delay) {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const handler = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(handler);\n  }, [value, delay]);\n  return debounced;\n}', 5)
ON CONFLICT (id) DO NOTHING;

-- BỘ 3: Java Core & OOP (Backend)
INSERT INTO flashcard_sets (id, title, topic, technology, level, target_position)
VALUES 
('33333333-3333-3333-3333-333333333333', 'Java Core & Kiến Trúc OOP Chuyên Sâu', 'Java', 'Java', 'INTERN', 'BACKEND_DEVELOPER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, code_example, sort_order)
VALUES
('33333333-3333-3333-3333-000000000001', '33333333-3333-3333-3333-333333333333', '4 Tính chất cốt lõi của Lập trình hướng đối tượng (OOP)?', '1. Đóng gói (Encapsulation): Che giấu thông tin nội bộ qua private/getter/setter. 2. Kế thừa (Inheritance): Tái sử dụng code qua extends. 3. Đa hình (Polymorphism): Ghi đè (Override) và Nạp chồng (Overload). 4. Trừu tượng (Abstraction): Ẩn hiện thực chi tiết qua Abstract class và Interface.', 'public interface PaymentService {\n  void processPayment(BigDecimal amount);\n}', 1),
('33333333-3333-3333-3333-000000000002', '33333333-3333-3333-3333-333333333333', 'HashMap hoạt động bên trong như thế nào trong Java 8+?', 'HashMap sử dụng mảng các Node (buckets) dựa trên hashCode(). Khi xảy ra đụng độ (Collision), các phần tử được lưu dưới dạng LinkedList. Từ Java 8, nếu bucket có hơn 8 phần tử, nó chuyển đổi thành Cây Đỏ Đen (Red-Black Tree) để tối ưu tìm kiếm từ O(n) xuống O(log n).', 'Map<String, Integer> map = new HashMap<>();\nmap.put("Java", 21); // hash(key) & (n-1)', 2),
('33333333-3333-3333-3333-000000000003', '33333333-3333-3333-3333-333333333333', 'String vs StringBuilder vs StringBuffer?', 'String là Immutable (bất biến, lưu trong String Pool). StringBuilder là Mutable, nhanh nhưng không Thread-safe. StringBuffer là Mutable, các method đều có `synchronized` nên Thread-safe nhưng chậm hơn.', 'StringBuilder sb = new StringBuilder();\nsb.append("devReady").append(" 2026");\nString result = sb.toString();', 3),
('33333333-3333-3333-3333-000000000004', '33333333-3333-3333-3333-333333333333', 'Garbage Collection (GC) và phân vùng bộ nhớ JVM?', 'JVM chia Heap thành 2 vùng chính: Young Generation (Eden, S0, S1 dành cho object mới sinh - Minor GC thu gom nhanh) và Old Generation (dành cho object sống lâu qua nhiều chu kỳ - Major GC/Full GC).', '// System.gc() chỉ là gợi ý, không đảm bảo GC chạy ngay lập tức.', 4),
('33333333-3333-3333-3333-000000000005', '33333333-3333-3333-3333-333333333333', 'Record trong Java 16+ là gì?', 'Record là một tính năng đặc biệt của Java giúp tạo ra các Class bất biến (Immutable Data Carriers) một cách ngắn gọn, tự động sinh constructor, getters (không tiền tố get), equals(), hashCode() và toString().', 'public record CandidateDto(UUID id, String fullName, String email) {}', 5)
ON CONFLICT (id) DO NOTHING;

-- BỘ 4: Spring Boot & Microservices Backend
INSERT INTO flashcard_sets (id, title, topic, technology, level, target_position)
VALUES 
('44444444-4444-4444-4444-444444444444', 'Spring Boot 3 & Microservices Architecture', 'Spring Boot', 'Spring Boot', 'JUNIOR', 'BACKEND_DEVELOPER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, code_example, sort_order)
VALUES
('44444444-4444-4444-4444-000000000001', '44444444-4444-4444-4444-444444444444', 'IoC (Inversion of Control) và DI (Dependency Injection)?', 'IoC là nguyên lý chuyển giao quyền khởi tạo và quản lý vòng đời đối tượng cho Spring Container (ApplicationContext). DI là mẫu thiết kế cụ thể thực hiện IoC (thông qua Constructor Injection, Setter Injection hoặc Field Injection). Khuyên dùng Constructor Injection.', '@Service\n@RequiredArgsConstructor\npublic class UserService {\n  private final UserRepository userRepository;\n}', 1),
('44444444-4444-4444-4444-000000000002', '44444444-4444-4444-4444-444444444444', 'Spring Bean Lifecycle (Vòng đời của Bean)?', '1. Khởi tạo đối tượng (Instantiate) -> 2. Populate Properties (Inject Dependencies) -> 3. BeanNameAware / BeanFactoryAware -> 4. BeanPostProcessor (Before Init) -> 5. @PostConstruct / InitializingBean -> 6. Sẵn sàng sử dụng -> 7. @PreDestroy / DisposableBean khi shutdown.', '@PostConstruct\npublic void init() {\n  log.info("Service initialized!");\n}', 2),
('44444444-4444-4444-4444-000000000003', '44444444-4444-4444-4444-444444444444', '@Transactional hoạt động dựa trên cơ chế gì?', '@Transactional hoạt động dựa trên Spring AOP Proxy. Mặc định chỉ rollback khi gặp Unchecked Exception (RuntimeException hoặc Error). Nếu gọi method nội bộ trong cùng 1 class (Self-invocation) thì Proxy bị bỏ qua và transaction không có hiệu lực.', '@Transactional(rollbackFor = Exception.class)\npublic void transferMoney() {\n  // Database transactions\n}', 3),
('44444444-4444-4444-4444-000000000004', '44444444-4444-4444-4444-444444444444', 'Sự khác biệt giữa @Controller và @RestController?', '@Controller trả về View Template (JSP, Thymeleaf). @RestController là sự kết hợp của @Controller và @ResponseBody, tự động serialize đối tượng trả về thành dữ liệu JSON hoặc XML cho client.', '@RestController\n@RequestMapping("/api/v1/users")\npublic class UserController {}', 4),
('44444444-4444-4444-4444-000000000005', '44444444-4444-4444-4444-444444444444', 'Cache Avalanche vs Cache Breakdown vs Cache Penetration?', 'Cache Penetration: Truy vấn key không tồn tại cả ở Cache lẫn DB (giải pháp: Bloom Filter, cache null). Cache Breakdown: 1 key HOT hết hạn đúng lúc có triệu request đổ vào (giải pháp: Mutex lock). Cache Avalanche: Hàng loạt key hết hạn cùng lúc làm sập DB (giải pháp: Thêm random TTL).', '// Thêm jitter TTL vào Redis\nredisTemplate.opsForValue().set(key, val, baseTTL + randomJitter);', 5)
ON CONFLICT (id) DO NOTHING;

-- BỘ 5: Cơ sở dữ liệu PostgreSQL & SQL Optimization
INSERT INTO flashcard_sets (id, title, topic, technology, level, target_position)
VALUES 
('55555555-5555-5555-5555-555555555555', 'PostgreSQL & Tối Ưu Truy Vấn Cơ Sở Dữ Liệu', 'PostgreSQL', 'PostgreSQL', 'MIDDLE', 'BACKEND_DEVELOPER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, code_example, sort_order)
VALUES
('55555555-5555-5555-5555-000000000001', '55555555-5555-5555-5555-555555555555', '4 Tính chất ACID trong Cơ sở dữ liệu quan hệ?', '1. Atomicity (Nguyên tử): Mọi thao tác thành công trọn vẹn hoặc rollback toàn bộ. 2. Consistency (Nhất quán): Dữ liệu tuân thủ mọi ràng buộc khóa ngoại, check. 3. Isolation (Cô lập): Các transaction chạy song song không làm sai lệch nhau. 4. Durability (Bền vững): Dữ liệu commit được lưu vĩnh viễn trên đĩa cứng.', 'BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;', 1),
('55555555-5555-5555-5555-000000000002', '55555555-5555-5555-5555-555555555555', 'B-Tree Index vs Hash Index vs GiST / GIN trong PostgreSQL?', 'B-Tree (mặc định): Tối ưu cho so sánh bằng (=), so sánh khoảng (<, >), LIKE prefix. Hash Index: Chỉ tối ưu so sánh bằng (=). GIN (Generalized Inverted Index): Tối ưu cho tìm kiếm Full-text, mảng Array, JSONB và Vector embeddings.', 'CREATE INDEX idx_users_email ON users USING btree (email);\nCREATE INDEX idx_docs_content ON docs USING gin (to_tsvector(''english'', content));', 2),
('55555555-5555-5555-5555-000000000003', '55555555-5555-5555-5555-555555555555', 'N+1 Query Problem trong JPA/Hibernate và cách khắc phục?', 'Xảy ra khi load 1 danh sách cha (1 query) và lặp qua để load danh sách con (N queries). Giải pháp: 1. Dùng `JOIN FETCH` trong JPQL. 2. Dùng `@EntityGraph`. 3. Dùng `hibernate.default_batch_fetch_size` (Batch fetch).', '@Query("SELECT s FROM FlashcardSet s JOIN FETCH s.flashcards WHERE s.id = :id")\nOptional<FlashcardSet> findByIdWithCards(@Param("id") UUID id);', 3),
('55555555-5555-5555-5555-000000000004', '55555555-5555-5555-5555-555555555555', 'EXPLAIN ANALYZE trong PostgreSQL là gì?', 'EXPLAIN ANALYZE thực thi câu truy vấn thật và trả về chi tiết kế hoạch thực thi (Execution Plan), loại quét (Seq Scan vs Index Scan), chi phí ước tính (Cost), số dòng thực tế (Rows) và thời gian thực thi (Execution Time).', 'EXPLAIN ANALYZE SELECT * FROM users WHERE email = ''test@devready.vn'';', 4),
('55555555-5555-5555-5555-000000000005', '55555555-5555-5555-5555-555555555555', 'Optimistic Locking vs Pessimistic Locking?', 'Optimistic Locking: Không khóa dòng ở DB, dùng cột `@Version` để kiểm tra xung đột lúc commit (thích hợp hệ thống nhiều đọc ít ghi). Pessimistic Locking: Khóa trực tiếp dòng dữ liệu bằng `SELECT ... FOR UPDATE` (thích hợp giao dịch thanh toán ngân hàng).', '@Version\nprivate Long version;\n\n// Hoặc Pessimistic\n@Lock(LockModeType.PESSIMISTIC_WRITE)\nOptional<Account> findByIdForUpdate(UUID id);', 5)
ON CONFLICT (id) DO NOTHING;

-- BỘ 6: Docker & DevOps Containerization
INSERT INTO flashcard_sets (id, title, topic, technology, level, target_position)
VALUES 
('66666666-6666-6666-6666-666666666666', 'Docker, CI/CD & Triển Khai Hạ Tầng', 'Docker', 'Docker', 'INTERN', 'DEVOPS_ENGINEER')
ON CONFLICT (id) DO NOTHING;

INSERT INTO flashcards (id, set_id, term, definition, code_example, sort_order)
VALUES
('66666666-6666-6666-6666-000000000001', '66666666-6666-6666-6666-666666666666', 'Sự khác biệt giữa Docker Image và Docker Container?', 'Docker Image là một bản đóng gói chỉ đọc (Read-only Template) chứa mã nguồn, thư viện và runtime cần thiết. Docker Container là một thể hiện đang chạy (Running Instance) của Image, có thêm một lớp ghi tạm (Read-Write Layer) trên cùng.', 'docker build -t devready-backend .\ndocker run -d -p 8080:8080 --name backend devready-backend', 1),
('66666666-6666-6666-6666-000000000002', '66666666-6666-6666-6666-666666666666', 'Multi-stage build trong Dockerfile là gì?', 'Kỹ thuật chia Dockerfile thành nhiều giai đoạn (Stage). Giai đoạn 1 biên dịch mã nguồn (chứa đầy đủ SDK nặng), giai đoạn 2 chỉ copy file binary/jar sang base image siêu nhẹ (JRE Alpine), giúp giảm kích thước image từ 1GB xuống dưới 150MB và tăng bảo mật.', 'FROM maven:3.9-eclipse-temurin-21 AS builder\nRUN mvn clean package -DskipTests\n\nFROM eclipse-temurin:21-jre-alpine\nCOPY --from=builder /target/app.jar app.jar\nENTRYPOINT ["java", "-jar", "app.jar"]', 2),
('66666666-6666-6666-6666-000000000003', '66666666-6666-6666-6666-666666666666', 'Docker Volume vs Bind Mount?', 'Volume được Docker quản lý hoàn toàn tại thư mục riêng (/var/lib/docker/volumes), độc lập với vòng đời container, hiệu năng cao và an toàn. Bind Mount liên kết trực tiếp một thư mục cụ thể trên máy host vào container (thích hợp cho hot-reload khi dev).', 'services:\n  db:\n    image: postgres:16\n    volumes:\n      - pgdata:/var/lib/postgresql/data\nvolumes:\n  pgdata:', 3),
('66666666-6666-6666-6666-000000000004', '66666666-6666-6666-6666-666666666666', 'Lệnh CMD vs ENTRYPOINT trong Dockerfile?', 'ENTRYPOINT định nghĩa lệnh cố định sẽ luôn được thực thi khi container khởi động. CMD định nghĩa các tham số mặc định cho ENTRYPOINT, có thể dễ dàng bị ghi đè bởi tham số truyền vào từ `docker run`.', 'ENTRYPOINT ["java", "-jar"]\nCMD ["app.jar"]\n# Khi run: docker run my-img other-app.jar', 4),
('66666666-6666-6666-6666-000000000005', '66666666-6666-6666-6666-666666666666', 'Healthcheck trong Docker Compose là gì?', 'Healthcheck giúp kiểm tra định kỳ xem ứng dụng bên trong container đã thực sự sẵn sàng phục vụ request hay chưa (chứ không chỉ kiểm tra tiến trình có đang chạy). Cho phép các service khác dùng `depends_on: { condition: service_healthy }`.', 'healthcheck:\n  test: ["CMD-SHELL", "pg_isready -U postgres"]\n  interval: 5s\n  timeout: 5s\n  retries: 5', 5)
ON CONFLICT (id) DO NOTHING;
