"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isArabic = isArabic;
exports.shapeArabicSegment = shapeArabicSegment;
exports.formatBidiText = formatBidiText;
const ARABIC_TABLE = {
    0x0621: [0xFE80, 0xFE80, 0xFE80, 0xFE80, false],
    0x0622: [0xFE81, 0xFE82, 0xFE81, 0xFE82, false],
    0x0623: [0xFE83, 0xFE84, 0xFE83, 0xFE84, false],
    0x0624: [0xFE85, 0xFE86, 0xFE85, 0xFE86, false],
    0x0625: [0xFE87, 0xFE88, 0xFE87, 0xFE88, false],
    0x0626: [0xFE89, 0xFE8A, 0xFE8B, 0xFE8C, true],
    0x0627: [0xFE8D, 0xFE8E, 0xFE8D, 0xFE8E, false],
    0x0628: [0xFE8F, 0xFE90, 0xFE91, 0xFE92, true],
    0x0629: [0xFE93, 0xFE94, 0xFE93, 0xFE94, false],
    0x062A: [0xFE95, 0xFE96, 0xFE97, 0xFE98, true],
    0x062B: [0xFE99, 0xFE9A, 0xFE9B, 0xFE9C, true],
    0x062C: [0xFE9D, 0xFE9E, 0xFE9F, 0xFEA0, true],
    0x062D: [0xFEA1, 0xFEA2, 0xFEA3, 0xFEA4, true],
    0x062E: [0xFEA5, 0xFEA6, 0xFEA7, 0xFEA8, true],
    0x062F: [0xFEA9, 0xFEAA, 0xFEA9, 0xFEAA, false],
    0x0630: [0xFEAB, 0xFEAC, 0xFEAB, 0xFEAC, false],
    0x0631: [0xFEAD, 0xFEAE, 0xFEAD, 0xFEAE, false],
    0x0632: [0xFEAF, 0xFEB0, 0xFEAF, 0xFEB0, false],
    0x0633: [0xFEB1, 0xFEB2, 0xFEB3, 0xFEB4, true],
    0x0634: [0xFEB5, 0xFEB6, 0xFEB7, 0xFEB8, true],
    0x0635: [0xFEB9, 0xFEBA, 0xFEBB, 0xFEBC, true],
    0x0636: [0xFEBD, 0xFEBE, 0xFEBF, 0xFEC0, true],
    0x0637: [0xFEC1, 0xFEC2, 0xFEC3, 0xFEC4, true],
    0x0638: [0xFEC5, 0xFEC6, 0xFEC7, 0xFEC8, true],
    0x0639: [0xFEC9, 0xFECA, 0xFECB, 0xFECC, true],
    0x063A: [0xFECD, 0xFECE, 0xFECF, 0xFED0, true],
    0x0641: [0xFED1, 0xFED2, 0xFED3, 0xFED4, true],
    0x0642: [0xFED5, 0xFED6, 0xFED7, 0xFED8, true],
    0x0643: [0xFED9, 0xFEDA, 0xFEDB, 0xFEDC, true],
    0x0644: [0xFEDD, 0xFEDE, 0xFEDF, 0xFEE0, true],
    0x0645: [0xFEE1, 0xFEE2, 0xFEE3, 0xFEE4, true],
    0x0646: [0xFEE5, 0xFEE6, 0xFEE7, 0xFEE8, true],
    0x0647: [0xFEE9, 0xFEEA, 0xFEEB, 0xFEEC, true],
    0x0648: [0xFEED, 0xFEEE, 0xFEED, 0xFEEE, false],
    0x0649: [0xFEEF, 0xFEF0, 0xFEEF, 0xFEF0, false],
    0x064A: [0xFEF1, 0xFEF2, 0xFEF3, 0xFEF4, true],
    0x067E: [0xFB56, 0xFB57, 0xFB58, 0xFB59, true],
    0x0686: [0xFB7A, 0xFB7B, 0xFB7C, 0xFB7D, true],
    0x0698: [0xFB8A, 0xFB8B, 0xFB8A, 0xFB8B, false],
    0x06AF: [0xFB92, 0xFB93, 0xFB94, 0xFB95, true],
};
function isArabic(text) {
    if (!text)
        return false;
    return /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}
function applyLamAlef(text) {
    return text
        .replace(/\u0644\u0622/g, '\uFEF5')
        .replace(/\u0644\u0623/g, '\uFEF7')
        .replace(/\u0644\u0625/g, '\uFEF9')
        .replace(/\u0644\u0627/g, '\uFEFB');
}
function shapeArabicSegment(text) {
    if (!text)
        return '';
    const preprocessed = applyLamAlef(text);
    const chars = Array.from(preprocessed);
    const shapedChars = [];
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
        let formIndex = 0;
        if (prevConnects && nextExists && entry[4]) {
            formIndex = 3;
        }
        else if (prevConnects) {
            formIndex = 1;
        }
        else if (nextExists && entry[4]) {
            formIndex = 2;
        }
        shapedChars.push(String.fromCharCode(entry[formIndex]));
    }
    return shapedChars.reverse().join('');
}
function formatBidiText(text) {
    if (!text)
        return '';
    if (!isArabic(text))
        return text;
    const tokens = text.split(/(\s+|[.,:;!?\-\/\\()]+)/);
    const processed = tokens.map((tok) => {
        if (isArabic(tok)) {
            return shapeArabicSegment(tok);
        }
        return tok;
    });
    const arabicWords = processed.filter((t) => isArabic(t));
    if (arabicWords.length >= processed.length / 2) {
        return processed.reverse().join('');
    }
    return processed.join('');
}
//# sourceMappingURL=arabic-helper.js.map