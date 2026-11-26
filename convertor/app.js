const sourceText = document.querySelector("#sourceText");
const arabicText = document.querySelector("#arabicText");
const hebrewText = document.querySelector("#hebrewText");
const hebrewVowelsButton = document.querySelector("#hebrewVowelsButton");
const clearButton = document.querySelector("#clearButton");
const statusText = document.querySelector("#statusText");
const copyButtons = document.querySelectorAll("[data-copy]");

let conversionTimer = null;

// Vowel display state
let showHebrewVowels = false;
let showArabicVowels = false;

const katakanaStart = 0x30a1;
const katakanaEnd = 0x30f6;
const hiraganaOffset = 0x60;

const smallKana = new Set([
  "ぁ", "ぃ", "ぅ", "ぇ", "ぉ",
  "ゃ", "ゅ", "ょ",
  "ゎ", "ゕ", "ゖ"
]);

const digits = new Set([
  "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"
]);

const arabicDigits = {
  "0": "٠",
  "1": "١",
  "2": "٢",
  "3": "٣",
  "4": "٤",
  "5": "٥",
  "6": "٦",
  "7": "٧",
  "8": "٨",
  "9": "٩"
};

// ============================================================
// HEBREW VOWELS
// ============================================================

const hebrewReducedVowels = {
  ゃ: "\u05b2", // Hataf patah
  ゅ: "\u05b1", // Hataf segol
  ょ: "\u05b3"  // Hataf qamats
};

const hebrewVowelMarks = {
  a: "\u05b7", // Patah
  i: "\u05b4", // Hiriq
  u: "\u05b6", // Segol? (existing mapping preserved)
  e: "\u05b5", // Tsere
  o: "\u05b8", // Qamats
  n: "\u05b0"  // Sheva
};


// ============================================================
// ARABIC VOWELS
// ============================================================

// Arabic harakat:
// a = Fatha
// i = Kasrah
// u = Dammah
// e = Kasratan
// o = Dammatan
// n = Sukun

const arabicVowelMarks = {
  a: "\u064E", // َ Fatha
  i: "\u0650", // ِ Kasrah
  u: "\u064F", // ُ Dammah
  e: "\u08F9", // ٍ E
  o: "\u08F7", // ٌ O
  n: "\u0652"  // ْ Sukun
};

// Arabic Maddah Above
const arabicMaddah = "\u0653";


// ============================================================
// HEBREW FINAL FORMS
// ============================================================

const hebrewFinalForms = {
  "כ": "ך",
  "מ": "ם",
  "נ": "ן",
  "פ": "ף",
  "פּ": "ףּ",
  "צ": "ץ"
};


// ============================================================
// PUNCTUATION
// ============================================================

const punctuationMap = {
  "、": { arabic: "، ", hebrew: ", " },
  "。": { arabic: ". ", hebrew: ". " },
  "，": { arabic: "،", hebrew: ", " },
  "．": { arabic: ".", hebrew: ". " },
  "？": { arabic: "؟ ", hebrew: "? " },
  "！": { arabic: "! ", hebrew: "! " },
  "：": { arabic: ": ", hebrew: ": " },
  "；": { arabic: "؛ ", hebrew: "; " },
  "「": { arabic: "«", hebrew: "“" },
  "」": { arabic: "»", hebrew: "”" },
  "『": { arabic: "«", hebrew: "„" },
  "』": { arabic: "»", hebrew: "”" },
  "（": { arabic: "(", hebrew: "(" },
  "）": { arabic: ")", hebrew: ")" },
  "・": { arabic: "·", hebrew: "·" },
  "　": { arabic: " ", hebrew: " " },
  "…": { arabic: "…", hebrew: "…" }
};


// ============================================================
// KANA → ARABIC / HEBREW
// ============================================================

