// Location string → IANA timezone resolution

const CITY_TZ = {
  // North America
  "new york": "America/New_York", "nyc": "America/New_York",
  "los angeles": "America/Los_Angeles", "la": "America/Los_Angeles",
  "chicago": "America/Chicago", "houston": "America/Chicago",
  "dallas": "America/Chicago", "denver": "America/Denver",
  "phoenix": "America/Phoenix", "seattle": "America/Los_Angeles",
  "san francisco": "America/Los_Angeles", "sf": "America/Los_Angeles",
  "miami": "America/New_York", "boston": "America/New_York",
  "atlanta": "America/New_York", "toronto": "America/Toronto",
  "montreal": "America/Toronto", "vancouver": "America/Vancouver",
  "calgary": "America/Edmonton", "mexico city": "America/Mexico_City",
  // Europe
  "london": "Europe/London", "paris": "Europe/Paris",
  "berlin": "Europe/Berlin", "madrid": "Europe/Madrid",
  "barcelona": "Europe/Madrid", "rome": "Europe/Rome",
  "milan": "Europe/Rome", "amsterdam": "Europe/Amsterdam",
  "brussels": "Europe/Brussels", "vienna": "Europe/Vienna",
  "zurich": "Europe/Zurich", "geneva": "Europe/Zurich",
  "lausanne": "Europe/Zurich", "bern": "Europe/Zurich",
  "stockholm": "Europe/Stockholm", "oslo": "Europe/Oslo",
  "copenhagen": "Europe/Copenhagen", "helsinki": "Europe/Helsinki",
  "warsaw": "Europe/Warsaw", "prague": "Europe/Prague",
  "budapest": "Europe/Budapest", "bucharest": "Europe/Bucharest",
  "athens": "Europe/Athens", "istanbul": "Europe/Istanbul",
  "moscow": "Europe/Moscow", "lisbon": "Europe/Lisbon",
  "dublin": "Europe/Dublin", "luxembourg": "Europe/Luxembourg",
  // Asia / Pacific
  "dubai": "Asia/Dubai", "abu dhabi": "Asia/Dubai",
  "riyadh": "Asia/Riyadh", "tel aviv": "Asia/Jerusalem",
  "jerusalem": "Asia/Jerusalem", "karachi": "Asia/Karachi",
  "mumbai": "Asia/Kolkata", "delhi": "Asia/Kolkata",
  "kolkata": "Asia/Kolkata", "bangalore": "Asia/Kolkata",
  "dhaka": "Asia/Dhaka", "colombo": "Asia/Colombo",
  "kathmandu": "Asia/Kathmandu", "yangon": "Asia/Rangoon",
  "bangkok": "Asia/Bangkok", "jakarta": "Asia/Jakarta",
  "singapore": "Asia/Singapore", "kuala lumpur": "Asia/Kuala_Lumpur",
  "manila": "Asia/Manila", "hong kong": "Asia/Hong_Kong",
  "taipei": "Asia/Taipei", "beijing": "Asia/Shanghai",
  "shanghai": "Asia/Shanghai", "tokyo": "Asia/Tokyo",
  "osaka": "Asia/Tokyo", "seoul": "Asia/Seoul",
  "sydney": "Australia/Sydney", "melbourne": "Australia/Melbourne",
  "brisbane": "Australia/Brisbane", "perth": "Australia/Perth",
  "auckland": "Pacific/Auckland", "honolulu": "Pacific/Honolulu",
  // South America
  "sao paulo": "America/Sao_Paulo", "rio de janeiro": "America/Sao_Paulo",
  "buenos aires": "America/Argentina/Buenos_Aires",
  "santiago": "America/Santiago", "bogota": "America/Bogota",
  "lima": "America/Lima", "caracas": "America/Caracas",
  // Africa
  "cairo": "Africa/Cairo", "lagos": "Africa/Lagos",
  "nairobi": "Africa/Nairobi", "johannesburg": "Africa/Johannesburg",
  "cape town": "Africa/Johannesburg", "casablanca": "Africa/Casablanca",
  "accra": "Africa/Accra",
};

const COUNTRY_TZ = {
  "usa": "America/New_York", "united states": "America/New_York",
  "us": "America/New_York", "canada": "America/Toronto",
  "mexico": "America/Mexico_City", "brazil": "America/Sao_Paulo",
  "argentina": "America/Argentina/Buenos_Aires", "chile": "America/Santiago",
  "colombia": "America/Bogota", "peru": "America/Lima",
  "uk": "Europe/London", "united kingdom": "Europe/London",
  "england": "Europe/London", "france": "Europe/Paris",
  "germany": "Europe/Berlin", "spain": "Europe/Madrid",
  "italy": "Europe/Rome", "netherlands": "Europe/Amsterdam",
  "belgium": "Europe/Brussels", "austria": "Europe/Vienna",
  "switzerland": "Europe/Zurich", "sweden": "Europe/Stockholm",
  "norway": "Europe/Oslo", "denmark": "Europe/Copenhagen",
  "finland": "Europe/Helsinki", "poland": "Europe/Warsaw",
  "czechia": "Europe/Prague", "czech republic": "Europe/Prague",
  "hungary": "Europe/Budapest", "romania": "Europe/Bucharest",
  "greece": "Europe/Athens", "turkey": "Europe/Istanbul",
  "russia": "Europe/Moscow", "portugal": "Europe/Lisbon",
  "ireland": "Europe/Dublin", "uae": "Asia/Dubai",
  "united arab emirates": "Asia/Dubai", "saudi arabia": "Asia/Riyadh",
  "israel": "Asia/Jerusalem", "pakistan": "Asia/Karachi",
  "india": "Asia/Kolkata", "bangladesh": "Asia/Dhaka",
  "sri lanka": "Asia/Colombo", "nepal": "Asia/Kathmandu",
  "myanmar": "Asia/Rangoon", "thailand": "Asia/Bangkok",
  "indonesia": "Asia/Jakarta", "singapore": "Asia/Singapore",
  "malaysia": "Asia/Kuala_Lumpur", "philippines": "Asia/Manila",
  "hong kong": "Asia/Hong_Kong", "taiwan": "Asia/Taipei",
  "china": "Asia/Shanghai", "japan": "Asia/Tokyo",
  "south korea": "Asia/Seoul", "korea": "Asia/Seoul",
  "australia": "Australia/Sydney", "new zealand": "Pacific/Auckland",
  "egypt": "Africa/Cairo", "nigeria": "Africa/Lagos",
  "kenya": "Africa/Nairobi", "south africa": "Africa/Johannesburg",
  "morocco": "Africa/Casablanca", "ghana": "Africa/Accra",
};

/**
 * Given a location string like "Lausanne, Switzerland",
 * returns an IANA timezone string or falls back to browser TZ / UTC.
 */
export function resolveTimezone(location) {
  if (!location?.trim()) return getBrowserTimezone();
  const parts = location.toLowerCase().split(",").map((s) => s.trim());
  // Check city first
  for (const part of parts) {
    if (CITY_TZ[part]) return CITY_TZ[part];
  }
  // Then country (last segment usually)
  for (const part of [...parts].reverse()) {
    if (COUNTRY_TZ[part]) return COUNTRY_TZ[part];
  }
  return getBrowserTimezone();
}

export function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/**
 * Format a UTC date string into the user's local timezone.
 */
export function formatInTimezone(dateStr, timezone) {
  if (!dateStr) return "";
  const tz = timezone || getBrowserTimezone();
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}