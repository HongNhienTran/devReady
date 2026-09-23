/**
 * itSpeechPhonetics.ts
 * Bộ từ điển và công cụ chuẩn hóa âm vị CNTT cho TTS tiếng Việt trong DevReady.
 * Giúp mọi giọng đọc (kể cả giọng máy tính mặc định) phát âm tròn vành, tự nhiên,
 * chuẩn xác các thuật ngữ tiếng Anh trong câu hỏi phỏng vấn CNTT.
 */

// 1. Danh sách cụm từ dài ưu tiên thay thế trước để tránh xung đột từ đơn
const IT_PHONETIC_PHRASES: [RegExp, string | ((match: string) => string)][] = [
  // C# & .NET Core Ecosystem
  [/\bASP\.NET\s+Core\b/gi, 'A-S-P Đót-Nét Co'],
  [/\bASP\.NET\b/gi, 'A-S-P Đót-Nét'],
  [/\.NET\s+Core\b/gi, 'Đót-Nét Co'],
  [/\.NET\s+Framework\b/gi, 'Đót-Nét Phờ-rêm-guốc'],
  [/\.NET\b/gi, 'Đót-Nét'],
  [/\bC#\s+1[0-3]\b/gi, (match) => `Si Sáp ${match.split(/\s+/)[1]}`],
  [/\bC#\b/gi, 'Si Sáp'],
  [/\bC\+\+\b/gi, 'Si Cộng Cộng'],
  [/\bValue\s+types?\b/gi, 'Va-liu thai'],
  [/\bReference\s+types?\b/gi, 'Re-phơ-rừn thai'],
  [/\bNullable\s+types?\b/gi, 'Nu-lơ-bồ thai'],
  [/\bNullable<[^>]+>/gi, 'Nu-lơ-bồ'],
  [/\bNullable\b/gi, 'Nu-lơ-bồ'],
  [/\bExtension\s+methods?\b/gi, 'Ếch-x-ten-sừn me-thợt'],
  [/\bCollection\s+expressions?\b/gi, 'Cơ-lếch-sừn ếch-x-pờ-rét-sừn'],
  [/\bManaged\s+code\b/gi, 'Ma-nít-ch code'],
  [/\bUnmanaged\s+code\b/gi, 'Ăn-ma-nít-ch code'],
  [/\bMultiple\s+inheritances?\b/gi, 'Mơn-ti-pồ in-he-ri-từn'],
  [/\bString\s+interning\b/gi, 'Sờ-tring in-tơn-ninh'],
  [/\bStringBuilder\b/gi, 'Sờ-tring Bưu-đơ'],
  [/\bGarbage\s+collections?\b/gi, 'Gia-bích cơ-lếch-sừn'],
  [/\bGarbage\s+collectors?\b/gi, 'Gia-bích cơ-lếch-tơ'],
  [/\bCommon\s+Language\s+Runtime\b/gi, 'Com-mừn Lang-quých Ran-tai'],
  [/\bEntity\s+Framework\b/gi, 'En-ti-ti Phờ-rêm-guốc'],

  // Kiến trúc & Concurrency
  [/\bDependency\s+Injections?\b/gi, 'Đi-pen-đơn-xi In-dếch-sừn'],
  [/\bInversion\s+of\s+Control\b/gi, 'In-vơ-sừn ốp Cơn-trô'],
  [/\bDesign\s+patterns?\b/gi, 'Đi-sai pát-từn'],
  [/\bRepository\s+patterns?\b/gi, 'Rê-pô-si-tô-ri pát-từn'],
  [/\bFactory\s+patterns?\b/gi, 'Phắc-tơ-ri pát-từn'],
  [/\bSingleton\s+patterns?\b/gi, 'Xinh-gồ-tần pát-từn'],
  [/\bObserver\s+patterns?\b/gi, 'Óp-dơ-vơ pát-từn'],
  [/\bUnit\s+of\s+Work\b/gi, 'Iu-nít ốp Uớc'],
  [/\bHigh\s+Availability\b/gi, 'Hai Ơ-vai-la-bi-li-ti'],
  [/\bLoad\s+balancers?\b/gi, 'Lót ba-lơn-sơ'],
  [/\bMessage\s+queues?\b/gi, 'Méc-xít kiêu'],
  [/\bRace\s+conditions?\b/gi, 'Rây-x cơn-đi-sừn'],
  [/\bThread\s+pools?\b/gi, 'Thờ-rét pun'],
  [/\bDeadlocks?\b/gi, 'Đét-lốc'],
  [/\bUnit\s+test(?:ing|s)?\b/gi, 'Iu-nít tét'],
  [/\bIntegration\s+test(?:ing|s)?\b/gi, 'In-tê-gờ-rây-sừn tét'],
  [/\bEnd-to-end\s+test(?:ing|s)?\b/gi, 'I-to-I tét'],

  // Spring & Java
  [/\bSpring\s+Boot\b/gi, 'Sờ-pring Bút'],
  [/\bSpring\s+Data\b/gi, 'Sờ-pring Đa-ta'],
  [/\bSpring\s+Cloud\b/gi, 'Sờ-pring Cờ-lau'],
  [/\bSpring\s+Security\b/gi, 'Sờ-pring Sê-kiu-ri-ti'],
  [/\bAuto\s+Configuration\b/gi, 'Au-tô Cơn-phi-gu-rây-sừn'],

  // Web & Frameworks
  [/\bRESTful\s+APIs?\b/gi, 'Rét-phun A-P-I'],
  [/\bREST\s+APIs?\b/gi, 'Rét A-P-I'],
  [/\bJSON\s+Web\s+Tokens?\b/gi, 'J-W-T'],
  [/\bSingle\s+Page\s+Applications?\b/gi, 'S-P-A'],
  [/\bServer-side\s+rendering\b/gi, 'S-S-R'],
  [/\bStatic\s+site\s+generation\b/gi, 'S-S-G'],
  [/\bVirtual\s+DOM\b/gi, 'Vơ-tru-ờn D-O-M'],
  [/\bClient[\/-]Side\b/gi, 'Cờ-lai-ừn sai'],
  [/\bServer[\/-]Side\b/gi, 'Sơ-vơ sai'],
  [/\bClient[\/-]Server\b/gi, 'Cờ-lai-ừn và Sơ-vơ'],
  [/\bCI[\/-]CD\b/gi, 'C-I C-D'],
  [/\bUI[\/-]UX\b/gi, 'U-I U-X'],
  [/\bTCP[\/-]IP\b/gi, 'T-C-P I-P'],
  [/\bAsync[\/-]await\b/gi, 'A-xinh Ơ-oét'],
  [/\bNext\.js\b/gi, 'Nếch Gie-Ét'],
  [/\bNest\.js\b/gi, 'Nét Gie-Ét'],
  [/\bNode\.js\b/gi, 'Nốt Gie-Ét'],
  [/\bVue\.js\b/gi, 'Viu Gie-Ét'],
];

// 2. Danh sách từ đơn kỹ thuật
const IT_PHONETIC_WORDS: [RegExp, string][] = [
  // Viết tắt
  [/\bAPI\b/g, 'A-P-I'],
  [/\bAPIs\b/g, 'A-P-I'],
  [/\bSDK\b/g, 'S-D-K'],
  [/\bSQL\b/g, 'S-Q-L'],
  [/\bNoSQL\b/g, 'No S-Q-L'],
  [/\bMySQL\b/g, 'Mai S-Q-L'],
  [/\bPostgreSQL\b/g, 'Pốt-gờ-rê S-Q-L'],
  [/\bMongoDB\b/g, 'Mông-gô Đê-Bê'],
  [/\bRedis\b/g, 'Rê-đít'],
  [/\bKafka\b/g, 'Cáp-ca'],
  [/\bRabbitMQ\b/g, 'Ráp-bít M-Q'],
  [/\bGraphQL\b/g, 'Grap-Q-L'],
  [/\bJWT\b/g, 'J-W-T'],
  [/\bOOP\b/g, 'O-O-P'],
  [/\bORM\b/g, 'O-R-M'],
  [/\bHTML\b/g, 'H-T-M-L'],
  [/\bCSS\b/g, 'C-S-S'],
  [/\bDOM\b/g, 'D-O-M'],
  [/\bJSON\b/g, 'Json'],
  [/\bHTTP\b/g, 'H-T-T-P'],
  [/\bHTTPS\b/g, 'H-T-T-P-S'],
  [/\bAWS\b/g, 'A-W-S'],
  [/\bGCP\b/g, 'G-C-P'],
  [/\bMVC\b/g, 'M-V-C'],
  [/\bSPA\b/g, 'S-P-A'],
  [/\bSSR\b/g, 'S-S-R'],
  [/\bSSG\b/g, 'S-S-G'],
  [/\bSEO\b/g, 'S-E-O'],
  [/\bURL\b/g, 'U-R-L'],
  [/\bUUID\b/g, 'U-U-I-D'],
  [/\bSOLID\b/g, 'So-lid'],
  [/\bCRUD\b/g, 'C-R-U-D'],
  [/\bOAuth2?\b/g, 'O-Auth'],
  [/\bCORS\b/g, 'C-O-R-S'],
  [/\bCSRF\b/g, 'C-S-R-F'],
  [/\bXSS\b/g, 'X-S-S'],
  [/\bCDN\b/g, 'C-D-N'],
  [/\bIoC\b/g, 'I-o-C'],
  [/\bDI\b/g, 'D-I'],
  [/\bCLR\b/g, 'C-L-R'],
  [/\bLINQ\b/g, 'Link'],
  [/\bIEnumerable\b/g, 'I-E-nu-mơ-rơ-bồ'],
  [/\bIQueryable\b/g, 'I-Quơ-ri-ơ-bồ'],

  // Thuật ngữ lập trình & OOP
  [/\bimmutable\b/gi, 'Im-miu-tơ-bồ'],
  [/\bmutable\b/gi, 'Miu-tơ-bồ'],
  [/\bconst\b/gi, 'Con-x'],
  [/\breadonly\b/gi, 'Rít-on-li'],
  [/\bstructs?\b/gi, 'Sờ-trắc'],
  [/\binterfaces?\b/gi, 'In-tơ-phây'],
  [/\binheritances?\b/gi, 'In-he-ri-từn'],
  [/\bpolymorphisms?\b/gi, 'Pô-ly-mo-phi-sừm'],
  [/\bencapsulations?\b/gi, 'En-cáp-su-lây-sừn'],
  [/\babstractions?\b/gi, 'Ép-xtrắc-sừn'],
  [/\bgenerics?\b/gi, 'Gie-ne-rích'],
  [/\bboxing\b/gi, 'Bốc-xinh'],
  [/\bunboxing\b/gi, 'Ăn-bốc-xinh'],
  [/\bdelegates?\b/gi, 'Đê-lê-gết'],
  [/\bclosures?\b/gi, 'Cờ-lô-sơ'],
  [/\basync\b/gi, 'A-xinh'],
  [/\bawait\b/gi, 'Ơ-oét'],
  [/\btasks?\b/gi, 'Thát-x'],
  [/\bthreads?\b/gi, 'Thờ-rét'],
  [/\bcoroutines?\b/gi, 'Cô-ru-tin'],
  [/\bpromises?\b/gi, 'Pờ-ro-mít'],
  [/\bcallbacks?\b/gi, 'Côn-bách'],
  [/\bsingleton\b/gi, 'Xinh-gồ-tần'],
  [/\btransient\b/gi, 'Tran-xi-ừn'],
  [/\bscoped\b/gi, 'Sờ-cốp'],
  [/\bmiddleware\b/gi, 'Mít-đồ-ve'],
  [/\bmicroservices?\b/gi, 'Mai-cờ-rô sơ-vít'],
  [/\bmonolith(?:ic)?\b/gi, 'Mô-nô-li-thíc'],
  [/\bdocker\b/gi, 'Đốc-kơ'],
  [/\bkubernetes\b/gi, 'Cu-bơ-ne-tít'],
  [/\bcontainer(?:s)?\b/gi, 'Cơn-tay-nơ'],
  [/\bscalability\b/gi, 'Sờ-cay-la-bi-li-ti'],
  [/\blatency\b/gi, 'Lây-tơn-xi'],
  [/\bthroughput\b/gi, 'Thờ-ru-pút'],
  [/\bcache|caching\b/gi, 'Cát-sh'],
  [/\bdatabase(?:s)?\b/gi, 'Đa-ta-bây'],
  [/\bfrontend\b/gi, 'Phờ-rôn-en'],
  [/\bbackend\b/gi, 'Bắc-en'],
  [/\bfullstack\b/gi, 'Phun-sờ-tắc'],
  [/\bframework(?:s)?\b/gi, 'Phờ-rêm-guốc'],
  [/\blibrary|libraries\b/gi, 'Lai-bờ-ra-ri'],
  [/\bcomponents?\b/gi, 'Com-pô-nừn'],
  [/\bprops?\b/gi, 'Bờ-rốp'],
  [/\bstate(?:s)?\b/gi, 'Sờ-tết'],
  [/\bhooks?\b/gi, 'Húc'],
  [/\bredux\b/gi, 'Rê-đắc-x'],
  [/\brender(?:ing)?\b/gi, 'Ren-đơ'],
  [/\bstring(?:s)?\b/gi, 'Sờ-tring'],
  [/\bstack\b/gi, 'Sờ-tắc'],
  [/\bheap\b/gi, 'Híp'],
  [/\bqueue(?:s)?\b/gi, 'Kiêu'],
  [/\bcontrollers?\b/gi, 'Cơn-trô-lơ'],
  [/\bservices?\b/gi, 'Sơ-vít'],
  [/\brepositor(?:y|ies)\b/gi, 'Rê-pô-si-tô-ri'],
  [/\bmodels?\b/gi, 'Mô-đen'],
  [/\bentities|entity\b/gi, 'En-ti-ti'],
  [/\bpayloads?\b/gi, 'Pây-lốt'],
  [/\bendpoints?\b/gi, 'En-poi'],
  [/\bcookies?\b/gi, 'Cúc-ki'],
  [/\bsessions?\b/gi, 'Sét-sừn'],
  [/\btokens?\b/gi, 'Tô-kừn'],
  [/\bdeploy(?:ment)?\b/gi, 'Đê-ploi'],
  [/\brelease\b/gi, 'Rê-lít'],
  [/\bbranch(?:es)?\b/gi, 'Bờ-ranh'],
  [/\bcommit(?:s)?\b/gi, 'Com-mít'],
  [/\bmerge\b/gi, 'Mợt'],
  [/\bpipeline(?:s)?\b/gi, 'Pai-lai'],
];

/**
 * Chuẩn hóa câu hỏi CNTT bằng phiên âm tự nhiên giúp TTS tiếng Việt phát âm rõ ràng, không bị ngọng
 */
export const prepareITQuestionForSpeech = (rawText: string, enablePhonetics = true): string => {
  if (!rawText) return '';
  let text = rawText;

  // 1. Dọn dẹp ký tự Markdown
  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/\*\*(.*?)\*\*/g, '$1');
  text = text.replace(/\*(.*?)\*/g, '$1');

  // 2. Chuyển đổi ký tự gạch chéo nối hai từ kỹ thuật thành 'hoặc' (tránh đọc là "gạch chéo", "xuyệt")
  text = text.replace(/([a-zA-Z0-9#+]+)\/([a-zA-Z0-9#+]+)/g, '$1 hoặc $2');

  // 3. Nếu bật phiên âm âm vị CNTT
  if (enablePhonetics) {
    // Ưu tiên thay thế cụm từ ghép trước
    for (const [regex, replacement] of IT_PHONETIC_PHRASES) {
      if (typeof replacement === 'function') {
        text = text.replace(regex, replacement as any);
      } else {
        text = text.replace(regex, replacement);
      }
    }

    // Sau đó thay thế các từ đơn
    for (const [regex, replacement] of IT_PHONETIC_WORDS) {
      text = text.replace(regex, replacement);
    }
  } else {
    // Ngay cả khi tắt phiên âm từ thông thường, vẫn chuẩn hóa các ký hiệu đặc biệt bắt buộc
    text = text.replace(/\bC#\b/gi, 'C Sharp');
    text = text.replace(/\bC\+\+\b/gi, 'C Plus Plus');
    text = text.replace(/\.NET\b/gi, 'Dot Net');
    text = text.replace(/\bCI[\/-]CD\b/gi, 'C-I C-D');
    text = text.replace(/\bUI[\/-]UX\b/gi, 'U-I U-X');
  }

  return text;
};