const kanaMap = {
  あ: { arabic: "ا", hebrew: "א" },
  い: { arabic: "ي", hebrew: "י" },
  う: { arabic: "و", hebrew: "ו" },
  え: { arabic: "ا", hebrew: "א" },
  お: { arabic: "ا", hebrew: "א" },

  か: { arabic: "ك", hebrew: "כ" },
  き: { arabic: "ك", hebrew: "כ" },
  く: { arabic: "ك", hebrew: "כ" },
  け: { arabic: "ك", hebrew: "כ" },
  こ: { arabic: "ك", hebrew: "כ" },

  さ: { arabic: "س", hebrew: "ס" },
  し: { arabic: "ش", hebrew: "ש" },
  す: { arabic: "س", hebrew: "ס" },
  せ: { arabic: "س", hebrew: "ס" },
  そ: { arabic: "س", hebrew: "ס" },

  た: { arabic: "ت", hebrew: "ת" },
  ち: { arabic: "چ", hebrew: "ט" },
  つ: { arabic: "ث", hebrew: "צ" },
  て: { arabic: "ت", hebrew: "ת" },
  と: { arabic: "ت", hebrew: "ת" },

  な: { arabic: "ن", hebrew: "נ" },
  に: { arabic: "ن", hebrew: "נ" },
  ぬ: { arabic: "ن", hebrew: "נ" },
  ね: { arabic: "ن", hebrew: "נ" },
  の: { arabic: "ن", hebrew: "נ" },

  は: { arabic: "ه", hebrew: "ה" },
  ひ: { arabic: "ه", hebrew: "ה" },
  ふ: { arabic: "ف", hebrew: "פ" },
  へ: { arabic: "ه", hebrew: "ה" },
  ほ: { arabic: "ه", hebrew: "ה" },

  ま: { arabic: "م", hebrew: "מ" },
  み: { arabic: "م", hebrew: "מ" },
  む: { arabic: "م", hebrew: "מ" },
  め: { arabic: "م", hebrew: "מ" },
  も: { arabic: "م", hebrew: "מ" },

  や: { arabic: "ي", hebrew: "י" },
  ゆ: { arabic: "ي", hebrew: "י" },
  よ: { arabic: "ي", hebrew: "י" },

  ら: { arabic: "ر", hebrew: "ר" },
  り: { arabic: "ر", hebrew: "ר" },
  る: { arabic: "ر", hebrew: "ר" },
  れ: { arabic: "ر", hebrew: "ר" },
  ろ: { arabic: "ر", hebrew: "ר" },

  わ: { arabic: "و", hebrew: "ו" },
  を: { arabic: "و", hebrew: "ו" },
  ん: { arabic: "ن", hebrew: "נ" },
  っ: { arabic: "ع", hebrew: "ע" },

  が: { arabic: "غ", hebrew: "ג" },
  ぎ: { arabic: "غ", hebrew: "ג" },
  ぐ: { arabic: "غ", hebrew: "ג" },
  げ: { arabic: "غ", hebrew: "ג" },
  ご: { arabic: "غ", hebrew: "ג" },

  ざ: { arabic: "ز", hebrew: "ז" },
  じ: { arabic: "ج", hebrew: "שׂ" },
  ず: { arabic: "ز", hebrew: "ז" },
  ぜ: { arabic: "ز", hebrew: "ז" },
  ぞ: { arabic: "ز", hebrew: "ז" },

  だ: { arabic: "د", hebrew: "ד" },
  ぢ: { arabic: "ج", hebrew: "ג" },
  づ: { arabic: "ز", hebrew: "ז" },
  で: { arabic: "د", hebrew: "ד" },
  ど: { arabic: "د", hebrew: "ד" },

  ば: { arabic: "ب", hebrew: "ב" },
  び: { arabic: "ب", hebrew: "ב" },
  ぶ: { arabic: "ب", hebrew: "ב" },
  べ: { arabic: "ب", hebrew: "ב" },
  ぼ: { arabic: "ب", hebrew: "ב" },

  ぱ: { arabic: "پ", hebrew: "פּ" },
  ぴ: { arabic: "پ", hebrew: "פּ" },
  ぷ: { arabic: "پ", hebrew: "פּ" },
  ぺ: { arabic: "پ", hebrew: "פּ" },
  ぽ: { arabic: "پ", hebrew: "פּ" },

  ゔ: { arabic: "ف", hebrew: "בּ" }
};


// ============================================================
// KATAKANA → HIRAGANA
// ============================================================

function katakanaToHiragana(value) {
  return [...value]
    .map((character) => {
      const code = character.charCodeAt(0);

      if (code >= katakanaStart && code <= katakanaEnd) {
        return String.fromCharCode(code - hiraganaOffset);
      }

      return character;
    })
    .join("");
}


