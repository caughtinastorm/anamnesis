/**
 * Lightweight, zero-dependency Romaji -> Hiragana IME converter.
 * Supports Hepburn & Kunrei variations, sokuon (double consonants),
 * digraphs (sha/chi/tsu/kyo/ryo...), and syllabic n.
 */

const DIGRAPHS = {
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ', shi: 'し',
  sya: 'しゃ', syu: 'しゅ', syo: 'しょ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ', ji: 'じ',
  jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', chi: 'ち',
  tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  tsu: 'つ', dzu: 'づ',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  za: 'ざ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', fu: 'ふ', he: 'へ', ho: 'ほ',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wi: 'ゐ', we: 'ゑ', wo: 'を',
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  '-': 'ー'
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o', 'y']);
const DOUBLE_CONSONANTS = new Set(['k', 'g', 's', 'z', 't', 'd', 'h', 'b', 'p', 'm', 'r', 'c', 'f', 'j', 'w']);

/**
 * Converts a romaji string to hiragana. When `finalize` is true, a trailing
 * standalone `n` is converted to `ん`.
 */
export function toHiragana(input = '', { finalize = false } = {}) {
  const src = String(input);
  let out = '';
  let i = 0;

  while (i < src.length) {
    const ch = src[i];
    const lower = ch.toLowerCase();

    // Pass through existing kana, spaces, punctuation
    if (!/[a-z'\-]/i.test(ch)) {
      out += ch;
      i++;
      continue;
    }

    // Explicit n' or nn -> ん
    if (lower === 'n') {
      const next = (src[i + 1] || '').toLowerCase();
      if (next === 'n' || next === "'") {
        out += 'ん';
        i += 2;
        continue;
      }
      if (next && !VOWELS.has(next)) {
        out += 'ん';
        i++;
        continue;
      }
      if (!next && finalize) {
        out += 'ん';
        i++;
        continue;
      }
    }

    // Sokuon (double consonant -> っ, or tch -> っち)
    const nextLower = (src[i + 1] || '').toLowerCase();
    if (DOUBLE_CONSONANTS.has(lower) && (lower === nextLower || (lower === 't' && nextLower === 'c'))) {
      out += 'っ';
      i++;
      continue;
    }

    // Match longest digraph (3 -> 2 -> 1)
    let matched = false;
    for (const len of [3, 2, 1]) {
      const chunk = src.slice(i, i + len).toLowerCase();
      if (Object.prototype.hasOwnProperty.call(DIGRAPHS, chunk)) {
        out += DIGRAPHS[chunk];
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += ch;
      i++;
    }
  }

  return out;
}

/**
 * Normalizes a hiragana/katakana/romaji answer for forgiving comparison.
 */
export function normalizeReading(input = '') {
  return toHiragana(String(input).trim().toLowerCase(), { finalize: true })
    .replace(/[\s・\-〜～.。、]/g, '')
    .replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

/**
 * Checks whether a user-typed English meaning matches any accepted meaning
 * (exact match or minor 1-char typo tolerance for words >= 5 letters).
 */
export function isMeaningMatch(input = '', accepted = []) {
  const clean = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
  const typed = clean(input);
  if (!typed) return false;
  for (const raw of accepted) {
    const target = clean(raw);
    if (!target) continue;
    if (typed === target) return true;
    if (target.length >= 5 && editDistance(typed, target) <= 1) return true;
    if (target.length >= 8 && editDistance(typed, target) <= 2) return true;
  }
  return false;
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    let prev = dp[0];
    dp[0] = j;
    for (let i = 1; i <= a.length; i++) {
      const temp = dp[i];
      dp[i] = Math.min(
        dp[i] + 1,
        dp[i - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = temp;
    }
  }
  return dp[a.length];
}
