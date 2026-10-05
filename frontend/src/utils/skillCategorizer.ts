export type SkillCategoryId =
  | 'languages'
  | 'frameworks'
  | 'databases'
  | 'devops'
  | 'methodologies'
  | 'others';

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  headerColor: string;
}

export const SKILL_CATEGORIES: Record<SkillCategoryId, SkillCategoryMeta> = {
  languages: {
    id: 'languages',
    titleVi: 'Ngôn ngữ lập trình',
    titleEn: 'Programming Languages',
    descriptionVi: 'Các ngôn ngữ nền tảng (Java, TypeScript, Python, Go...)',
    badgeBg: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeText: 'text-blue-800/90 dark:text-blue-300',
    badgeBorder: 'border-blue-200/70 dark:border-blue-800/60',
    headerColor: 'text-slate-700 dark:text-slate-300',
  },
  frameworks: {
    id: 'frameworks',
    titleVi: 'Frameworks & Thư viện',
    titleEn: 'Frameworks & Libraries',
    descriptionVi: 'Các bộ khung phát triển ứng dụng (Spring Boot, React, Tailwind...)',
    badgeBg: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeText: 'text-blue-800/90 dark:text-blue-300',
    badgeBorder: 'border-blue-200/70 dark:border-blue-800/60',
    headerColor: 'text-slate-700 dark:text-slate-300',
  },
  databases: {
    id: 'databases',
    titleVi: 'Cơ sở dữ liệu & Caching',
    titleEn: 'Databases & Storage',
    descriptionVi: 'Hệ quản trị dữ liệu & bộ nhớ đệm (PostgreSQL, MongoDB, Redis...)',
    badgeBg: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeText: 'text-blue-800/90 dark:text-blue-300',
    badgeBorder: 'border-blue-200/70 dark:border-blue-800/60',
    headerColor: 'text-slate-700 dark:text-slate-300',
  },
  devops: {
    id: 'devops',
    titleVi: 'DevOps & Công cụ hệ thống',
    titleEn: 'DevOps & Tools',
    descriptionVi: 'Hạ tầng, CI/CD, Container & công cụ làm việc (Docker, Git, Postman...)',
    badgeBg: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeText: 'text-blue-800/90 dark:text-blue-300',
    badgeBorder: 'border-blue-200/70 dark:border-blue-800/60',
    headerColor: 'text-slate-700 dark:text-slate-300',
  },
  methodologies: {
    id: 'methodologies',
    titleVi: 'Quy trình & Phương pháp',
    titleEn: 'Methodologies & Architecture',
    descriptionVi: 'Mô hình làm việc, kiến trúc & kiểm thử (Agile, Scrum, OOP...)',
    badgeBg: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeText: 'text-blue-800/90 dark:text-blue-300',
    badgeBorder: 'border-blue-200/70 dark:border-blue-800/60',
    headerColor: 'text-slate-700 dark:text-slate-300',
  },
  others: {
    id: 'others',
    titleVi: 'Công nghệ & Kỹ năng khác',
    titleEn: 'Other Technologies',
    descriptionVi: 'Các kỹ năng kỹ thuật và công cụ chuyên ngành khác',
    badgeBg: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeText: 'text-blue-800/90 dark:text-blue-300',
    badgeBorder: 'border-blue-200/70 dark:border-blue-800/60',
    headerColor: 'text-slate-700 dark:text-slate-300',
  },
};

interface SkillDictionaryEntry {
  canonical: string;
  category: SkillCategoryId;
}