// ============================================================
// LONG VOWELS
// ============================================================

function getLongVowelKana(character) {
  const vowel = getKanaVowelIncludingOmittedVowels(character);

  if (vowel === "a") return "a";
  if (vowel === "i" || vowel === "e") return "i";
  if (vowel === "u" || vowel === "o") return "u";

  return "";
}

function getLongVowelLetter(character, target) {
  const vowel = getLongVowelKana(character);

  if (target === "arabic") {
    if (vowel === "a") return "ا";
    if (vowel === "i") return "ي";
    if (vowel === "u") return "و";
  }

  if (target === "hebrew") {
    if (vowel === "a") return "א";
    if (vowel === "i") return "י";
    if (vowel === "u") return "ו";
  }

  return "";
}


// ============================================================
// ARABIC VOWEL / MADDAH
// ============================================================

function getArabicMark(character, nextCharacter) {
  if (!showArabicVowels) {
    return "";
  }

  // Small ya/yu/yo:
  // Add Maddah + the vowel belonging to the small kana.
  if (nextCharacter === "ゃ") {
    if ("じしち".includes(character)) {
      return arabicVowelMarks.a;
    }
    else {
      return arabicMaddah + arabicVowelMarks.a;
    }
  }

  if (nextCharacter === "ゅ") {
    if ("じしち".includes(character)) {
      return arabicVowelMarks.u;
    }
    else {
      return arabicMaddah + arabicVowelMarks.u;
    }
  }

  if (nextCharacter === "ょ") {
    if ("じしち".includes(character)) {
      return arabicVowelMarks.o;
    }
    else {
      return arabicMaddah + arabicVowelMarks.o;
    }
  }

  // Normal kana receive their corresponding Arabic vowel.
  const vowel = getKanaVowelWithSmallKana(character, nextCharacter);

  return arabicVowelMarks[vowel] ?? "";
}


// ============================================================
// GENERAL KANA CONVERSION
// ============================================================


function convertKana(value, target) {
  if (target === "hebrew") {
    return convertHebrew(value);
  }

  const characters = [...katakanaToHiragana(value)];
  let result = "";
  let previousArabicLetter = "";
  let geminateNext = false;

  characters.forEach((character, index) => {
    const punctuation = punctuationMap[character];

    if (punctuation) {
      result += punctuation.arabic;
      previousArabicLetter = "";
      geminateNext = false;
      return;
    }

    // Small っ: omit ع and add shaddah to the following consonant.
    if (character === "っ") {
      geminateNext = true;
      return;
    }

    // Other small kana are represented by the preceding kana.
    if (smallKana.has(character)) {
      return;
    }

    // Digits
    if (digits.has(character)) {
      let retChar = arabicDigits[character];
      const previousCharacter = characters[index - 1];

      if (
        previousCharacter &&
        !(
          /\s/.test(previousCharacter) ||
          punctuationMap[previousCharacter] ||
          digits.has(previousCharacter)
        )
      ) {
        retChar = " " + retChar;
      }

      const nextChar = characters[index + 1];

      if (
        nextChar &&
        !(
          /\s/.test(nextChar) ||
          punctuationMap[nextChar] ||
          digits.has(nextChar)
        )
      ) {
        retChar += " ";
      }

      result += retChar;
      previousArabicLetter = "";
      geminateNext = false;
      return;
    }

    // Long vowel mark
    if (character === "ー") {
      result += getLongVowelLetter(
        characters[index - 1],
        "arabic"
      );
      previousArabicLetter = "";
      geminateNext = false;
      return;
    }

    const letter = kanaMap[character]?.arabic ?? character;
    const nextCharacter = characters[index + 1];

    if (kanaMap[character]) {
      // Replace repeated consecutive letters with ى.
      const outputLetter =
        letter === previousArabicLetter ? "ى" : letter;

      result += outputLetter;

      // Add shaddah when preceded by small っ.
      if (geminateNext) {
        result += "\u0651";
      }

      // Preserve Arabic vowel marks.
      result += getArabicMark(character, nextCharacter);

      previousArabicLetter = letter;
      geminateNext = false;
      return;
    }

    result += letter;
    previousArabicLetter = "";
    geminateNext = false;
  });

  return result;
}



