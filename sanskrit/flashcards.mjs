// Phonetic rule faces only: no vocabulary examples.
export const FLASHCARDS = [
  {
    "id": "a-a",
    "group": "vowels",
    "front": "A # A → ?",
    "back": "A # A → ā"
  },
  {
    "id": "a-i",
    "group": "vowels",
    "front": "A # I → ?",
    "back": "A # I → e"
  },
  {
    "id": "a-u",
    "group": "vowels",
    "front": "A # U → ?",
    "back": "A # U → o"
  },
  {
    "id": "a-r",
    "group": "vowels",
    "front": "A # ṛ → ?",
    "back": "A # ṛ → ar"
  },
  {
    "id": "a-e",
    "group": "vowels",
    "front": "A # {e, ai} → ?",
    "back": "A # {e, ai} → ai"
  },
  {
    "id": "a-o",
    "group": "vowels",
    "front": "A # {o, au} → ?",
    "back": "A # {o, au} → au"
  },
  {
    "id": "i-i",
    "group": "vowels",
    "front": "I # I → ?",
    "back": "I # I → ī"
  },
  {
    "id": "u-u",
    "group": "vowels",
    "front": "U # U → ?",
    "back": "U # U → ū"
  },
  {
    "id": "i-y",
    "group": "vowels",
    "front": "I → ? / __ # V[∉I]",
    "back": "I → y / __ # V[∉I]"
  },
  {
    "id": "u-v",
    "group": "vowels",
    "front": "U → ? / __ # V[∉U]",
    "back": "U → v / __ # V[∉U]"
  },
  {
    "id": "r-r",
    "group": "vowels",
    "front": "ṛ → ? / __ # V[≠ṛ,ṝ]",
    "back": "ṛ → r / __ # V[≠ṛ,ṝ]"
  },
  {
    "id": "eo-a",
    "group": "vowels",
    "front": "{e, o} # a → ?",
    "back": "{e, o} # a → {e, o} # ∅"
  },
  {
    "id": "eo-v",
    "group": "vowels",
    "front": "{e, o} → ? / __ # V[≠a]",
    "back": "{e, o} → a / __ # V[≠a]"
  },
  {
    "id": "ai-v",
    "group": "vowels",
    "front": "ai → ? / __ # V",
    "back": "ai → ā / __ # V"
  },
  {
    "id": "au-v",
    "group": "vowels",
    "front": "au → ? / __ # V",
    "back": "au → āv / __ # V"
  },
  {
    "id": "protected",
    "group": "vowels",
    "front": "V[pragṛhya] # V → ?",
    "back": "V[pragṛhya] # V → V # V"
  },
  {
    "id": "m-c",
    "group": "nasals",
    "front": "m → ? / __ # C",
    "back": "m → ṃ / __ # C"
  },
  {
    "id": "n-j",
    "group": "nasals",
    "front": "n → ? / __ # {j, jh}",
    "back": "n → ñ / __ # {j, jh}"
  },
  {
    "id": "n-sh",
    "group": "nasals",
    "front": "n # ś → ?",
    "back": "n # ś → ñ # ch"
  },
  {
    "id": "n-l",
    "group": "nasals",
    "front": "n → ? / __ # l",
    "back": "n → l̃ / __ # l"
  },
  {
    "id": "n-c",
    "group": "nasals",
    "front": "n → ? / __ # {c, ch}",
    "back": "n → ṃś / __ # {c, ch}"
  },
  {
    "id": "n-retro-stop",
    "group": "nasals",
    "front": "n → ? / __ # {ṭ, ṭh}",
    "back": "n → ṃṣ / __ # {ṭ, ṭh}"
  },
  {
    "id": "n-t",
    "group": "nasals",
    "front": "n → ? / __ # {t, th}",
    "back": "n → ṃs / __ # {t, th}"
  },
  {
    "id": "n-double",
    "group": "nasals",
    "front": "N[∈{ṅ, ṇ, n}] → ? / V[-long] __ # V",
    "back": "N[∈{ṅ, ṇ, n}] → NN / V[-long] __ # V"
  },
  {
    "id": "t-voice",
    "group": "stops",
    "front": "t → ? / __ # D[elsewhere]",
    "back": "t → d / __ # D[elsewhere]"
  },
  {
    "id": "t-c",
    "group": "stops",
    "front": "t → ? / __ # {c, ch}",
    "back": "t → c / __ # {c, ch}"
  },
  {
    "id": "t-j",
    "group": "stops",
    "front": "t → ? / __ # {j, jh}",
    "back": "t → j / __ # {j, jh}"
  },
  {
    "id": "t-t",
    "group": "stops",
    "front": "t → ? / __ # {ṭ, ṭh}",
    "back": "t → ṭ / __ # {ṭ, ṭh}"
  },
  {
    "id": "t-d",
    "group": "stops",
    "front": "t → ? / __ # {ḍ, ḍh}",
    "back": "t → ḍ / __ # {ḍ, ḍh}"
  },
  {
    "id": "t-l",
    "group": "stops",
    "front": "t → ? / __ # l",
    "back": "t → l / __ # l"
  },
  {
    "id": "t-sh",
    "group": "stops",
    "front": "t # ś → ?",
    "back": "t # ś → c # ch"
  },
  {
    "id": "t-n",
    "group": "stops",
    "front": "t → ? / __ # N",
    "back": "t → n / __ # N"
  },
  {
    "id": "stop-voice",
    "group": "stops",
    "front": "T[-voice] → ? / __ # D",
    "back": "T[-voice] → T[+voice] / __ # D"
  },
  {
    "id": "s-h",
    "group": "s-r",
    "front": "{s, r} → ? / __ # {k, kh, p, ph, ś, ṣ, s}; __ ∥",
    "back": "{s, r} → ḥ / __ # {k, kh, p, ph, ś, ṣ, s}; __ ∥"
  },
  {
    "id": "s-sh",
    "group": "s-r",
    "front": "{s, r} → ? / __ # {c, ch}",
    "back": "{s, r} → ś / __ # {c, ch}"
  },
  {
    "id": "s-retro",
    "group": "s-r",
    "front": "{s, r} → ? / __ # {ṭ, ṭh}",
    "back": "{s, r} → ṣ / __ # {ṭ, ṭh}"
  },
  {
    "id": "s-s",
    "group": "s-r",
    "front": "{s, r} → ? / __ # {t, th}",
    "back": "{s, r} → s / __ # {t, th}"
  },
  {
    "id": "as-c",
    "group": "s-r",
    "front": "as → ? / __ # C[+voice]",
    "back": "as → o / __ # C[+voice]"
  },
  {
    "id": "as-a",
    "group": "s-r",
    "front": "as # a → ?",
    "back": "as # a → o # ∅"
  },
  {
    "id": "as-v",
    "group": "s-r",
    "front": "as → ? / __ # V[≠a]",
    "back": "as → a / __ # V[≠a]"
  },
  {
    "id": "aas-d",
    "group": "s-r",
    "front": "ās → ? / __ # D",
    "back": "ās → ā / __ # D"
  },
  {
    "id": "s-r",
    "group": "s-r",
    "front": "s → ? / V[≠a,ā] __ # D",
    "back": "s → r / V[≠a,ā] __ # D"
  },
  {
    "id": "r-retain",
    "group": "s-r",
    "front": "r → ? / __ # D[≠r]",
    "back": "r → r / __ # D[≠r]"
  },
  {
    "id": "rr",
    "group": "s-r",
    "front": "V r # r → ?",
    "back": "V r # r → V[+long] # r"
  },
  {
    "id": "ruki",
    "group": "internal",
    "front": "s → ? / {i, ī, u, ū, ṛ, ṝ, e, ai, o, au, r, k} __ [≠r, nonfinal]",
    "back": "s → ṣ / {i, ī, u, ū, ṛ, ṝ, e, ai, o, au, r, k} __ [≠r, nonfinal]"
  },
  {
    "id": "ruki-stop",
    "group": "internal",
    "front": "{t, th} → ? / ṣ __",
    "back": "{t, th} → {ṭ, ṭh} / ṣ __"
  },
  {
    "id": "nati",
    "group": "internal",
    "front": "n → ? / {r, ṛ, ṝ, ṣ} X __ {V, n, m, y, v}",
    "back": "n → ṇ / {r, ṛ, ṝ, ṣ} X __ {V, n, m, y, v}"
  },
  {
    "id": "nasal-place",
    "group": "internal",
    "front": "{m, N[inserted]} → ? / __ T[α place]",
    "back": "{m, N[inserted]} → N[α place] / __ T[α place]"
  },
  {
    "id": "m-spirant",
    "group": "internal",
    "front": "{m, N[inserted]} → ? / __ {ś, ṣ, s, h}",
    "back": "{m, N[inserted]} → ṃ / __ {ś, ṣ, s, h}"
  },
  {
    "id": "n-sibilant",
    "group": "internal",
    "front": "n → ? / __ {ś, ṣ, s}",
    "back": "n → ṃ / __ {ś, ṣ, s}"
  },
  {
    "id": "ch",
    "group": "internal",
    "front": "ch → ? / {V[-long], Ā*} (#) __",
    "back": "ch → cch / {V[-long], Ā*} (#) __"
  },
  {
    "id": "e-internal",
    "group": "internal",
    "front": "e → ? / __ V",
    "back": "e → ay / __ V"
  },
  {
    "id": "o-internal",
    "group": "internal",
    "front": "o → ? / __ V",
    "back": "o → av / __ V"
  },
  {
    "id": "ai-internal",
    "group": "internal",
    "front": "ai → ? / __ V",
    "back": "ai → āy / __ V"
  },
  {
    "id": "au-internal",
    "group": "internal",
    "front": "au → ? / __ V",
    "back": "au → āv / __ V"
  }
];
export const FLASH_GROUPS = {all:"All rules",vowels:"Vowels",nasals:"Final m / n",stops:"Final stops","s-r":"Final s / r",internal:"Internal rules"};
export function flashDeck(group="all"){return FLASHCARDS.filter(c=>group==="all"||c.group===group);}
