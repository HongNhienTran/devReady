import asyncio
import io
import re
import sys
from aiohttp import web
import edge_tts

# Comprehensive list of standard Vietnamese syllables without diacritics
VIETNAMESE_SYLLABLES = {
    # A
    "a", "ac", "ach", "ai", "am", "an", "ang", "anh", "ao", "ap", "at", "au", "ay",
    # B
    "ba", "bac", "bach", "bai", "bam", "ban", "bang", "banh", "bao", "bap", "bat", "bau", "bay",
    "be", "bec", "ben", "beng", "beo", "bep", "bet",
    "bi", "bic", "bich", "bien", "bieu", "bim", "bin", "binh", "bip", "bit", "biu",
    "bo", "boc", "boi", "bom", "bon", "bong", "bop", "bot",
    "bu", "bua", "bui", "bum", "bun", "bung", "bup", "but",
    "buom", "buon", "buong", "buot",
    # C
    "ca", "cac", "cach", "cai", "cam", "can", "cang", "canh", "cao", "cap", "cat", "cau", "cay",
    "ce", "cen",
    "chi", "chich", "chien", "chieu", "chim", "chin", "chinh", "chip", "chit", "chiu",
    "cho", "choc", "choi", "chom", "chon", "chong", "chop", "chot",
    "chu", "chua", "chuc", "chui", "chum", "chun", "chung", "chup", "chut", "chuyen", "chuyet",
    "chuoi", "chuom", "chuon", "chuong",
    "co", "coc", "coi", "com", "con", "cong", "cop", "cot",
    "cu", "cua", "cuc", "cui", "cum", "cun", "cung", "cup", "cut",
    "cuoc", "cuoi", "cuom", "cuon", "cuong", "cuot",
    # D, Đ
    "da", "dac", "dach", "dai", "dam", "dan", "dang", "danh", "dao", "dap", "dat", "dau", "day",
    "de", "den", "deo", "dep", "det",
    "di", "dich", "dien", "dieu", "dim", "din", "dinh", "dip", "dit", "diu",
    "do", "doc", "doi", "dom", "don", "dong", "dop", "dot",
    "du", "dua", "duc", "dui", "dum", "dun", "dung", "dup", "dut",
    "duoc", "duoi", "duom", "duon", "duong", "duot",
    # G, GH, GI
    "ga", "gac", "gach", "gai", "gam", "gan", "gang", "ganh", "gao", "gap", "gat", "gau", "gay",
    "ge", "gen", "geo", "gep", "get",
    "ghi", "ghich", "ghien", "ghieu", "ghim", "ghin", "ghinh", "ghep", "ghet",
    "gia", "giac", "giach", "giai", "giam", "gian", "giang", "gianh", "giao", "giap", "giat", "giau", "giay",
    "gie", "giem", "gien", "gieo", "giep", "giet",
    "gim", "gin", "gio", "gioc", "gioi", "giom", "gion", "giong", "giop", "giot",
    "giu", "giua", "giuc", "giui", "gium", "giun", "giung", "giup", "giut",
    "go", "goc", "goi", "gom", "gon", "gong", "gop", "got",
    "gu", "gua", "guc", "gui", "gum", "gun", "gung", "gup", "gut",
    "guoc", "guoi", "guom", "guon", "guong", "guot",
    # H
    "ha", "hac", "hach", "hai", "ham", "han", "hang", "hanh", "hao", "hap", "hat", "hau", "hay",
    "he", "hem", "hen", "heng", "heo", "hep", "het",
    "hi", "hich", "hien", "hieu", "him", "hin", "hinh", "hip", "hit", "hiu",
    "ho", "hoc", "hoi", "hom", "hon", "hong", "hop", "hot",
    "hu", "hua", "huc", "hui", "hum", "hun", "hung", "hup", "hut",
    "huoc", "huoi", "huom", "huon", "huong", "huot", "huyen", "huyet", "huynh",
    # K, KH
    "ka", "ke", "kem", "ken", "keng", "keo", "kep", "ket",
    "kha", "khac", "khach", "khai", "kham", "khan", "khang", "khanh", "khao", "khap", "khat", "khau", "khay",
    "khe", "khem", "khen", "kheo", "khep", "khet",
    "khi", "khich", "khien", "khieu", "khim", "khin", "khinh", "khip", "khit", "khiu",
    "kho", "khoc", "khoi", "khom", "khon", "khong", "khop", "khot",
    "khu", "khua", "khuc", "khui", "khum", "khun", "khung", "khup", "khut",
    "khuoc", "khuoi", "khuom", "khuon", "khuong", "khuyen", "khuyet",
    "ki", "kich", "kien", "kieu", "kim", "kin", "kinh", "kip", "kit", "kiu",
    # L
    "la", "lac", "lach", "lai", "lam", "lan", "lang", "lanh", "lao", "lap", "lat", "lau", "lay",
    "le", "lem", "len", "leng", "leo", "lep", "let",
    "li", "lic", "lich", "lien", "lieu", "lim", "lin", "linh", "lip", "lit", "liu",
    "lo", "loc", "loi", "lom", "lon", "long", "lop", "lot",
    "lu", "lua", "luc", "lui", "lum", "lun", "lung", "lup", "lut",
    "luoc", "luoi", "luom", "luon", "luong", "luot", "luyen", "luyet",
    # M
    "ma", "mac", "mach", "mai", "mam", "man", "mang", "manh", "mao", "map", "mat", "mau", "may",
    "me", "mem", "men", "meng", "meo", "mep", "met",
    "mi", "mic", "mich", "mien", "mieu", "mim", "min", "minh", "mip", "mit", "miu",
    "mo", "moc", "moi", "mom", "mon", "mong", "mop", "mot",
    "mu", "mua", "muc", "mui", "mum", "mun", "mung", "mup", "mut",
    "muoc", "muoi", "muom", "muon", "muong", "muot",
    # N, NG, NGH, NH
    "na", "nac", "nach", "nai", "nam", "nan", "nang", "nanh", "nao", "nap", "nat", "nau", "nay",
    "ne", "nem", "nen", "neng", "neo", "nep", "net",
    "nga", "ngac", "ngach", "ngai", "ngam", "ngan", "ngang", "nganh", "ngao", "ngap", "ngat", "ngau", "ngay",
    "nge", "ngem", "ngen", "ngeo", "ngep", "nget",
    "nghe", "nghem", "nghen", "ngheo", "nghep", "nghet", "nghi", "nghich", "nghien", "nghieu", "nghim", "nghin", "nghinh", "nghip", "nghit",
    "ngo", "ngoc", "ngoi", "ngom", "ngon", "ngong", "ngop", "ngot",
    "ngu", "ngua", "nguc", "ngui", "ngum", "ngun", "ngung", "ngup", "ngut",
    "nguoc", "nguoi", "nguom", "nguon", "nguong", "nguot", "nguyen", "nguyet",
    "nha", "nhac", "nhach", "nhai", "nham", "nhan", "nhang", "nhanh", "nhao", "nhap", "nhat", "nhau", "nhay",
    "nhe", "nhem", "nhen", "nheo", "nhep", "nhet",
    "nhi", "nhich", "nhien", "nhieu", "nhim", "nhin", "nhinh", "nhip", "nhit", "nhiu",
    "nho", "nhoc", "nhoi", "nhom", "nhon", "nhong", "nhop", "nhot",
    "nhu", "nhua", "nhuc", "nhui", "nhum", "nhun", "nhung", "nhup", "nhut",
    "nhuoc", "nhuoi", "nhuom", "nhuon", "nhuong", "nhuot", "nhuyen", "nhuyet",
    "ni", "nich", "nien", "nieu", "nim", "nin", "ninh", "nip", "nit", "niu",
    "no", "noc", "noi", "nom", "non", "nong", "nop", "not",
    "nu", "nua", "nuc", "nui", "num", "nun", "nung", "nup", "nut",
    "nuoc", "nuoi", "nuom", "nuon", "nuong", "nuot",
    # O, Ô, Ơ
    "o", "oc", "oi", "om", "on", "ong", "op", "ot",
    "oa", "oac", "oach", "oai", "oam", "oan", "oang", "oanh", "oap", "oat", "oay",
    "oe", "oen",
    # P, PH
    "pa", "pha", "phac", "phach", "phai", "pham", "phan", "phang", "phanh", "phao", "phap", "phat", "phau", "phay",
    "phe", "phem", "phen", "pheo", "phep", "phet",
    "phi", "phich", "phien", "phieu", "phim", "phin", "phinh", "phip", "phit", "phiu",
    "pho", "phoc", "phoi", "phom", "phon", "phong", "phop", "phot",
    "phu", "phua", "phuc", "phui", "phum", "phun", "phung", "phup", "phut",
    "phuoc", "phuoi", "phuom", "phuon", "phuong", "phuot", "phuyen", "phuyet",
    "pi", "po", "pu",
    # Q
    "qua", "quac", "quach", "quai", "quam", "quan", "quang", "quanh", "quao", "quap", "quat", "quau", "quay",
    "que", "quem", "quen", "queo", "quep", "quet",
    "qui", "quim", "quin", "quinh", "quip", "quit",
    "quo", "quoc", "quoi", "quom", "quon", "quong", "quop", "quot",
    "quy", "quyen", "quyet", "quynh", "quyt",
    # R
    "ra", "rac", "rach", "rai", "ram", "ran", "rang", "ranh", "rao", "rap", "rat", "rau", "ray",
    "re", "rem", "ren", "reng", "reo", "rep", "ret",
    "ri", "rich", "rien", "rieu", "rim", "rin", "rinh", "rip", "rit", "riu",
    "ro", "roc", "roi", "rom", "ron", "rong", "rop", "rot",
    "ru", "rua", "ruc", "rui", "rum", "run", "rung", "rup", "rut",
    "ruoc", "ruoi", "ruom", "ruon", "ruong", "ruot",
    # S
    "sa", "sac", "sach", "sai", "sam", "san", "sang", "sanh", "sao", "sap", "sat", "sau", "say",
    "se", "sem", "sen", "seng", "seo", "sep", "set",
    "si", "sic", "sich", "sien", "sieu", "sim", "sin", "sinh", "sip", "sit", "siu",
    "so", "soc", "soi", "som", "son", "song", "sop", "sot",
    "su", "sua", "suc", "sui", "sum", "sun", "sung", "sup", "sut",
    "suoc", "suoi", "suom", "suon", "suong", "suot",
    # T, TH, TR
    "ta", "tac", "tach", "tai", "tam", "tan", "tang", "tanh", "tao", "tap", "tat", "tau", "tay",
    "te", "tem", "ten", "teng", "teo", "tep", "tet",
    "tha", "thac", "thach", "thai", "tham", "than", "thang", "thanh", "thao", "thap", "that", "thau", "thay",
    "the", "them", "then", "theo", "thep", "thet",
    "thi", "thich", "thien", "thieu", "thim", "thin", "thinh", "thip", "thit", "thiu",
    "tho", "thoc", "thoi", "thom", "thon", "thong", "thop", "thot",
    "thu", "thua", "thuc", "thui", "thum", "thun", "thung", "thup", "thut",
    "thuoc", "thuoi", "thuom", "thuon", "thuong", "thuot", "thuyen", "thuyet",
    "ti", "tic", "tich", "tien", "tieu", "tim", "tin", "tinh", "tip", "tit", "tiu",
    "to", "toc", "toi", "tom", "ton", "tong", "top", "tot",
    "tra", "trac", "trach", "trai", "tram", "tran", "trang", "tranh", "trao", "trap", "trat", "trau", "tray",
    "tre", "trem", "tren", "treo", "trep", "tret",
    "tri", "trich", "trien", "trieu", "trim", "trin", "trinh", "trip", "trit", "triu",
    "tro", "troc", "troi", "trom", "tron", "trong", "trop", "trot",
    "tru", "trua", "truc", "trui", "trum", "trun", "trung", "trup", "trut",
    "truoc", "truoi", "truom", "truon", "truong", "truot", "truyen", "truyet",
    "tu", "tua", "tuc", "tui", "tum", "tun", "tung", "tup", "tut",
    "tuoc", "tuoi", "tuom", "tuon", "tuong", "tuot", "tuyen", "tuyet",
    # U, Ư
    "u", "ua", "uc", "ui", "um", "un", "ung", "up", "ut", "uy", "uyen", "uyet",
    # V
    "va", "vac", "vach", "vai", "vam", "van", "vang", "vanh", "vao", "vap", "vat", "vau", "vay",
    "ve", "vem", "ven", "veng", "veo", "vep", "vet",
    "vi", "vic", "vich", "vien", "vieu", "vim", "vin", "vinh", "vip", "vit", "viu",
    "vo", "voc", "voi", "vom", "von", "vong", "vop", "vot",
    "vu", "vua", "vuc", "vui", "vum", "vun", "vung", "vup", "vut",
    "vuoc", "vuoi", "vuom", "vuon", "vuong", "vuot",
    # X
    "xa", "xac", "xach", "xai", "xam", "xan", "xang", "xanh", "xao", "xap", "xat", "xau", "xay",
    "xe", "xem", "xen", "xeng", "xeo", "xep", "xet",
    "xi", "xic", "xich", "xien", "xieu", "xim", "xin", "xinh", "xip", "xit", "xiu",
    "xo", "xoc", "xoi", "xom", "xon", "xong", "xop", "xot",
    "xu", "xua", "xuc", "xui", "xum", "xun", "xung", "xup", "xut",
    "xuoc", "xuoi", "xuom", "xuon", "xuong", "xuot", "xuyen", "xuyet",
    # Y
    "y", "yeu", "ym"
}

