/*
# PLEASE DO NOT REMOVE OR CHANGE THIS COPYRIGHT BLOCK
#====================================================================
#
#  Tanzil Quran Text (Uthmani, Version 1.1)
#  Copyright (C) 2007-2026 Tanzil Project
#  License: Creative Commons Attribution 3.0
#
#  This copy of the Quran text is carefully produced, highly
#  verified and continuously monitored by a group of specialists
#  at Tanzil Project.
#
#  TERMS OF USE:
#
#  - Permission is granted to copy and distribute verbatim copies
#    of this text, but CHANGING IT IS NOT ALLOWED.
#
#  - This Quran text can be used in any website or application,
#    provided that its source (Tanzil Project) is clearly indicated,
#    and a link is made to tanzil.net to enable users to keep
#    track of changes.
#
#  - This copyright notice shall be included in all verbatim copies
#    of the text, and shall be reproduced appropriately in all files
#    derived from or containing substantial portion of this text.
#
#  Please check updates at: http://tanzil.net/updates/
#
#====================================================================
*/

export type SurahMeta = readonly [number, string, 'مكية' | 'مدنية', number];
export type JuzStart = readonly [number, number, number];

export const TANZIL_BISMILLAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

export const SURAHS: readonly SurahMeta[] = [
  [1, 'الفاتحة', 'مكية', 7], [2, 'البقرة', 'مدنية', 286], [3, 'آل عمران', 'مدنية', 200], [4, 'النساء', 'مدنية', 176], [5, 'المائدة', 'مدنية', 120], [6, 'الأنعام', 'مكية', 165],
  [7, 'الأعراف', 'مكية', 206], [8, 'الأنفال', 'مدنية', 75], [9, 'التوبة', 'مدنية', 129], [10, 'يونس', 'مكية', 109], [11, 'هود', 'مكية', 123], [12, 'يوسف', 'مكية', 111],
  [13, 'الرعد', 'مدنية', 43], [14, 'إبراهيم', 'مكية', 52], [15, 'الحجر', 'مكية', 99], [16, 'النحل', 'مكية', 128], [17, 'الإسراء', 'مكية', 111], [18, 'الكهف', 'مكية', 110],
  [19, 'مريم', 'مكية', 98], [20, 'طه', 'مكية', 135], [21, 'الأنبياء', 'مكية', 112], [22, 'الحج', 'مدنية', 78], [23, 'المؤمنون', 'مكية', 118], [24, 'النور', 'مدنية', 64],
  [25, 'الفرقان', 'مكية', 77], [26, 'الشعراء', 'مكية', 227], [27, 'النمل', 'مكية', 93], [28, 'القصص', 'مكية', 88], [29, 'العنكبوت', 'مكية', 69], [30, 'الروم', 'مكية', 60],
  [31, 'لقمان', 'مكية', 34], [32, 'السجدة', 'مكية', 30], [33, 'الأحزاب', 'مدنية', 73], [34, 'سبأ', 'مكية', 54], [35, 'فاطر', 'مكية', 45], [36, 'يس', 'مكية', 83],
  [37, 'الصافات', 'مكية', 182], [38, 'ص', 'مكية', 88], [39, 'الزمر', 'مكية', 75], [40, 'غافر', 'مكية', 85], [41, 'فصلت', 'مكية', 54], [42, 'الشورى', 'مكية', 53],
  [43, 'الزخرف', 'مكية', 89], [44, 'الدخان', 'مكية', 59], [45, 'الجاثية', 'مكية', 37], [46, 'الأحقاف', 'مكية', 35], [47, 'محمد', 'مدنية', 38], [48, 'الفتح', 'مدنية', 29],
  [49, 'الحجرات', 'مدنية', 18], [50, 'ق', 'مكية', 45], [51, 'الذاريات', 'مكية', 60], [52, 'الطور', 'مكية', 49], [53, 'النجم', 'مكية', 62], [54, 'القمر', 'مكية', 55],
  [55, 'الرحمن', 'مدنية', 78], [56, 'الواقعة', 'مكية', 96], [57, 'الحديد', 'مدنية', 29], [58, 'المجادلة', 'مدنية', 22], [59, 'الحشر', 'مدنية', 24], [60, 'الممتحنة', 'مدنية', 13],
  [61, 'الصف', 'مدنية', 14], [62, 'الجمعة', 'مدنية', 11], [63, 'المنافقون', 'مدنية', 11], [64, 'التغابن', 'مدنية', 18], [65, 'الطلاق', 'مدنية', 12], [66, 'التحريم', 'مدنية', 12],
  [67, 'الملك', 'مكية', 30], [68, 'القلم', 'مكية', 52], [69, 'الحاقة', 'مكية', 52], [70, 'المعارج', 'مكية', 44], [71, 'نوح', 'مكية', 28], [72, 'الجن', 'مكية', 28],
  [73, 'المزمل', 'مكية', 20], [74, 'المدثر', 'مكية', 56], [75, 'القيامة', 'مكية', 40], [76, 'الإنسان', 'مدنية', 31], [77, 'المرسلات', 'مكية', 50], [78, 'النبأ', 'مكية', 40],
  [79, 'النازعات', 'مكية', 46], [80, 'عبس', 'مكية', 42], [81, 'التكوير', 'مكية', 29], [82, 'الانفطار', 'مكية', 19], [83, 'المطففين', 'مكية', 36], [84, 'الانشقاق', 'مكية', 25],
  [85, 'البروج', 'مكية', 22], [86, 'الطارق', 'مكية', 17], [87, 'الأعلى', 'مكية', 19], [88, 'الغاشية', 'مكية', 26], [89, 'الفجر', 'مكية', 30], [90, 'البلد', 'مكية', 20],
  [91, 'الشمس', 'مكية', 15], [92, 'الليل', 'مكية', 21], [93, 'الضحى', 'مكية', 11], [94, 'الشرح', 'مكية', 8], [95, 'التين', 'مكية', 8], [96, 'العلق', 'مكية', 19],
  [97, 'القدر', 'مكية', 5], [98, 'البينة', 'مدنية', 8], [99, 'الزلزلة', 'مدنية', 8], [100, 'العاديات', 'مكية', 11], [101, 'القارعة', 'مكية', 11], [102, 'التكاثر', 'مكية', 8],
  [103, 'العصر', 'مكية', 3], [104, 'الهمزة', 'مكية', 9], [105, 'الفيل', 'مكية', 5], [106, 'قريش', 'مكية', 4], [107, 'الماعون', 'مكية', 7], [108, 'الكوثر', 'مكية', 3],
  [109, 'الكافرون', 'مكية', 6], [110, 'النصر', 'مدنية', 3], [111, 'المسد', 'مكية', 5], [112, 'الإخلاص', 'مكية', 4], [113, 'الفلق', 'مكية', 5], [114, 'الناس', 'مكية', 6],
];

