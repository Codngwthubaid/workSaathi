export type Language = "en" | "hi";

type Dictionary = Record<string, { en: string; hi: string }>;

export const translations: Dictionary = {
  "nav.services": { en: "Home Services", hi: "होम सर्विसेज़" },
  "nav.hire": { en: "Hire Staff", hi: "स्टाफ हायर करें" },
  "nav.bookings": { en: "My Bookings", hi: "मेरी बुकिंग" },
  "nav.login": { en: "Login", hi: "लॉग इन" },
  "nav.register": { en: "Register", hi: "रजिस्टर" },
  "nav.profile": { en: "My Profile", hi: "मेरी प्रोफ़ाइल" },
  "nav.admin": { en: "Admin Dashboard", hi: "एडमिन डैशबोर्ड" },
  "nav.business": { en: "Business Profile", hi: "बिज़नेस प्रोफ़ाइल" },
  "nav.logout": { en: "Logout", hi: "लॉग आउट" },
  "nav.search": { en: "Search for a service", hi: "सेवा खोजें" },
  "nav.location": { en: "Rampur, Uttar Pradesh", hi: "रामपुर, उत्तर प्रदेश" },
  "nav.cart": { en: "Cart", hi: "कार्ट" },
  "nav.notifications": { en: "Notifications", hi: "सूचनाएँ" },
  "nav.favourites": { en: "Favourites", hi: "पसंदीदा" },
  "common.bookNow": { en: "Book Now", hi: "अभी बुक करें" },
  "common.addToCart": { en: "Add to Cart", hi: "कार्ट में जोड़ें" },
  "common.viewDetails": { en: "View Details", hi: "विवरण देखें" },
  "common.explore": { en: "Explore services", hi: "सेवाएँ देखें" },
  "common.viewAll": { en: "View all", hi: "सभी देखें" },
  "common.continue": { en: "Continue", hi: "आगे बढ़ें" },
  "common.back": { en: "Back", hi: "वापस" },
  "common.cancel": { en: "Cancel", hi: "रद्द करें" },
  "common.save": { en: "Save changes", hi: "बदलाव सहेजें" },
  "common.loading": { en: "Loading…", hi: "लोड हो रहा है…" },
  "common.rating": { en: "rating", hi: "रेटिंग" },
  "common.reviews": { en: "reviews", hi: "समीक्षाएँ" },
  "home.hero.title": { en: "Home services at your doorstep", hi: "आपके घर पर होम सर्विसेज़" },
  "home.hero.subtitle": {
    en: "Trusted professionals for every need in Rampur.",
    hi: "रामपुर की हर ज़रूरत के लिए भरोसेमंद प्रोफेशनल्स।",
  },
  "home.hero.searchPlaceholder": {
    en: "What service do you need today?",
    hi: "आज आपको कौन सी सेवा चाहिए?",
  },
  "home.trust.verified": { en: "Verified professionals", hi: "सत्यापित प्रोफेशनल्स" },
  "home.trust.pricing": { en: "Transparent pricing", hi: "पारदर्शी कीमतें" },
  "home.trust.cash": { en: "Cash after service", hi: "सेवा के बाद नकद" },
  "home.explore.title": { en: "Explore all services", hi: "सभी सेवाएँ देखें" },
  "home.explore.subtitle": {
    en: "From quick fixes to complete home care — trusted help is one tap away.",
    hi: "छोटी मरम्मत से लेकर पूरे घर की देखभाल तक — भरोसेमंद मदद बस एक टैप दूर।",
  },
  "home.mostBooked.title": { en: "Most booked in Rampur", hi: "रामपुर में सबसे ज़्यादा बुक" },
  "home.recommended.title": { en: "Recommended for your home", hi: "आपके घर के लिए सुझाव" },
  "home.hiring.title": { en: "Hire trusted staff for your shop", hi: "अपनी दुकान के लिए भरोसेमंद स्टाफ हायर करें" },
  "home.hiring.subtitle": {
    en: "Find helpers, sales assistants, cashiers and more from your own city.",
    hi: "अपने ही शहर से हेल्पर, सेल्स असिस्टेंट, कैशियर और बहुत कुछ पाएँ।",
  },
  "home.professionals.title": { en: "Available local professionals", hi: "उपलब्ध स्थानीय प्रोफेशनल्स" },
  "home.how.title": { en: "How WorkSaathi works", hi: "WorkSaathi कैसे काम करता है" },
  "home.why.title": { en: "Why choose WorkSaathi", hi: "WorkSaathi क्यों चुनें" },
  "home.testimonials.title": { en: "Loved by people in Rampur", hi: "रामपुर के लोगों की पसंद" },
  "home.areas.title": { en: "Areas we serve", hi: "हमारे सेवा क्षेत्र" },
  "home.faq.title": { en: "Frequently asked questions", hi: "अक्सर पूछे जाने वाले सवाल" },
  "footer.madeFor": { en: "Made for Rampur, Made for You.", hi: "रामपुर के लिए बना, आपके लिए बना।" },
  "common.language": { en: "हिंदी", hi: "English" },
  "booking.checkout": { en: "Checkout", hi: "चेकआउट" },
  "booking.summary": { en: "Booking summary", hi: "बुकिंग सारांश" },
  "booking.confirm": { en: "Confirm booking", hi: "बुकिंग कन्फर्म करें" },
  "auth.welcome": { en: "Welcome back", hi: "वापसी पर स्वागत है" },
};

export const useTranslation = (language: Language) => {
  return (key: keyof typeof translations | string) => {
    const entry = translations[key];
    return entry ? entry[language] : key;
  };
};