# Curated set of English IT & technical keywords
ENGLISH_IT_KEYWORDS = {
    # Programming concepts & primitives
    "class", "interface", "struct", "enum", "type", "typedef", "function", "method",
    "return", "void", "int", "float", "double", "char", "boolean", "bool", "string",
    "number", "array", "object", "null", "undefined", "true", "false", "var", "let",
    "const", "async", "await", "promise", "yield", "generator", "lambda", "closure",
    "public", "private", "protected", "static", "final", "abstract", "override",
    "extends", "implements", "import", "export", "package", "namespace", "module",
    "try", "catch", "finally", "throw", "throws", "exception", "error", "assert",
    # Web & Frameworks
    "react", "vue", "angular", "svelte", "next", "nuxt", "vite", "webpack", "babel",
    "node", "express", "nestjs", "fastapi", "django", "flask", "spring", "boot",
    "component", "card", "props", "prop", "state", "hook", "hooks", "context",
    "reducer", "dispatch", "store", "redux", "mobx", "zustand", "effect", "memo",
    "ref", "router", "route", "routes", "link", "layout", "render", "re-render",
    "dom", "virtual", "shadow", "template", "view", "controller", "service",
    "repository", "entity", "dto", "model", "schema", "migration", "seed",
    # Database & Storage
    "sql", "nosql", "query", "select", "insert", "update", "delete", "from", "where",
    "join", "inner", "left", "right", "outer", "group", "order", "limit", "offset",
    "index", "primary", "foreign", "key", "keys", "table", "column", "row",
    "database", "db", "redis", "mongo", "mongodb", "postgres", "postgresql",
    "mysql", "mariadb", "oracle", "sqlite", "transaction", "commit", "rollback",
    "lock", "locking", "deadlock", "acid", "crud", "orm", "hibernate", "jpa",
    "cache", "caching", "hit", "miss", "ttl", "memory", "heap", "stack", "dump",
    # Network, API & Cloud
    "api", "rest", "restful", "graphql", "grpc", "soap", "http", "https", "ws",
    "websocket", "socket", "tcp", "udp", "ip", "dns", "url", "uri", "path",
    "host", "port", "header", "headers", "body", "param", "params", "query",
    "payload", "request", "response", "status", "client", "server", "proxy",
    "gateway", "cloud", "aws", "azure", "gcp", "docker", "container", "kubernetes",
    "k8s", "pod", "cluster", "deploy", "deployment", "ci", "cd", "devops",
    "git", "github", "gitlab", "commit", "branch", "merge", "pull", "push",
    "clone", "fork", "fetch", "rebase", "stash", "checkout", "diff", "patch",
    # Architecture & Concepts
    "microservices", "monolith", "monolithic", "distributed", "event", "driven",
    "message", "queue", "kafka", "rabbitmq", "broker", "producer", "consumer",
    "topic", "channel", "worker", "job", "task", "thread", "process", "pool",
    "garbage", "collection", "collector", "jvm", "jre", "jdk", "sdk", "cli",
    "oop", "solid", "dry", "kiss", "design", "pattern", "singleton", "factory",
    "observer", "builder", "adapter", "middleware", "interceptor", "filter",
    "pipe", "guard", "token", "auth", "jwt", "oauth", "login", "logout",
    "user", "role", "permission", "cors", "csrf", "xss", "security", "hash",
    "encryption", "decryption", "cipher", "salt", "bcrypt", "argon",
    # Styling & Frontend
    "css", "html", "sass", "scss", "less", "tailwind", "bootstrap", "material",
    "ui", "ux", "responsive", "flex", "grid", "box", "padding", "margin",
    "border", "radius", "shadow", "hover", "active", "focus", "animation",
    # Data Structures & Algo
    "tree", "binary", "graph", "node", "edge", "list", "linked", "queue",
    "stack", "hashmap", "map", "set", "vector", "heap", "sort", "search",
    "binary", "dfs", "bfs", "dijkstra", "dynamic", "programming", "greedy",
    # Testing & Tooling
    "test", "testing", "unit", "integration", "e2e", "mock", "stub", "spy",
    "jest", "mocha", "chai", "cypress", "playwright", "selenium", "postman"
}

