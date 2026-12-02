export const COUNTRIES = [
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩" },
  { code: "PH", name: "Philippines", flag: "🇵🇭" },
  { code: "MY", name: "Malaysia", flag: "🇲🇾" },
  { code: "PK", name: "Pakistan", flag: "🇵🇰" },
  { code: "BD", name: "Bangladesh", flag: "🇧🇩" },
  { code: "NP", name: "Nepal", flag: "🇳🇵" },
  { code: "LK", name: "Sri Lanka", flag: "🇱🇰" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "RU", name: "Russia", flag: "🇷🇺" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" },
  { code: "EG", name: "Egypt", flag: "🇪🇬" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "IE", name: "Ireland", flag: "🇮🇪" },
  { code: "PL", name: "Poland", flag: "🇵🇱" },
  { code: "UN", name: "Earth / Anonymous", flag: "🌍" }
];

export function detectUserCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.includes("Kolkata") || tz.includes("Calcutta")) {
      return COUNTRIES.find((c) => c.code === "IN");
    }
    if (tz.startsWith("America/")) {
      if (tz.includes("Toronto") || tz.includes("Vancouver")) {
        return COUNTRIES.find((c) => c.code === "CA");
      }
      if (tz.includes("Sao_Paulo")) return COUNTRIES.find((c) => c.code === "BR");
      if (tz.includes("Mexico")) return COUNTRIES.find((c) => c.code === "MX");
      return COUNTRIES.find((c) => c.code === "US");
    }
    if (tz.includes("London")) return COUNTRIES.find((c) => c.code === "GB");
    if (tz.startsWith("Australia/")) return COUNTRIES.find((c) => c.code === "AU");
    if (tz.includes("Berlin")) return COUNTRIES.find((c) => c.code === "DE");
    if (tz.includes("Paris")) return COUNTRIES.find((c) => c.code === "FR");
    if (tz.includes("Tokyo")) return COUNTRIES.find((c) => c.code === "JP");
    if (tz.includes("Seoul")) return COUNTRIES.find((c) => c.code === "KR");
    if (tz.includes("Singapore")) return COUNTRIES.find((c) => c.code === "SG");
    if (tz.includes("Dubai")) return COUNTRIES.find((c) => c.code === "AE");
    if (tz.includes("Karachi")) return COUNTRIES.find((c) => c.code === "PK");
    if (tz.includes("Dhaka")) return COUNTRIES.find((c) => c.code === "BD");

    const locale = navigator.language || "";
    const region = locale.split("-")[1]?.toUpperCase();
    const byLocale = COUNTRIES.find((c) => c.code === region);
    if (byLocale) return byLocale;
  } catch {
    // fallback below
  }
  return COUNTRIES.find((c) => c.code === "IN") || COUNTRIES[0];
}