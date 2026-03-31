const CULTURAL_TRAITS = {
  "India": [
    "High linguistic and religious diversity (Hinduism, Islam, varied languages)",
    "Strong emphasis on family structures and traditional values",
    "Rich culinary heritage characterized by vast regional spice variations",
    "Deep-rooted traditions in arts, classical music, and dance forms",
    "Syncretic festivals reflecting historical multiculturalism"
  ],
  "United States of America": [
    "Strong emphasis on individualism and personal freedom",
    "High cultural diversity built on a history of immigration ('melting pot')",
    "Pragmatic and entrepreneurial spirit valuing innovation",
    "Global influence through entertainment, cinema, and pop culture",
    "Egalitarian social values with focus on democratic ideals"
  ],
  "China": [
    "Deep influence of Confucianism emphasizing respect, harmony, and hierarchy",
    "Strong collective identity and prioritizing family/community over individual",
    "Rich historical traditions in philosophy, calligraphy, and martial arts",
    "Rapid modernization coexisting with ancient customs",
    "Culinary emphasis on balance, regional diversity, and symbolism"
  ],
  "Russia": [
    "Strong sense of national pride and historical resilience",
    "Prominent contributions to classical literature, ballet, and arts",
    "Cultural emphasis on hospitality and close-knit personal relationships",
    "Deeply rooted Eastern Orthodox Christian traditions",
    "Complex duality of European and Asian cultural influences"
  ],
  "United Kingdom": [
    "Strong tradition of politeness, understatement, and unique humor",
    "Deep historical heritage reflecting its past global influence",
    "Significant contributions to global music, literature, and theater",
    "Cultural appreciation for sports traditions (football, cricket, rugby)",
    "Diverse modern society heavily influenced by post-colonial immigration"
  ],
  "France": [
    "High value placed on arts, philosophy, and intellectual expression",
    "Culinary exactness and appreciation for gastronomy and wine",
    "Strong emphasis on secularism (laïcité) and republican values",
    "Pride in fashion, aesthetics, and cultural heritage",
    "Valuing leisurely lifestyle and structured social etiquette"
  ],
  "Germany": [
    "Emphasis on efficiency, punctuality, and structured organization",
    "Deep intellectual history in philosophy, music, and science",
    "Strong regional identities and traditions (e.g., Oktoberfest, dialects)",
    "High regard for environmental consciousness and sustainability",
    "Direct communication style prioritizing honesty over superficial politeness"
  ],
  "Japan": [
    "High emphasis on harmony (Wa), respect, and social order",
    "Deep integration of traditional aesthetics and rapid technological advancement",
    "Strong work ethic and communal responsibility",
    "Meticulous attention to detail in arts, cuisine, and service (Omotenashi)",
    "Cultural synthesis of Shinto animism and Buddhist principles"
  ],
  "Saudi Arabia": [
    "Culture deeply rooted in Islamic traditions and values",
    "Strong emphasis on Arab hospitality, family ties, and tribal heritage",
    "Conservative social norms governed by religious principles",
    "Rich traditions involving falconry, poetry, and bedouin history",
    "Rapid cultural shifts due to modernization initiatives (Vision 2030)"
  ],
  "Pakistan": [
    "Strong Islamic identity shaping daily life and societal values",
    "Warm hospitality and tight-knit extended family networks",
    "Rich traditions in poetry, Sufi music, and regional folklore",
    "Culinary heritage emphasizing rich, spiced meats and wheat-based breads",
    "Diverse regional cultures (Punjabi, Sindhi, Pashtun, Baloch) with unique customs"
  ],
  "default": [
    "Unique local traditions heavily influenced by historical encounters",
    "Strong familial and community-based support systems",
    "Distinctive regional cuisine shaped by local geography and agriculture",
    "Cultural expressions through traditional music, folklore, and arts",
    "Evolving modern identity balancing globalization with heritage"
  ]
};

function getCulturalTraits(countryName) {
  return CULTURAL_TRAITS[countryName] || CULTURAL_TRAITS["default"];
}