VI_CHARS = set("àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ"
               "ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ")

def is_english_token(token: str) -> bool:
    clean = token.strip(".,?!:;()\"'`[]{}<>/\\|-_+=*&^%$#@~")
    if not clean or not any(c.isalpha() for c in clean):
        return False
        
    lower = clean.lower()

    # 1. Chứa ký tự dấu tiếng Việt -> 100% tiếng Việt (vui, bao, ghi không có dấu nhưng qua bước 9)
    if any(c in VI_CHARS for c in clean):
        return False

    # 2. Chứa ký tự chỉ có trong tiếng Anh (f, j, w, z) -> 100% tiếng Anh
    if re.search(r'[fjwz]', lower):
        return True

    # 3. CamelCase / PascalCase với chữ thường đi liền chữ hoa (useState, TailwindCSS...)
    if re.search(r'[a-z][A-Z]', clean):
        return True

    # 4. Viết tắt 2+ chữ hoa liên tiếp (API, JVM, GC, OOP, HTML, CSS, SQL...)
    if len(clean) >= 2 and clean.isupper():
        return True

    # 5. Khớp chính xác từ khóa kỹ thuật IT tiếng Anh
    if lower in ENGLISH_IT_KEYWORDS:
        return True

    # 6. Chứa tổ hợp phụ âm đầu chỉ có trong tiếng Anh (spring, stream, class, clone, branch, drop...)
    if re.match(r'^(str|spr|scr|spl|cl|cr|br|bl|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tw)[aeiou]', lower):
        return True

    # 7. Chứa tổ hợp phụ âm cuối chỉ có trong tiếng Anh (react, draft, card, task, test, host...)
    if re.search(r'(ct|ft|ld|lt|mp|nd|nk|nt|pt|rd|rk|rn|rt|sk|sp|st)$', lower):
        if lower not in VIETNAMESE_SYLLABLES:
            return True

    # 8. Hậu tố tiếng Anh (collection, session, component, reliable, security, testing...)
    if re.search(r'(tion|sion|ment|ness|able|ible|ity|ance|ence|ing|ed)$', lower):
        if lower not in VIETNAMESE_SYLLABLES:
            return True

    # 9. Nếu thuộc từ điển âm tiết chuẩn tiếng Việt không dấu (vui, bao, ghi, long, nho, gap, chao...) -> 100% TIẾNG VIỆT
    if lower in VIETNAMESE_SYLLABLES:
        return False

    # Mặc định an toàn
    return len(lower) > 4