export const JUZ_STARTS: readonly JuzStart[] = [
  [1, 1, 1], [2, 2, 142], [3, 2, 253], [4, 3, 93], [5, 4, 24],
  [6, 4, 148], [7, 5, 82], [8, 6, 111], [9, 7, 88], [10, 8, 41],
  [11, 9, 93], [12, 11, 6], [13, 12, 53], [14, 15, 1], [15, 17, 1],
  [16, 18, 75], [17, 21, 1], [18, 23, 1], [19, 25, 21], [20, 27, 56],
  [21, 29, 46], [22, 33, 31], [23, 36, 28], [24, 39, 32], [25, 41, 47],
  [26, 46, 1], [27, 51, 31], [28, 58, 1], [29, 67, 1], [30, 78, 1],
];

export function getJuzForAyah(surahNum: number, ayahNum = 1): number {
  let juz = 1;
  for (const [j, s, a] of JUZ_STARTS) {
    if (surahNum > s || (surahNum === s && ayahNum >= a)) {
      juz = j;
    } else {
      break;
    }
  }
  return juz;
}

export function normalizeArabic(text: string): string {
  return String(text || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripLeadingBismillah(surahNum: number, ayahIndex: number, text: string): string {
  let display = String(text);
  if (ayahIndex === 0 && surahNum !== 1 && surahNum !== 9) {
    if (display.startsWith(`${TANZIL_BISMILLAH} `)) {
      display = display.slice(TANZIL_BISMILLAH.length + 1);
    } else if (display.startsWith(TANZIL_BISMILLAH)) {
      display = display.slice(TANZIL_BISMILLAH.length).trimStart();
    }
  }
  return display;
}

export function parseTanzilContent(fileName: string, content: string): Record<number, string[]> {
  const parsed: Record<number, string[]> = {};
  if (fileName.toLowerCase().endsWith('.xml') || content.trim().startsWith('<')) {
    try {
      const doc = new DOMParser().parseFromString(content, 'text/xml');
      doc.querySelectorAll('sura').forEach((sEl) => {
        const sNum = Number(sEl.getAttribute('index'));
        if (!sNum || sNum < 1 || sNum > 114) return;
        const ayas: string[] = [];
        sEl.querySelectorAll('aya').forEach((aEl) => {
          const t = aEl.getAttribute('text');
          if (t) ayas.push(t);
        });
        if (ayas.length) parsed[sNum] = ayas;
      });
    } catch {
      // ignore invalid XML
    }
  } else {
    const lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));

    if (lines.some((l) => l.includes('|'))) {
      lines.forEach((line) => {
        const parts = line.split('|');
        if (parts.length >= 3) {
          const sNum = Number(parts[0]);
          const txt = parts.slice(2).join('|').trim();
          if (sNum >= 1 && sNum <= 114 && txt) {
            if (!parsed[sNum]) parsed[sNum] = [];
            parsed[sNum].push(txt);
          }
        }
      });
    } else if (lines.length >= 6236) {
      let cursor = 0;
      for (const [sNum, , , count] of SURAHS) {
        parsed[sNum] = lines.slice(cursor, cursor + count);
        cursor += count;
      }
    }
  }
  return parsed;
}
