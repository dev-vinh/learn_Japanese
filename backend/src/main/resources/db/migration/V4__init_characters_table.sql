-- V4: Complete Japanese Characters table (Full Hiragana 104, Katakana 104, and JLPT Kanji)

CREATE TABLE characters (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    script_type ENUM('HIRAGANA', 'KATAKANA', 'KANJI') NOT NULL,
    char_group ENUM('SEION', 'DAKUTEN', 'HANDAKUTEN', 'YOON', 'KANJI_N5', 'KANJI_N4') NOT NULL,
    row_name VARCHAR(20) NOT NULL,
    col_index INT NOT NULL DEFAULT 0,
    symbol VARCHAR(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_cs NOT NULL,
    romaji VARCHAR(20) NOT NULL,
    onyomi VARCHAR(100) NULL,
    kunyomi VARCHAR(100) NULL,
    meaning_vi VARCHAR(200) NULL,
    strokes INT NULL,
    display_order INT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_characters_script_symbol (script_type, symbol),
    KEY idx_characters_script_group_order (script_type, char_group, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ==================== HIRAGANA: SEION (46) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('HIRAGANA','SEION','a',0,'あ','a',1),('HIRAGANA','SEION','a',1,'い','i',2),('HIRAGANA','SEION','a',2,'う','u',3),('HIRAGANA','SEION','a',3,'え','e',4),('HIRAGANA','SEION','a',4,'お','o',5),
('HIRAGANA','SEION','ka',0,'か','ka',6),('HIRAGANA','SEION','ka',1,'き','ki',7),('HIRAGANA','SEION','ka',2,'く','ku',8),('HIRAGANA','SEION','ka',3,'け','ke',9),('HIRAGANA','SEION','ka',4,'こ','ko',10),
('HIRAGANA','SEION','sa',0,'さ','sa',11),('HIRAGANA','SEION','sa',1,'し','shi',12),('HIRAGANA','SEION','sa',2,'す','su',13),('HIRAGANA','SEION','sa',3,'せ','se',14),('HIRAGANA','SEION','sa',4,'そ','so',15),
('HIRAGANA','SEION','ta',0,'た','ta',16),('HIRAGANA','SEION','ta',1,'ち','chi',17),('HIRAGANA','SEION','ta',2,'つ','tsu',18),('HIRAGANA','SEION','ta',3,'て','te',19),('HIRAGANA','SEION','ta',4,'と','to',20),
('HIRAGANA','SEION','na',0,'な','na',21),('HIRAGANA','SEION','na',1,'に','ni',22),('HIRAGANA','SEION','na',2,'ぬ','nu',23),('HIRAGANA','SEION','na',3,'ね','ne',24),('HIRAGANA','SEION','na',4,'の','no',25),
('HIRAGANA','SEION','ha',0,'は','ha',26),('HIRAGANA','SEION','ha',1,'ひ','hi',27),('HIRAGANA','SEION','ha',2,'ふ','fu',28),('HIRAGANA','SEION','ha',3,'へ','he',29),('HIRAGANA','SEION','ha',4,'ほ','ho',30),
('HIRAGANA','SEION','ma',0,'ま','ma',31),('HIRAGANA','SEION','ma',1,'み','mi',32),('HIRAGANA','SEION','ma',2,'む','mu',33),('HIRAGANA','SEION','ma',3,'め','me',34),('HIRAGANA','SEION','ma',4,'も','mo',35),
('HIRAGANA','SEION','ya',0,'や','ya',36),('HIRAGANA','SEION','ya',2,'ゆ','yu',37),('HIRAGANA','SEION','ya',4,'よ','yo',38),
('HIRAGANA','SEION','ra',0,'ら','ra',39),('HIRAGANA','SEION','ra',1,'り','ri',40),('HIRAGANA','SEION','ra',2,'る','ru',41),('HIRAGANA','SEION','ra',3,'れ','re',42),('HIRAGANA','SEION','ra',4,'ろ','ro',43),
('HIRAGANA','SEION','wa',0,'わ','wa',44),('HIRAGANA','SEION','wa',4,'を','wo',45),
('HIRAGANA','SEION','n',0,'ん','n',46);

-- ==================== HIRAGANA: DAKUTEN (20: ga, za, da, ba) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('HIRAGANA','DAKUTEN','ga',0,'が','ga',47),('HIRAGANA','DAKUTEN','ga',1,'ぎ','gi',48),('HIRAGANA','DAKUTEN','ga',2,'ぐ','gu',49),('HIRAGANA','DAKUTEN','ga',3,'げ','ge',50),('HIRAGANA','DAKUTEN','ga',4,'ご','go',51),
('HIRAGANA','DAKUTEN','za',0,'ざ','za',52),('HIRAGANA','DAKUTEN','za',1,'じ','ji',53),('HIRAGANA','DAKUTEN','za',2,'ず','zu',54),('HIRAGANA','DAKUTEN','za',3,'ぜ','ze',55),('HIRAGANA','DAKUTEN','za',4,'ぞ','zo',56),
('HIRAGANA','DAKUTEN','da',0,'だ','da',57),('HIRAGANA','DAKUTEN','da',1,'ぢ','ji (di)',58),('HIRAGANA','DAKUTEN','da',2,'づ','zu (du)',59),('HIRAGANA','DAKUTEN','da',3,'で','de',60),('HIRAGANA','DAKUTEN','da',4,'ど','do',61),
('HIRAGANA','DAKUTEN','ba',0,'ば','ba',62),('HIRAGANA','DAKUTEN','ba',1,'び','bi',63),('HIRAGANA','DAKUTEN','ba',2,'ぶ','bu',64),('HIRAGANA','DAKUTEN','ba',3,'べ','be',65),('HIRAGANA','DAKUTEN','ba',4,'ぼ','bo',66);

-- ==================== HIRAGANA: HANDAKUTEN (5: pa) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('HIRAGANA','HANDAKUTEN','pa',0,'ぱ','pa',67),('HIRAGANA','HANDAKUTEN','pa',1,'ぴ','pi',68),('HIRAGANA','HANDAKUTEN','pa',2,'ぷ','pu',69),('HIRAGANA','HANDAKUTEN','pa',3,'ぺ','pe',70),('HIRAGANA','HANDAKUTEN','pa',4,'ぽ','po',71);

-- ==================== HIRAGANA: YOON (33: kya..pyo) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('HIRAGANA','YOON','kya',0,'きゃ','kya',72),('HIRAGANA','YOON','kya',1,'きゅ','kyu',73),('HIRAGANA','YOON','kya',2,'きょ','kyo',74),
('HIRAGANA','YOON','sha',0,'しゃ','sha',75),('HIRAGANA','YOON','sha',1,'しゅ','shu',76),('HIRAGANA','YOON','sha',2,'しょ','sho',77),
('HIRAGANA','YOON','cha',0,'ちゃ','cha',78),('HIRAGANA','YOON','cha',1,'ちゅ','chu',79),('HIRAGANA','YOON','cha',2,'ちょ','cho',80),
('HIRAGANA','YOON','nya',0,'にゃ','nya',81),('HIRAGANA','YOON','nya',1,'にゅ','nyu',82),('HIRAGANA','YOON','nya',2,'にょ','nyo',83),
('HIRAGANA','YOON','hya',0,'ひゃ','hya',84),('HIRAGANA','YOON','hya',1,'ひゅ','hyu',85),('HIRAGANA','YOON','hya',2,'ひょ','hyo',86),
('HIRAGANA','YOON','mya',0,'みゃ','mya',87),('HIRAGANA','YOON','mya',1,'みゅ','myu',88),('HIRAGANA','YOON','mya',2,'みょ','myo',89),
('HIRAGANA','YOON','rya',0,'りゃ','rya',90),('HIRAGANA','YOON','rya',1,'りゅ','ryu',91),('HIRAGANA','YOON','rya',2,'りょ','ryo',92),
('HIRAGANA','YOON','gya',0,'ぎゃ','gya',93),('HIRAGANA','YOON','gya',1,'ぎゅ','gyu',94),('HIRAGANA','YOON','gya',2,'ぎょ','gyo',95),
('HIRAGANA','YOON','ja',0,'じゃ','ja',96),('HIRAGANA','YOON','ja',1,'じゅ','ju',97),('HIRAGANA','YOON','ja',2,'じょ','jo',98),
('HIRAGANA','YOON','bya',0,'びゃ','bya',99),('HIRAGANA','YOON','bya',1,'びゅ','byu',100),('HIRAGANA','YOON','bya',2,'びょ','byo',101),
('HIRAGANA','YOON','pya',0,'ぴゃ','pya',102),('HIRAGANA','YOON','pya',1,'ぴゅ','pyu',103),('HIRAGANA','YOON','pya',2,'ぴょ','pyo',104);

-- ==================== KATAKANA: SEION (46) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('KATAKANA','SEION','a',0,'ア','a',1),('KATAKANA','SEION','a',1,'イ','i',2),('KATAKANA','SEION','a',2,'ウ','u',3),('KATAKANA','SEION','a',3,'エ','e',4),('KATAKANA','SEION','a',4,'オ','o',5),
('KATAKANA','SEION','ka',0,'カ','ka',6),('KATAKANA','SEION','ka',1,'キ','ki',7),('KATAKANA','SEION','ka',2,'ク','ku',8),('KATAKANA','SEION','ka',3,'ケ','ke',9),('KATAKANA','SEION','ka',4,'コ','ko',10),
('KATAKANA','SEION','sa',0,'サ','sa',11),('KATAKANA','SEION','sa',1,'シ','shi',12),('KATAKANA','SEION','sa',2,'ス','su',13),('KATAKANA','SEION','sa',3,'セ','se',14),('KATAKANA','SEION','sa',4,'ソ','so',15),
('KATAKANA','SEION','ta',0,'タ','ta',16),('KATAKANA','SEION','ta',1,'チ','chi',17),('KATAKANA','SEION','ta',2,'ツ','tsu',18),('KATAKANA','SEION','ta',3,'テ','te',19),('KATAKANA','SEION','ta',4,'ト','to',20),
('KATAKANA','SEION','na',0,'ナ','na',21),('KATAKANA','SEION','na',1,'ニ','ni',22),('KATAKANA','SEION','na',2,'ヌ','nu',23),('KATAKANA','SEION','na',3,'ネ','ne',24),('KATAKANA','SEION','na',4,'ノ','no',25),
('KATAKANA','SEION','ha',0,'ハ','ha',26),('KATAKANA','SEION','ha',1,'ヒ','hi',27),('KATAKANA','SEION','ha',2,'フ','fu',28),('KATAKANA','SEION','ha',3,'ヘ','he',29),('KATAKANA','SEION','ha',4,'ホ','ho',30),
('KATAKANA','SEION','ma',0,'マ','ma',31),('KATAKANA','SEION','ma',1,'ミ','mi',32),('KATAKANA','SEION','ma',2,'ム','mu',33),('KATAKANA','SEION','ma',3,'メ','me',34),('KATAKANA','SEION','ma',4,'モ','mo',35),
('KATAKANA','SEION','ya',0,'ヤ','ya',36),('KATAKANA','SEION','ya',2,'ユ','yu',37),('KATAKANA','SEION','ya',4,'ヨ','yo',38),
('KATAKANA','SEION','ra',0,'ラ','ra',39),('KATAKANA','SEION','ra',1,'リ','ri',40),('KATAKANA','SEION','ra',2,'ル','ru',41),('KATAKANA','SEION','ra',3,'レ','re',42),('KATAKANA','SEION','ra',4,'ロ','ro',43),
('KATAKANA','SEION','wa',0,'ワ','wa',44),('KATAKANA','SEION','wa',4,'ヲ','wo',45),
('KATAKANA','SEION','n',0,'ン','n',46);

-- ==================== KATAKANA: DAKUTEN (20: ga, za, da, ba) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('KATAKANA','DAKUTEN','ga',0,'ガ','ga',47),('KATAKANA','DAKUTEN','ga',1,'ギ','gi',48),('KATAKANA','DAKUTEN','ga',2,'グ','gu',49),('KATAKANA','DAKUTEN','ga',3,'ゲ','ge',50),('KATAKANA','DAKUTEN','ga',4,'ゴ','go',51),
('KATAKANA','DAKUTEN','za',0,'ザ','za',52),('KATAKANA','DAKUTEN','za',1,'ジ','ji',53),('KATAKANA','DAKUTEN','za',2,'ズ','zu',54),('KATAKANA','DAKUTEN','za',3,'ゼ','ze',55),('KATAKANA','DAKUTEN','za',4,'ゾ','zo',56),
('KATAKANA','DAKUTEN','da',0,'ダ','da',57),('KATAKANA','DAKUTEN','da',1,'ヂ','ji (di)',58),('KATAKANA','DAKUTEN','da',2,'ヅ','zu (du)',59),('KATAKANA','DAKUTEN','da',3,'デ','de',60),('KATAKANA','DAKUTEN','da',4,'ド','do',61),
('KATAKANA','DAKUTEN','ba',0,'バ','ba',62),('KATAKANA','DAKUTEN','ba',1,'ビ','bi',63),('KATAKANA','DAKUTEN','ba',2,'ブ','bu',64),('KATAKANA','DAKUTEN','ba',3,'ベ','be',65),('KATAKANA','DAKUTEN','ba',4,'ボ','bo',66);

-- ==================== KATAKANA: HANDAKUTEN (5: pa) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('KATAKANA','HANDAKUTEN','pa',0,'パ','pa',67),('KATAKANA','HANDAKUTEN','pa',1,'ピ','pi',68),('KATAKANA','HANDAKUTEN','pa',2,'プ','pu',69),('KATAKANA','HANDAKUTEN','pa',3,'ペ','pe',70),('KATAKANA','HANDAKUTEN','pa',4,'ポ','po',71);

-- ==================== KATAKANA: YOON (33: kya..pyo) ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, display_order) VALUES
('KATAKANA','YOON','kya',0,'キャ','kya',72),('KATAKANA','YOON','kya',1,'キュ','kyu',73),('KATAKANA','YOON','kya',2,'キョ','kyo',74),
('KATAKANA','YOON','sha',0,'シャ','sha',75),('KATAKANA','YOON','sha',1,'シュ','shu',76),('KATAKANA','YOON','sha',2,'ショ','sho',77),
('KATAKANA','YOON','cha',0,'チャ','cha',78),('KATAKANA','YOON','cha',1,'チュ','chu',79),('KATAKANA','YOON','cha',2,'チョ','cho',80),
('KATAKANA','YOON','nya',0,'ニャ','nya',81),('KATAKANA','YOON','nya',1,'ニュ','nyu',82),('KATAKANA','YOON','nya',2,'ニョ','nyo',83),
('KATAKANA','YOON','hya',0,'ヒャ','hya',84),('KATAKANA','YOON','hya',1,'ヒュ','hyu',85),('KATAKANA','YOON','hya',2,'ヒョ','hyo',86),
('KATAKANA','YOON','mya',0,'ミャ','mya',87),('KATAKANA','YOON','mya',1,'ミュ','myu',88),('KATAKANA','YOON','mya',2,'ミョ','myo',89),
('KATAKANA','YOON','rya',0,'リャ','rya',90),('KATAKANA','YOON','rya',1,'リュ','ryu',91),('KATAKANA','YOON','rya',2,'リョ','ryo',92),
('KATAKANA','YOON','gya',0,'ギャ','gya',93),('KATAKANA','YOON','gya',1,'ギュ','gyu',94),('KATAKANA','YOON','gya',2,'ギョ','gyo',95),
('KATAKANA','YOON','ja',0,'ジャ','ja',96),('KATAKANA','YOON','ja',1,'ジュ','ju',97),('KATAKANA','YOON','ja',2,'ジョ','jo',98),
('KATAKANA','YOON','bya',0,'ビャ','bya',99),('KATAKANA','YOON','bya',1,'ビュ','byu',100),('KATAKANA','YOON','bya',2,'ビョ','byo',101),
('KATAKANA','YOON','pya',0,'ピャ','pya',102),('KATAKANA','YOON','pya',1,'ピュ','pyu',103),('KATAKANA','YOON','pya',2,'ピョ','pyo',104);

-- ==================== KANJI: JLPT N5 CORE ====================
INSERT INTO characters (script_type, char_group, row_name, col_index, symbol, romaji, onyomi, kunyomi, meaning_vi, strokes, display_order) VALUES
('KANJI','KANJI_N5','N5',0,'日','nichi / hi','ニチ・ジツ','ひ・か','Ngày, mặt trời',4,1),
('KANJI','KANJI_N5','N5',0,'月','getsu / tsuki','ゲツ・ガツ','つき','Tháng, mặt trăng',4,2),
('KANJI','KANJI_N5','N5',0,'火','ka / hi','カ','ひ','Lửa, thứ Ba',4,3),
('KANJI','KANJI_N5','N5',0,'水','sui / mizu','スイ','みず','Nước, thứ Tư',4,4),
('KANJI','KANJI_N5','N5',0,'木','moku / ki','モク・ボク','き','Cây, gỗ, thứ Năm',4,5),
('KANJI','KANJI_N5','N5',0,'金','kin / kane','キン・コン','かね','Vàng, tiền, thứ Sáu',8,6),
('KANJI','KANJI_N5','N5',0,'土','do / tsuchi','ド・ト','つち','Đất, thứ Bảy',3,7),
('KANJI','KANJI_N5','N5',0,'人','jin / hito','ジン・ニン','ひと','Người',2,8),
('KANJI','KANJI_N5','N5',0,'山','san / yama','サン','やま','Núi',3,9),
('KANJI','KANJI_N5','N5',0,'川','sen / kawa','セン','かわ','Sông',3,10),
('KANJI','KANJI_N5','N5',0,'田','den / ta','デン','た','Ruộng lúa',5,11),
('KANJI','KANJI_N5','N5',0,'口','kou / kuchi','コウ・ク','くち','Miệng, lối vào',3,12),
('KANJI','KANJI_N5','N5',0,'目','moku / me','モク','め','Mắt',5,13),
('KANJI','KANJI_N5','N5',0,'耳','ji / mimi','ジ','みみ','Tai',6,14),
('KANJI','KANJI_N5','N5',0,'手','shu / te','シュ','て','Tay',4,15),
('KANJI','KANJI_N5','N5',0,'足','soku / ashi','ソク','あし・た(りる)','Chân, đầy đủ',7,16),
('KANJI','KANJI_N5','N5',0,'大','dai / ookii','ダイ・タイ','おお(きい)','To, lớn',3,17),
('KANJI','KANJI_N5','N5',0,'小','shou / chiisai','ショウ','ちい(さい)','Nhỏ, bé',3,18),
('KANJI','KANJI_N5','N5',0,'中','chuu / naka','チュウ','なか','Bên trong, ở giữa',4,19),
('KANJI','KANJI_N5','N5',0,'上','jou / ue','ジョウ','うえ・あ(がる)','Trên, lên',3,20),
('KANJI','KANJI_N5','N5',0,'下','ka / shita','カ・ゲ','した・さ(がる)','Dưới, xuống',3,21),
('KANJI','KANJI_N5','N5',0,'左','sa / hidari','サ','ひだり','Bên trái',5,22),
('KANJI','KANJI_N5','N5',0,'右','uu / migi','ウ・ユウ','みぎ','Bên phải',5,23),
('KANJI','KANJI_N5','N5',0,'食','shoku / taberu','ショク','た(べる)','Ăn, thực phẩm',9,24),
('KANJI','KANJI_N5','N5',0,'飲','in / nomu','イン','の(む)','Uống',12,25),
('KANJI','KANJI_N5','N5',0,'見','ken / miru','ケン','み(る)','Nhìn, xem',7,26),
('KANJI','KANJI_N5','N5',0,'聞','bun / kiku','ブン・モン','き(く)','Nghe, hỏi',14,27),
('KANJI','KANJI_N5','N5',0,'話','wa / hanasu','ワ','はな(す)・はなし','Nói chuyện',13,28),
('KANJI','KANJI_N5','N5',0,'読','doku / yomu','ドク','よ(む)','Đọc',14,29),
('KANJI','KANJI_N5','N5',0,'書','sho / kaku','ショ','か(く)','Viết, sách',10,30),
('KANJI','KANJI_N5','N5',0,'行','kou / iku','コウ・ギョウ','い(く)・ゆ(く)','Đi',6,31),
('KANJI','KANJI_N5','N5',0,'来','rai / kuru','ライ','く(る)','Đến',7,32),
('KANJI','KANJI_N5','N5',0,'学','gaku / manabu','ガク','まな(ぶ)','Học',8,33),
('KANJI','KANJI_N5','N5',0,'校','kou','コウ','','Trường học',10,34),
('KANJI','KANJI_N5','N5',0,'生','sei / ikiru','セイ・ショウ','い(きる)・う(まれる)','Sống, sinh ra',5,35),
('KANJI','KANJI_N5','N5',0,'先','sen / saki','セン','さき','Trước, tiên sinh',6,36),
('KANJI','KANJI_N5','N5',0,'語','go / kataru','ゴ','かた(る)','Ngôn ngữ, từ',14,37),
('KANJI','KANJI_N5','N5',0,'本','hon / moto','ホン','もと','Sách, gốc rễ, Nhật Bản',5,38),
('KANJI','KANJI_N5','N5',0,'時','ji / toki','ジ','とき','Thời gian, giờ',10,39),
('KANJI','KANJI_N5','N5',0,'間','kan / aida','カン・ケン','あいだ・ま','Khoảng thời gian, ở giữa',12,40);