// ============================================================
// KANA VOWEL DETECTION
// ============================================================

function getKanaVowel(character) {
  if ("あかさたなはまやらわがざだばぱ".includes(character)) {
    return "a";
  }

  if ("きにひみりぎびぴ".includes(character)) {
    return "i";
  }

  if ("くぬむゆるぐぶぷ".includes(character)) {
    return "u";
  }

  if ("えけせてねへめれげぜでべぺ".includes(character)) {
    return "e";
  }

  if ("おこそとのほもよろをごぞどぼぽ".includes(character)) {
    return "o";
  }

  if ("ん".includes(character)) {
    return "n";
  }

  return "";
}


// ============================================================
// KANA VOWEL INCLUDING OMITTED VOWELS
// ============================================================

function getKanaVowelIncludingOmittedVowels(character) {
  if ("ぁゃ".includes(character)) return "a";
  if ("いぃしじちぢ".includes(character)) return "i";
  if ("うぅふつゅすずづ".includes(character)) return "u";
  if ("ぇ".includes(character)) return "e";
  if ("ぉょ".includes(character)) return "o";

  return getKanaVowel(character);
}


// ============================================================
// KANA + SMALL KANA VOWELS
// ============================================================

function getKanaVowelWithSmallKana(character, nextCharacter) {
  if ("ふゔういじしち".includes(character) &&
    ["ぁ", "ぃ", "ぇ", "ぉ", "ぅ"].includes(nextCharacter)
  ) {
    if (nextCharacter === "ぁ") return "a";
    if (nextCharacter === "ぃ") return "i";
    if (nextCharacter === "ぅ") return "u";
    if (nextCharacter === "ぇ") return "e";
    if (nextCharacter === "ぉ") return "o";
  }

  return getKanaVowel(character);
}


// ============================================================
// HEBREW VOWELS
// ============================================================

function getHebrewMark(character, nextCharacter) {
  if (!showHebrewVowels) {
    return "";
  }

  if (hebrewReducedVowels[nextCharacter]) {
    return hebrewReducedVowels[nextCharacter];
  }

  return (
    hebrewVowelMarks[
      getKanaVowelWithSmallKana(character, nextCharacter)
    ] ?? ""
  );
}


// ============================================================
// HEBREW CONVERSION
// ============================================================

function convertHebrew(value) {
  const characters = [...katakanaToHiragana(value)];

  return characters
    .map((character, index) => {
      const punctuation = punctuationMap[character];

      if (punctuation) {
        return punctuation["hebrew"];
      }

      // Small kana are represented by the preceding kana.
      if (smallKana.has(character)) {
        return "";
      }

      // Digits
      if (digits.has(character)) {
        let retChar = character;

        const previousCharacter = characters[index - 1];

        if (
          previousCharacter &&
          (
            previousCharacter === undefined ||
            /\s/.test(previousCharacter) ||
            punctuationMap[previousCharacter] ||
            digits.has(previousCharacter)
          )
        ) {
          // No leading space
        } else {
          retChar = " " + retChar;
        }

        const nextChar = characters[index + 1];

        if (
          nextChar &&
          (
            nextChar === undefined ||
            /\s/.test(nextChar) ||
            punctuationMap[nextChar] ||
            digits.has(nextChar)
          )
        ) {
          // No trailing space
        } else {
          retChar = retChar + " ";
        }

        return retChar;
      }

      // Long vowel mark
      if (character === "ー") {
        const previousCharacter = characters[index - 1];
        return getLongVowelLetter(previousCharacter, "hebrew");
      }

      let letter = kanaMap[character]?.hebrew ?? character;

      const nextCharacter = characters[index + 1];
      const skipNextCharacter = characters[index + 2];

      // Use Hebrew final forms when this is the end of a word.
      if (
        hebrewFinalForms[letter] &&
        (
          nextCharacter === undefined ||
          /\s/.test(nextCharacter) ||
          punctuationMap[nextCharacter]
        )
      ) {
        letter = hebrewFinalForms[letter];
      }

      // Use Hebrew final forms when a small kana follows
      // and that small kana ends the word.
      else if (
        hebrewFinalForms[letter] &&
        smallKana.has(nextCharacter) &&
        (
          skipNextCharacter === undefined ||
          /\s/.test(skipNextCharacter) ||
          punctuationMap[skipNextCharacter]
        )
      ) {
        letter = hebrewFinalForms[letter];
      }

      const mark = kanaMap[character]
        ? getHebrewMark(character, nextCharacter)
        : "";

      return letter + mark;
    })
    .join("");
}


