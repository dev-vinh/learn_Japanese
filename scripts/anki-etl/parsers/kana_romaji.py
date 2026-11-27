"""Pure-Python Hiragana/Katakana to Hepburn Romaji & Furigana markup helper."""

import re

DIGRAPHS = {
    "きゃ": "kya", "きゅ": "kyu", "きょ": "kyo",
    "しゃ": "sha", "しゅ": "shu", "しょ": "sho",
    "ちゃ": "cha", "ちゅ": "chu", "ちょ": "cho",
    "にゃ": "nya", "にゅ": "nyu", "にょ": "nyo",
    "ひゃ": "hya", "ひゅ": "hyu", "ひょ": "hyo",
    "みゃ": "mya", "みゅ": "myu", "みょ": "myo",
    "りゃ": "rya", "りゅ": "ryu", "りょ": "ryo",
    "ぎゃ": "gya", "ぎゅ": "gyu", "ぎょ": "gyo",
    "じゃ": "ja", "じゅ": "ju", "じょ": "jo",
    "びゃ": "bya", "びゅ": "byu", "びょ": "byo",
    "ぴゃ": "pya", "ぴゅ": "pyu", "ぴょ": "pyo",
    "ふぁ": "fa", "ふぃ": "fi", "ふぇ": "fe", "ふぉ": "fo",
    "てぃ": "ti", "でぃ": "di", "うぃ": "wi", "うぇ": "we", "うぉ": "wo",
}

MONOGRAPHS = {
    "あ": "a", "い": "i", "う": "u", "え": "e", "お": "o",
    "か": "ka", "き": "ki", "く": "ku", "け": "ke", "こ": "ko",
    "さ": "sa", "し": "shi", "す": "su", "せ": "se", "そ": "so",
    "た": "ta", "ち": "chi", "つ": "tsu", "て": "te", "と": "to",
    "な": "na", "に": "ni", "ぬ": "nu", "ね": "ne", "の": "no",
    "は": "ha", "ひ": "hi", "ふ": "fu", "へ": "he", "ほ": "ho",
    "ま": "ma", "み": "mi", "む": "mu", "め": "me", "も": "mo",
    "や": "ya", "ゆ": "yu", "よ": "yo",
    "ら": "ra", "り": "ri", "る": "ru", "れ": "re", "ろ": "ro",
    "わ": "wa", "を": "o", "ん": "n",
    "が": "ga", "ぎ": "gi", "ぐ": "gu", "げ": "ge", "ご": "go",
    "ざ": "za", "じ": "ji", "ず": "zu", "ぜ": "ze", "ぞ": "zo",
    "だ": "da", "ぢ": "ji", "づ": "zu", "で": "de", "ど": "do",
    "ば": "ba", "び": "bi", "ぶ": "bu", "べ": "be", "ぼ": "bo",
    "ぱ": "pa", "ぴ": "pi", "ぷ": "pu", "ぺ": "pe", "ぽ": "po",
    "ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o",
    "ゃ": "ya", "ゅ": "yu", "ょ": "yo",
}

KANJI_RE = re.compile(r"[\u4E00-\u9FFF\u3400-\u4DBF々ヶ]")


def katakana_to_hiragana(text: str) -> str:
    out = []
    for ch in text:
        code = ord(ch)
        if 0x30A1 <= code <= 0x30F6:
            out.append(chr(code - 0x60))
        else:
            out.append(ch)
    return "".join(out)


def kana_to_romaji(kana: str) -> str:
    hira = katakana_to_hiragana(kana or "")
    res = []
    i = 0
    n = len(hira)
    while i < n:
        ch = hira[i]
        if ch == "っ":
            nxt = hira[i + 1 : i + 3]
            rom = DIGRAPHS.get(nxt) or MONOGRAPHS.get(hira[i + 1 : i + 2], "")
            if rom:
                res.append("t" if rom.startswith("ch") else rom[0])
            i += 1
            continue
        if ch == "ー":
            if res and res[-1]:
                res.append(res[-1][-1])
            i += 1
            continue
        if i + 1 < n and hira[i : i + 2] in DIGRAPHS:
            res.append(DIGRAPHS[hira[i : i + 2]])
            i += 2
            continue
        if ch in MONOGRAPHS:
            res.append(MONOGRAPHS[ch])
        else:
            res.append(ch)
        i += 1
    return "".join(res)


def build_furigana_markup(word: str, reading: str) -> str:
    """
    Build ruby markup like 会[あ]う or 青[あお]い when word contains kanji.
    If word has no kanji or equals reading, return word as-is.
    """
    if not word or not reading or word == reading or not KANJI_RE.search(word):
        return word

    # Strip matching trailing okurigana (e.g., 会う / あう -> prefix 会[あ] + suffix う)
    w_end = len(word)
    r_end = len(reading)
    while w_end > 0 and r_end > 0 and word[w_end - 1] == reading[r_end - 1] and not KANJI_RE.match(word[w_end - 1]):
        w_end -= 1
        r_end -= 1

    # Strip matching leading kana (e.g., お茶 / おちゃ -> お + 茶[ちゃ])
    w_start = 0
    r_start = 0
    while w_start < w_end and r_start < r_end and word[w_start] == reading[r_start] and not KANJI_RE.match(word[w_start]):
        w_start += 1
        r_start += 1

    core_word = word[w_start:w_end]
    core_read = reading[r_start:r_end]
    if not core_word or not core_read:
        return f"{word}[{reading}]"
    return f"{word[:w_start]}{core_word}[{core_read}]{word[w_end:]}"