def split_bilingual_segments(text: str):
    tokens = re.split(r'(\s+)', text)
    segments = []
    current_lang = None
    current_text = []

    for token in tokens:
        if not token:
            continue
        if token.isspace():
            if current_text:
                current_text.append(token)
            continue

        clean_token = token.strip(".,?!:;()\"'`[]{}<>/\\|-_+=*&^%$#@~")
        if not clean_token or not any(c.isalnum() for c in clean_token):
            if current_text:
                current_text.append(token)
            continue

        token_lang = 'en' if is_english_token(token) else 'vi'

        if current_lang is None:
            current_lang = token_lang
            current_text.append(token)
        elif current_lang == token_lang:
            current_text.append(token)
        else:
            segments.append((current_lang, "".join(current_text)))
            current_lang = token_lang
            current_text = [token]

    if current_text:
        segments.append((current_lang, "".join(current_text)))

    return segments

SEGMENT_CACHE = {}
MAX_SEGMENT_CACHE_SIZE = 500
TTS_SEMAPHORE = asyncio.Semaphore(6)

async def gen_segment_audio(text: str, voice: str, rate: str = "+0%", pitch: str = "+0Hz"):
    t = text.strip()
    if not t or not any(c.isalnum() for c in t):
        return b""

    cache_key = f"{voice}|{rate}|{pitch}|{t}"
    cached = SEGMENT_CACHE.get(cache_key)
    if cached:
        return cached

    async with TTS_SEMAPHORE:
        try:
            comm = edge_tts.Communicate(t, voice, rate=rate, pitch=pitch)
            buf = io.BytesIO()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    buf.write(chunk["data"])
            data = buf.getvalue()
            if len(data) > 0:
                if len(SEGMENT_CACHE) >= MAX_SEGMENT_CACHE_SIZE:
                    SEGMENT_CACHE.pop(next(iter(SEGMENT_CACHE)), None)
                SEGMENT_CACHE[cache_key] = data
                return data
        except Exception as e:
            sys.stderr.write(f"Segment Error [{voice}] '{t}': {str(e)}\n")

        # Fallback preserves requested voice so voice never changes unexpectedly
        try:
            fallback_voice = voice if voice else "vi-VN-HoaiMyNeural"
            comm = edge_tts.Communicate(t, fallback_voice, rate=rate, pitch=pitch)
            buf = io.BytesIO()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    buf.write(chunk["data"])
            data = buf.getvalue()
            if len(data) > 0:
                if len(SEGMENT_CACHE) >= MAX_SEGMENT_CACHE_SIZE:
                    SEGMENT_CACHE.pop(next(iter(SEGMENT_CACHE)), None)
                SEGMENT_CACHE[cache_key] = data
            return data
        except Exception:
            return b""

