// The 11 languages that Bulbul can speak, each with a voice made for that language.
export const languages = [
  { code: "hi-IN", name: "Hindi", native: "हिन्दी", voice: "kavya_hi_conversational" },
  { code: "bn-IN", name: "Bengali", native: "বাংলা", voice: "roopa_bn_conversational" },
  { code: "ta-IN", name: "Tamil", native: "தமிழ்", voice: "nila_ta_customer" },
  { code: "te-IN", name: "Telugu", native: "తెలుగు", voice: "kavitha_te_conversation" },
  { code: "mr-IN", name: "Marathi", native: "मराठी", voice: "ishita_mr_conversational" },
  { code: "gu-IN", name: "Gujarati", native: "ગુજરાતી", voice: "pooja_gu_conversational" },
  { code: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ", voice: "chaitra_kn_conversation" },
  { code: "ml-IN", name: "Malayalam", native: "മലയാളം", voice: "anagha_ml_companion" },
  { code: "pa-IN", name: "Punjabi", native: "ਪੰਜਾਬੀ", voice: "anand_pa_conversation" },
  { code: "od-IN", name: "Odia", native: "ଓଡ଼ିଆ", voice: "rashmita_or_companion" },
  { code: "en-IN", name: "English", native: "English", voice: "dev_en_conversational" },
] as const;

export type Language = (typeof languages)[number];
export type LangCode = Language["code"];

export function findLanguage(code: unknown): Language | undefined {
  return languages.find((l) => l.code === code);
}
