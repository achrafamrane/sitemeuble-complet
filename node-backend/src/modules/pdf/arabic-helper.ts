/**
 * Arabic Text Shaping & BiDi helper for PDFKit
 * Converts logical Arabic characters to their presentation glyph forms
 * and reverses them for left-to-right rendering engines.
 */

// Mapping table: [isolated, final, initial, medial, canConnectNext]
const ARABIC_TABLE: Record<number, [number, number, number, number, boolean]> = {
  0x0621: [0xFE80, 0xFE80, 0xFE80, 0xFE80, false], // Hamza
  0x0622: [0xFE81, 0xFE82, 0xFE81, 0xFE82, false], // Alef with madda
  0x0623: [0xFE83, 0xFE84, 0xFE83, 0xFE84, false], // Alef with hamza above
  0x0624: [0xFE85, 0xFE86, 0xFE85, 0xFE86, false], // Waw with hamza
  0x0625: [0xFE87, 0xFE88, 0xFE87, 0xFE88, false], // Alef with hamza below
  0x0626: [0xFE89, 0xFE8A, 0xFE8B, 0xFE8C, true],  // Ya with hamza
  0x0627: [0xFE8D, 0xFE8E, 0xFE8D, 0xFE8E, false], // Alef
  0x0628: [0xFE8F, 0xFE90, 0xFE91, 0xFE92, true],  // Ba
  0x0629: [0xFE93, 0xFE94, 0xFE93, 0xFE94, false], // Ta marbuta
  0x062A: [0xFE95, 0xFE96, 0xFE97, 0xFE98, true],  // Ta
  0x062B: [0xFE99, 0xFE9A, 0xFE9B, 0xFE9C, true],  // Tha
  0x062C: [0xFE9D, 0xFE9E, 0xFE9F, 0xFEA0, true],  // Jim
  0x062D: [0xFEA1, 0xFEA2, 0xFEA3, 0xFEA4, true],  // Ha
  0x062E: [0xFEA5, 0xFEA6, 0xFEA7, 0xFEA8, true],  // Kha
  0x062F: [0xFEA9, 0xFEAA, 0xFEA9, 0xFEAA, false], // Dal
  0x0630: [0xFEAB, 0xFEAC, 0xFEAB, 0xFEAC, false], // Dhal
  0x0631: [0xFEAD, 0xFEAE, 0xFEAD, 0xFEAE, false], // Ra
  0x0632: [0xFEAF, 0xFEB0, 0xFEAF, 0xFEB0, false], // Zay
  0x0633: [0xFEB1, 0xFEB2, 0xFEB3, 0xFEB4, true],  // Sin
  0x0634: [0xFEB5, 0xFEB6, 0xFEB7, 0xFEB8, true],  // Shin
  0x0635: [0xFEB9, 0xFEBA, 0xFEBB, 0xFEBC, true],  // Sad
  0x0636: [0xFEBD, 0xFEBE, 0xFEBF, 0xFEC0, true],  // Dad
  0x0637: [0xFEC1, 0xFEC2, 0xFEC3, 0xFEC4, true],  // Tah
  0x0638: [0xFEC5, 0xFEC6, 0xFEC7, 0xFEC8, true],  // Zah
  0x0639: [0xFEC9, 0xFECA, 0xFECB, 0xFECC, true],  // Ain
  0x063A: [0xFECD, 0xFECE, 0xFECF, 0xFED0, true],  // Ghain
  0x0641: [0xFED1, 0xFED2, 0xFED3, 0xFED4, true],  // Fa
  0x0642: [0xFED5, 0xFED6, 0xFED7, 0xFED8, true],  // Qaf
  0x0643: [0xFED9, 0xFEDA, 0xFEDB, 0xFEDC, true],  // Kaf
  0x0644: [0xFEDD, 0xFEDE, 0xFEDF, 0xFEE0, true],  // Lam
  0x0645: [0xFEE1, 0xFEE2, 0xFEE3, 0xFEE4, true],  // Mim
  0x0646: [0xFEE5, 0xFEE6, 0xFEE7, 0xFEE8, true],  // Noon
  0x0647: [0xFEE9, 0xFEEA, 0xFEEB, 0xFEEC, true],  // Ha
  0x0648: [0xFEED, 0xFEEE, 0xFEED, 0xFEEE, false], // Waw
  0x0649: [0xFEEF, 0xFEF0, 0xFEEF, 0xFEF0, false], // Alef Maksura
  0x064A: [0xFEF1, 0xFEF2, 0xFEF3, 0xFEF4, true],  // Ya
  0x067E: [0xFB56, 0xFB57, 0xFB58, 0xFB59, true],  // Peh
  0x0686: [0xFB7A, 0xFB7B, 0xFB7C, 0xFB7D, true],  // Tcheh
  0x0698: [0xFB8A, 0xFB8B, 0xFB8A, 0xFB8B, false], // Jeh
  0x06AF: [0xFB92, 0xFB93, 0xFB94, 0xFB95, true],  // Gaf
};

// Check if string contains Arabic characters
export function isArabic(text: string): boolean {
  if (!text) return false;
  return /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

// Convert Lam + Alef combinations to ligatures
function applyLamAlef(text: string): string {
  return text
    .replace(/\u0644\u0622/g, '\uFEF5') // Lam + Alef with madda
    .replace(/\u0644\u0623/g, '\uFEF7') // Lam + Alef with hamza above
    .replace(/\u0644\u0625/g, '\uFEF9') // Lam + Alef with hamza below
    .replace(/\u0644\u0627/g, '\uFEFB'); // Lam + Alef
}

// Shape a single Arabic segment and reverse its characters for PDFKit
export function shapeArabicSegment(text: string): string {
  if (!text) return '';
  const preprocessed = applyLamAlef(text);
  const chars = Array.from(preprocessed);
  const shapedChars: string[] = [];

  for (let i = 0; i < chars.length; i++) {
    const code = chars[i].charCodeAt(0);
    const entry = ARABIC_TABLE[code];

    if (!entry) {
      shapedChars.push(chars[i]);
      continue;
    }

    const prev = i > 0 ? chars[i - 1].charCodeAt(0) : null;
    const next = i < chars.length - 1 ? chars[i + 1].charCodeAt(0) : null;

    const prevConnects = prev !== null && ARABIC_TABLE[prev] && ARABIC_TABLE[prev][4];
    const nextExists = next !== null && ARABIC_TABLE[next];

    let formIndex = 0; // isolated
    if (prevConnects && nextExists && entry[4]) {
      formIndex = 3; // medial
    } else if (prevConnects) {
      formIndex = 1; // final
    } else if (nextExists && entry[4]) {
      formIndex = 2; // initial
    }

    shapedChars.push(String.fromCharCode(entry[formIndex] as number));
  }

  return shapedChars.reverse().join('');
}

/**
 * Handle mixed Arabic and Latin text:
 * Keeps Latin words in original order while shaping and reversing Arabic chunks.
 */
export function formatBidiText(text: string): string {
  if (!text) return '';
  if (!isArabic(text)) return text;

  // Split into words or tokens (preserving spaces and punctuation)
  const tokens = text.split(/(\s+|[.,:;!?\-\/\\()]+)/);
  const processed = tokens.map((tok) => {
    if (isArabic(tok)) {
      return shapeArabicSegment(tok);
    }
    return tok;
  });

  // If the whole string is primarily Arabic, reverse word order as well for natural RTL
  const arabicWords = processed.filter((t) => isArabic(t));
  if (arabicWords.length >= processed.length / 2) {
    return processed.reverse().join('');
  }

  return processed.join('');
}