// ============================================================
// CONVERSION SCHEDULING
// ============================================================

function scheduleConversion() {
  window.clearTimeout(conversionTimer);

  conversionTimer = window.setTimeout(convertText, 80);
}

function convertText() {
  const text = sourceText.value;

  arabicText.textContent = convertKana(text, "arabic");
  hebrewText.textContent = convertKana(text, "hebrew");
}


// ============================================================
// COPY BUTTONS
// ============================================================

copyButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.querySelector(`#${button.dataset.copy}`);

    await navigator.clipboard.writeText(target.textContent);

    button.classList.add("copied");

    window.setTimeout(
      () => button.classList.remove("copied"),
      900
    );
  });
});


// ============================================================
// INPUT / CLEAR
// ============================================================

sourceText.addEventListener("input", scheduleConversion);

clearButton.addEventListener("click", () => {
  sourceText.value = "";
  sourceText.focus();
  scheduleConversion();
});


// ============================================================
// VOWEL TOGGLE
// ============================================================

// The existing vowel button now controls both Hebrew and Arabic
// vowel marks at the same time.

hebrewVowelsButton.addEventListener("click", () => {
  showHebrewVowels = !showHebrewVowels;
  showArabicVowels = showHebrewVowels;

  hebrewVowelsButton.setAttribute(
    "aria-pressed",
    String(showHebrewVowels)
  );

  hebrewVowelsButton.textContent =
    showHebrewVowels
      ? "Hide vowels"
      : "Show vowels";

  convertText();
});


// ============================================================
// INITIAL STATE
// ============================================================

statusText.textContent =
  "Kana only. Small kana are omitted.";

convertText();


// ============================================================
// BACKGROUND GLYPH CANVAS
// ============================================================

const canvas = document.querySelector("#glyphCanvas");
const context = canvas.getContext("2d");

const glyphs = [
  "あ", "い", "う", "え", "お",
  "か", "さ", "た", "な", "ま",
  "みょ", "ん", "ا", "א"
];

let particles = [];

function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width =
    Math.floor(window.innerWidth * pixelRatio);

  canvas.height =
    Math.floor(window.innerHeight * pixelRatio);

  context.setTransform(
    pixelRatio,
    0,
    0,
    pixelRatio,
    0,
    0
  );

  particles = Array.from(
    {
      length: Math.max(
        18,
        Math.floor(window.innerWidth / 54)
      )
    },
    () => ({
      glyph:
        glyphs[
          Math.floor(
            Math.random() * glyphs.length
          )
        ],

      x:
        Math.random() *
        window.innerWidth,

      y:
        Math.random() *
        window.innerHeight,

      size:
        20 +
        Math.random() * 34,

      speed:
        0.12 +
        Math.random() * 0.32,

      alpha:
        0.08 +
        Math.random() * 0.14
    })
  );
}

function drawCanvas() {
  context.clearRect(
    0,
    0,
    window.innerWidth,
    window.innerHeight
  );

  context.textAlign = "center";

  particles.forEach((particle) => {
    context.globalAlpha = particle.alpha;

    context.font =
      `700 ${particle.size}px serif`;

    context.fillStyle =
      particle.glyph === "ا" ||
      particle.glyph === "א"
        ? "#9b2f27"
        : "#2f694f";

    context.fillText(
      particle.glyph,
      particle.x,
      particle.y
    );

    particle.y -= particle.speed;

    particle.x +=
      Math.sin(
        (particle.y + particle.size) * 0.01
      ) * 0.12;

    if (particle.y < -40) {
      particle.y =
        window.innerHeight + 40;

      particle.x =
        Math.random() *
        window.innerWidth;
    }
  });

  context.globalAlpha = 1;

  window.requestAnimationFrame(drawCanvas);
}

window.addEventListener(
  "resize",
  resizeCanvas
);

resizeCanvas();
drawCanvas();