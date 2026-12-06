// Google Sheets (via Google Apps Script Web App) zero-backend configuration.
// Paste your deployed Apps Script Web App URL (ends with /exec) below:
export const APPS_SCRIPT_WEBAPP_URL =
  "https://script.google.com/macros/s/AKfycbyK_jn8g4JcT6zAtRvSVy6RbLmmObqWFDm6zZE5gf-mDDRBwCWNVtnMBHPXuoyUXg/exec";

// Optional fallback: Google Form /formResponse URL & entry IDs if you prefer Google Forms
export const GOOGLE_FORM_CONFIG = {
  formActionUrl: "",
  fields: {
    rating: "entry.1000001",
    liked: "entry.1000002",
    improvement: "entry.1000003",
    route: "entry.1000004"
  }
};

export const LIKED_OPTIONS = [
  "Turn-by-turn navigation",
  "Map zoom & clarity",
  "Clean UI & design",
  "Agenda & exhibitor info",
  "Ask Navi & quick facilities"
];

export const FEEDBACK_STORAGE_KEY = "navaigator_summit_feedback_v1";

export function readStoredFeedback() {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function submitSummitFeedback({ rating, liked, improvement, routeContext }) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    rating,
    liked,
    improvement: improvement.trim(),
    route: routeContext || "General"
  };

  // Save locally as silent backup
  try {
    const existing = readStoredFeedback();
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify([entry, ...existing]));
  } catch {
    // Ignore storage quota errors
  }

  // 1. Primary: Silently post JSON (as text/plain to avoid CORS preflight) to Google Apps Script Web App -> Google Sheet
  const webAppUrl = APPS_SCRIPT_WEBAPP_URL?.trim();
  if (webAppUrl) {
    try {
      await fetch(webAppUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(entry)
      });
    } catch {
      // no-cors requests ignore opaque network errors silently
    }
    return entry;
  }

  // 2. Optional fallback: Silently post to Google Form -> Google Sheet when configured
  const url = GOOGLE_FORM_CONFIG.formActionUrl?.trim();
  if (url) {
    try {
      const formData = new FormData();
      formData.append(GOOGLE_FORM_CONFIG.fields.rating, String(rating));
      if (liked.length > 0) {
        liked.forEach((item) => formData.append(GOOGLE_FORM_CONFIG.fields.liked, item));
      }
      if (entry.improvement) {
        formData.append(GOOGLE_FORM_CONFIG.fields.improvement, entry.improvement);
      }
      if (GOOGLE_FORM_CONFIG.fields.route) {
        formData.append(GOOGLE_FORM_CONFIG.fields.route, entry.route);
      }
      await fetch(url, {
        method: "POST",
        mode: "no-cors",
        body: formData
      });
    } catch {
      // no-cors requests may ignore network errors silently
    }
  }

  return entry;
}