const TECH_DICTIONARY: Record<string, SkillDictionaryEntry> = {
  // 1. Languages
  java: { canonical: 'Java', category: 'languages' },
  python: { canonical: 'Python', category: 'languages' },
  javascript: { canonical: 'JavaScript', category: 'languages' },
  js: { canonical: 'JavaScript', category: 'languages' },
  typescript: { canonical: 'TypeScript', category: 'languages' },
  ts: { canonical: 'TypeScript', category: 'languages' },
  c: { canonical: 'C', category: 'languages' },
  'c++': { canonical: 'C++', category: 'languages' },
  cpp: { canonical: 'C++', category: 'languages' },
  'c#': { canonical: 'C#', category: 'languages' },
  csharp: { canonical: 'C#', category: 'languages' },
  php: { canonical: 'PHP', category: 'languages' },
  ruby: { canonical: 'Ruby', category: 'languages' },
  go: { canonical: 'Go', category: 'languages' },
  golang: { canonical: 'Go', category: 'languages' },
  swift: { canonical: 'Swift', category: 'languages' },
  kotlin: { canonical: 'Kotlin', category: 'languages' },
  dart: { canonical: 'Dart', category: 'languages' },
  rust: { canonical: 'Rust', category: 'languages' },
  scala: { canonical: 'Scala', category: 'languages' },
  r: { canonical: 'R', category: 'languages' },
  html: { canonical: 'HTML', category: 'languages' },
  html5: { canonical: 'HTML5', category: 'languages' },
  css: { canonical: 'CSS', category: 'languages' },
  css3: { canonical: 'CSS3', category: 'languages' },
  sql: { canonical: 'SQL', category: 'languages' },
  solidity: { canonical: 'Solidity', category: 'languages' },

  // 2. Frameworks & Libraries
  'spring boot': { canonical: 'Spring Boot', category: 'frameworks' },
  spring: { canonical: 'Spring Framework', category: 'frameworks' },
  'spring framework': { canonical: 'Spring Framework', category: 'frameworks' },
  'spring security': { canonical: 'Spring Security', category: 'frameworks' },
  'spring cloud': { canonical: 'Spring Cloud', category: 'frameworks' },
  hibernate: { canonical: 'Hibernate', category: 'frameworks' },
  jpa: { canonical: 'JPA', category: 'frameworks' },
  django: { canonical: 'Django', category: 'frameworks' },
  flask: { canonical: 'Flask', category: 'frameworks' },
  fastapi: { canonical: 'FastAPI', category: 'frameworks' },
  express: { canonical: 'Express.js', category: 'frameworks' },
  expressjs: { canonical: 'Express.js', category: 'frameworks' },
  laravel: { canonical: 'Laravel', category: 'frameworks' },
  'asp.net': { canonical: 'ASP.NET', category: 'frameworks' },
  'asp.net core': { canonical: 'ASP.NET Core', category: 'frameworks' },
  '.net core': { canonical: '.NET Core', category: 'frameworks' },
  dotnet: { canonical: '.NET', category: 'frameworks' },
  'nest js': { canonical: 'NestJS', category: 'frameworks' },
  nestjs: { canonical: 'NestJS', category: 'frameworks' },
  'node.js': { canonical: 'Node.js', category: 'frameworks' },
  nodejs: { canonical: 'Node.js', category: 'frameworks' },
  graphql: { canonical: 'GraphQL', category: 'frameworks' },
  'restful api': { canonical: 'RESTful API', category: 'frameworks' },
  'rest api': { canonical: 'REST API', category: 'frameworks' },
  grpc: { canonical: 'gRPC', category: 'frameworks' },
  websocket: { canonical: 'WebSocket', category: 'frameworks' },

  react: { canonical: 'React', category: 'frameworks' },
  'react js': { canonical: 'React', category: 'frameworks' },
  reactjs: { canonical: 'React', category: 'frameworks' },
  'react native': { canonical: 'React Native', category: 'frameworks' },
  'vue js': { canonical: 'Vue.js', category: 'frameworks' },
  vue: { canonical: 'Vue.js', category: 'frameworks' },
  vuejs: { canonical: 'Vue.js', category: 'frameworks' },
  'angular js': { canonical: 'Angular', category: 'frameworks' },
  angular: { canonical: 'Angular', category: 'frameworks' },
  'next js': { canonical: 'Next.js', category: 'frameworks' },
  nextjs: { canonical: 'Next.js', category: 'frameworks' },
  'nuxt js': { canonical: 'Nuxt.js', category: 'frameworks' },
  nuxtjs: { canonical: 'Nuxt.js', category: 'frameworks' },
  flutter: { canonical: 'Flutter', category: 'frameworks' },
  jquery: { canonical: 'jQuery', category: 'frameworks' },
  bootstrap: { canonical: 'Bootstrap', category: 'frameworks' },
  tailwind: { canonical: 'Tailwind CSS', category: 'frameworks' },
  'tailwind css': { canonical: 'Tailwind CSS', category: 'frameworks' },
  tailwindcss: { canonical: 'Tailwind CSS', category: 'frameworks' },
  redux: { canonical: 'Redux', category: 'frameworks' },
  zustand: { canonical: 'Zustand', category: 'frameworks' },
  mobx: { canonical: 'MobX', category: 'frameworks' },
  pinia: { canonical: 'Pinia', category: 'frameworks' },
  vite: { canonical: 'Vite', category: 'frameworks' },
  webpack: { canonical: 'Webpack', category: 'frameworks' },
  sass: { canonical: 'Sass', category: 'frameworks' },
  scss: { canonical: 'SCSS', category: 'frameworks' },

  // 3. Databases & Storage
  mysql: { canonical: 'MySQL', category: 'databases' },
  postgresql: { canonical: 'PostgreSQL', category: 'databases' },
  postgres: { canonical: 'PostgreSQL', category: 'databases' },
  'postgre sql': { canonical: 'PostgreSQL', category: 'databases' },
  oracle: { canonical: 'Oracle DB', category: 'databases' },
  'sql server': { canonical: 'SQL Server', category: 'databases' },
  mssql: { canonical: 'SQL Server', category: 'databases' },
  sqlite: { canonical: 'SQLite', category: 'databases' },
  mongodb: { canonical: 'MongoDB', category: 'databases' },
  'mongo db': { canonical: 'MongoDB', category: 'databases' },
  redis: { canonical: 'Redis', category: 'databases' },
  elasticsearch: { canonical: 'Elasticsearch', category: 'databases' },
  cassandra: { canonical: 'Cassandra', category: 'databases' },
  dynamodb: { canonical: 'DynamoDB', category: 'databases' },
  mariadb: { canonical: 'MariaDB', category: 'databases' },
  neo4j: { canonical: 'Neo4j', category: 'databases' },
  firebase: { canonical: 'Firebase', category: 'databases' },
  supabase: { canonical: 'Supabase', category: 'databases' },
  prisma: { canonical: 'Prisma ORM', category: 'databases' },

  // 4. DevOps, CI/CD, Cloud & Tools
  kafka: { canonical: 'Kafka', category: 'devops' },
  'apache kafka': { canonical: 'Kafka', category: 'devops' },
  rabbitmq: { canonical: 'RabbitMQ', category: 'devops' },
  activemq: { canonical: 'ActiveMQ', category: 'devops' },
  sqs: { canonical: 'AWS SQS', category: 'devops' },
  git: { canonical: 'Git', category: 'devops' },
  github: { canonical: 'GitHub', category: 'devops' },
  'git hub': { canonical: 'GitHub', category: 'devops' },
  gitlab: { canonical: 'GitLab', category: 'devops' },
  docker: { canonical: 'Docker', category: 'devops' },
  'docker compose': { canonical: 'Docker Compose', category: 'devops' },
  kubernetes: { canonical: 'Kubernetes', category: 'devops' },
  k8s: { canonical: 'Kubernetes', category: 'devops' },
  aws: { canonical: 'AWS', category: 'devops' },
  'amazon web services': { canonical: 'AWS', category: 'devops' },
  azure: { canonical: 'Azure', category: 'devops' },
  gcp: { canonical: 'GCP', category: 'devops' },
  'google cloud': { canonical: 'GCP', category: 'devops' },
  jenkins: { canonical: 'Jenkins', category: 'devops' },
  'github actions': { canonical: 'GitHub Actions', category: 'devops' },
  'ci/cd': { canonical: 'CI/CD', category: 'devops' },
  cicd: { canonical: 'CI/CD', category: 'devops' },
  ansible: { canonical: 'Ansible', category: 'devops' },
  terraform: { canonical: 'Terraform', category: 'devops' },
  maven: { canonical: 'Maven', category: 'devops' },
  gradle: { canonical: 'Gradle', category: 'devops' },
  linux: { canonical: 'Linux', category: 'devops' },
  nginx: { canonical: 'Nginx', category: 'devops' },
  apache: { canonical: 'Apache', category: 'devops' },
  postman: { canonical: 'Postman', category: 'devops' },
  soapui: { canonical: 'SoapUI', category: 'devops' },
  jmeter: { canonical: 'JMeter', category: 'devops' },
  selenium: { canonical: 'Selenium', category: 'devops' },
  cypress: { canonical: 'Cypress', category: 'devops' },
  playwright: { canonical: 'Playwright', category: 'devops' },
  junit: { canonical: 'JUnit', category: 'devops' },
  mockito: { canonical: 'Mockito', category: 'devops' },
  testng: { canonical: 'TestNG', category: 'devops' },
  cucumber: { canonical: 'Cucumber', category: 'devops' },

  // AI/ML
  'machine learning': { canonical: 'Machine Learning', category: 'devops' },
  'deep learning': { canonical: 'Deep Learning', category: 'devops' },
  ai: { canonical: 'AI', category: 'devops' },
  'artificial intelligence': { canonical: 'AI', category: 'devops' },
  nlp: { canonical: 'NLP', category: 'devops' },
  llm: { canonical: 'LLM', category: 'devops' },
  rag: { canonical: 'RAG', category: 'devops' },
  langchain: { canonical: 'LangChain', category: 'frameworks' },
  llamaindex: { canonical: 'LlamaIndex', category: 'frameworks' },
  'vector database': { canonical: 'Vector DB', category: 'databases' },
  pgvector: { canonical: 'pgvector', category: 'databases' },
  pinecone: { canonical: 'Pinecone', category: 'databases' },
  chromadb: { canonical: 'ChromaDB', category: 'databases' },
  ollama: { canonical: 'Ollama', category: 'devops' },
  pytorch: { canonical: 'PyTorch', category: 'frameworks' },
  tensorflow: { canonical: 'TensorFlow', category: 'frameworks' },
  'scikit-learn': { canonical: 'Scikit-Learn', category: 'frameworks' },
  pandas: { canonical: 'Pandas', category: 'frameworks' },
  numpy: { canonical: 'NumPy', category: 'frameworks' },

  // 5. Methodologies & Others
  agile: { canonical: 'Agile', category: 'methodologies' },
  scrum: { canonical: 'Scrum', category: 'methodologies' },
  jira: { canonical: 'Jira', category: 'methodologies' },
  trello: { canonical: 'Trello', category: 'methodologies' },
  confluence: { canonical: 'Confluence', category: 'methodologies' },
  oop: { canonical: 'OOP', category: 'methodologies' },
  microservices: { canonical: 'Microservices', category: 'methodologies' },
  'clean architecture': { canonical: 'Clean Architecture', category: 'methodologies' },
  'event-driven': { canonical: 'Event-Driven', category: 'methodologies' },
  testing: { canonical: 'Software Testing', category: 'methodologies' },
  'manual test': { canonical: 'Manual Testing', category: 'methodologies' },
  'automation test': { canonical: 'Automation Testing', category: 'methodologies' },
  'unit test': { canonical: 'Unit Testing', category: 'methodologies' },
  'unit testing': { canonical: 'Unit Testing', category: 'methodologies' },
};

