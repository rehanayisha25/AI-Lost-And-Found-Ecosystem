export type LanguageCode = "en" | "hi" | "te";

export const LANGUAGES: { code: LanguageCode; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
];

type TranslationKeys = {
  brandName: string;
  tagline: string;
  navHome: string;
  navExploreMap: string;
  navReportLost: string;
  navReportFound: string;
  navBrowse: string;
  navAbout: string;
  navContact: string;
  navLogin: string;
  navSignUp: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDesc: string;
  ctaReportLost: string;
  ctaReportFound: string;
  feature1Title: string;
  feature2Title: string;
  feature3Title: string;
  feature4Title: string;
  stepsHeading: string;
  step1Title: string;
  step2Title: string;
  step3Title: string;
  step4Title: string;
};

export const TRANSLATIONS: Record<LanguageCode, TranslationKeys> = {
  en: {
    brandName: "THE LOST & FOUND DETECTIVE",
    tagline: "Lost Something? Let AI Find It.",
    navHome: "Home",
    navExploreMap: "Explore Map",
    navReportLost: "Report Lost",
    navReportFound: "Report Found",
    navBrowse: "Browse Items",
    navAbout: "About",
    navContact: "Contact",
    navLogin: "Login",
    navSignUp: "Sign Up",
    heroTitleLine1: "Lost Something?",
    heroTitleLine2: "Let AI Find It.",
    heroDesc:
      "India's intelligent Lost & Found platform connects missing belongings with their rightful owners through AI-powered image matching, smart location discovery, and secure verification.",
    ctaReportLost: "Report Lost Item",
    ctaReportFound: "Report Found Item",
    feature1Title: "AI-Powered Matching",
    feature2Title: "Track Recovery Progress",
    feature3Title: "Find Nearby Items",
    feature4Title: "Secure & Trusted",
    stepsHeading: "How Recovery Works in 4 Simple Steps",
    step1Title: "Report Lost or Found Item",
    step2Title: "Get AI Matches",
    step3Title: "Verify Ownership",
    step4Title: "Recover Your Item",
  },
  hi: {
    brandName: "द लॉस्ट एंड फाउंड डिटेक्टिव",
    tagline: "कुछ खो गया? AI को खोजने दें।",
    navHome: "होम",
    navExploreMap: "भारत मैप देखें",
    navReportLost: "खोया दर्ज करें",
    navReportFound: "मिला दर्ज करें",
    navBrowse: "आइटम खोजें",
    navAbout: "हमारे बारे में",
    navContact: "संपर्क करें",
    navLogin: "लॉगिन",
    navSignUp: "साइन अप",
    heroTitleLine1: "कुछ खो गया?",
    heroTitleLine2: "AI को खोजने दें।",
    heroDesc:
      "भारत का बुद्धिमान लॉस्ट एंड फाउंड प्लेटफॉर्म AI इमेज मैचिंग, स्मार्ट लोकेशन डिस्कवरी और सुरक्षित सत्यापन के माध्यम से खोए हुए सामान को उनके असली मालिकों से जोड़ता है।",
    ctaReportLost: "खोया सामान दर्ज करें",
    ctaReportFound: "मिला सामान दर्ज करें",
    feature1Title: "AI-संचालित मैचिंग",
    feature2Title: "रिकवरी प्रगति ट्रैक करें",
    feature3Title: "पास के आइटम खोजें",
    feature4Title: "सुरक्षित और विश्वसनीय",
    stepsHeading: "4 आसान चरणों में रिकवरी कैसे काम करती है",
    step1Title: "खोया या मिला आइटम दर्ज करें",
    step2Title: "AI मैच प्राप्त करें",
    step3Title: "स्वामित्व सत्यापित करें",
    step4Title: "अपना सामान वापस पाएं",
  },
  te: {
    brandName: "ది లాస్ట్ & ఫౌండ్ డిటెక్టివ్",
    tagline: "ఏదైనా పోయిందా? AI ని వెతకనివ్వండి.",
    navHome: "హోమ్",
    navExploreMap: "ఇండియా మ్యాప్",
    navReportLost: "పోయినవి నమోదు",
    navReportFound: "దొరికినవి నమోదు",
    navBrowse: "వస్తువులు చూడండి",
    navAbout: "మా గురించి",
    navContact: "సంప్రదించండి",
    navLogin: "లాగిన్",
    navSignUp: "సైన్ అప్",
    heroTitleLine1: "ఏదైనా పోయిందా?",
    heroTitleLine2: "AI ని వెతకనివ్వండి.",
    heroDesc:
      "భారతదేశపు ఇంటెలిజెంట్ లాస్ట్ & ఫౌండ్ ప్లాట్‌ఫారమ్ AI ఇమేజ్ మ్యాచింగ్, స్మార్ట్ లొకేషన్ డిస్కవరీ మరియు సురక్షిత ధృవీకరణ ద్వారా పోయిన వస్తువులను వాటి యజమానులకు చేర్చుతుంది.",
    ctaReportLost: "పోయిన వస్తువు నమోదు చేయండి",
    ctaReportFound: "దొరికిన వస్తువు నమోదు చేయండి",
    feature1Title: "AI-ఆధారిత మ్యాచింగ్",
    feature2Title: "రికవరీ పురోగతి ట్రాక్ చేయండి",
    feature3Title: "సమీప వస్తువులు కనుగొనండి",
    feature4Title: "సురక్షితం & నమ్మదగినది",
    stepsHeading: "4 సులభ దశల్లో రికవరీ ఎలా పనిచేస్తుంది",
    step1Title: "పోయిన లేదా దొరికిన వస్తువు నమోదు",
    step2Title: "AI మ్యాచ్‌లు పొందండి",
    step3Title: "యాజమాన్యం ధృవీకరించండి",
    step4Title: "మీ వస్తువు తిరిగి పొందండి",
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatIndianDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
}