async def handle_tts(request):
    try:
        body = await request.json()
        text = body.get("text", "").strip()
        requested_voice = body.get("voice", "bilingual").strip()
        rate = body.get("rate", "+0%").strip()
        pitch = body.get("pitch", "+0Hz").strip()

        if not text:
            return web.Response(status=400, text="Empty text")

        req_lower = requested_voice.lower()
        if req_lower in ("bilingual", "auto_bilingual", "default", "vi-vn-hoaimyneural", "vi-vn-namminhneural"):
            segments = split_bilingual_segments(text)
            has_english = any(lang == 'en' for lang, _ in segments)
            has_vietnamese = any(lang == 'vi' for lang, _ in segments)

            if has_english and has_vietnamese:
                is_male = "namminh" in req_lower
                vi_v = "vi-VN-NamMinhNeural" if is_male else "vi-VN-HoaiMyNeural"
                en_v = "en-US-GuyNeural" if is_male else "en-US-AriaNeural"

                tasks = []
                for lang, part in segments:
                    v = vi_v if lang == 'vi' else en_v
                    tasks.append(gen_segment_audio(part, v, rate, pitch))
                results = await asyncio.gather(*tasks)
                combined = b"".join(results)
                return web.Response(body=combined, content_type="audio/mpeg")
            elif not has_vietnamese and has_english:
                voice = "en-US-GuyNeural" if "namminh" in req_lower else "en-US-AriaNeural"
            else:
                voice = "vi-VN-NamMinhNeural" if "namminh" in req_lower else "vi-VN-HoaiMyNeural"
        else:
            voice = requested_voice

        audio = await gen_segment_audio(text, voice, rate, pitch)
        return web.Response(body=audio, content_type="audio/mpeg")
    except Exception as e:
        return web.Response(status=500, text=str(e))

async def handle_health(request):
    return web.Response(text="OK")

app = web.Application()
app.router.add_post('/tts', handle_tts)
app.router.add_get('/health', handle_health)

if __name__ == '__main__':
    web.run_app(app, host='127.0.0.1', port=5050, access_log=None)