/**
 * Chuẩn hóa tên kỹ năng về chữ hoa chuẩn và phát hiện danh mục
 */
export function canonicalizeSkill(raw: string): { name: string; category: SkillCategoryId } {
  if (!raw || !raw.trim()) {
    return { name: '', category: 'others' };
  }
  const clean = raw.trim();
  const lower = clean.toLowerCase();

  if (TECH_DICTIONARY[lower]) {
    return {
      name: TECH_DICTIONARY[lower].canonical,
      category: TECH_DICTIONARY[lower].category,
    };
  }

  // Tự động viết hoa chữ cái đầu nếu không có trong từ điển
  const formatted = clean.length <= 1 ? clean.toUpperCase() : clean.charAt(0).toUpperCase() + clean.slice(1);
  return {
    name: formatted,
    category: 'others',
  };
}

export function detectCategory(raw: string): SkillCategoryId {
  return canonicalizeSkill(raw).category;
}

export interface GroupedSkillSection {
  meta: SkillCategoryMeta;
  skills: string[];
}

/**
 * Phân loại toàn bộ mảng skills vào các nhóm chuẩn, loại trừ trùng lặp
 */
export function categorizeSkills(skills: string[] = []): GroupedSkillSection[] {
  const groups: Record<SkillCategoryId, Set<string>> = {
    languages: new Set(),
    frameworks: new Set(),
    databases: new Set(),
    devops: new Set(),
    methodologies: new Set(),
    others: new Set(),
  };

  const seenCanonicalLower = new Set<string>();

  // Sắp xếp các chuỗi dài hơn trước để tránh trùng lặp biến thể (vd Tailwind CSS trước Tailwind)
  const sortedRaw = [...skills].sort((a, b) => b.length - a.length);

  for (const raw of sortedRaw) {
    if (!raw || !raw.trim()) continue;
    const { name, category } = canonicalizeSkill(raw);
    const lower = name.toLowerCase();

    // Kiểm tra xem đã có biến thể hoàn chỉnh hơn chưa (vd: đã có 'Tailwind CSS' thì bỏ qua 'Tailwind')
    let alreadySubsumed = false;
    for (const existing of seenCanonicalLower) {
      if (existing === lower || (existing.includes(lower) && existing.length > lower.length)) {
        alreadySubsumed = true;
        break;
      }
    }

    if (!alreadySubsumed) {
      seenCanonicalLower.add(lower);
      groups[category].add(name);
    }
  }

  const categoryOrder: SkillCategoryId[] = [
    'languages',
    'frameworks',
    'databases',
    'devops',
    'methodologies',
    'others',
  ];

  return categoryOrder
    .map((catId) => ({
      meta: SKILL_CATEGORIES[catId],
      skills: Array.from(groups[catId]),
    }))
    .filter((g) => g.skills.length > 0);
}
