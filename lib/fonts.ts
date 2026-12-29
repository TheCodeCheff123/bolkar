import {
  Anek_Bangla, Anek_Devanagari, Anek_Gujarati, Anek_Gurmukhi, Anek_Kannada,
  Anek_Latin, Anek_Malayalam, Anek_Odia, Anek_Tamil, Anek_Telugu,
} from "next/font/google";

// One type family drawn for every script in the survey. Browsers only download the scripts on screen.
const latin = Anek_Latin({ subsets: ["latin"], variable: "--f-latin" });
const deva = Anek_Devanagari({ subsets: ["devanagari"], variable: "--f-deva", preload: false });
const beng = Anek_Bangla({ subsets: ["bengali"], variable: "--f-beng", preload: false });
const taml = Anek_Tamil({ subsets: ["tamil"], variable: "--f-taml", preload: false });
const telu = Anek_Telugu({ subsets: ["telugu"], variable: "--f-telu", preload: false });
const gujr = Anek_Gujarati({ subsets: ["gujarati"], variable: "--f-gujr", preload: false });
const knda = Anek_Kannada({ subsets: ["kannada"], variable: "--f-knda", preload: false });
const mlym = Anek_Malayalam({ subsets: ["malayalam"], variable: "--f-mlym", preload: false });
const guru = Anek_Gurmukhi({ subsets: ["gurmukhi"], variable: "--f-guru", preload: false });
const orya = Anek_Odia({ subsets: ["oriya"], variable: "--f-orya", preload: false });

export const fontVars = [latin, deva, beng, taml, telu, gujr, knda, mlym, guru, orya].map((f) => f.variable).join(" ");
