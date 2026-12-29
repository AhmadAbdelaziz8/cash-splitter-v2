export const IMAGES = {
  /** Wider photos are scaled down before upload; receipt text stays readable. */
  UPLOAD_MAX_WIDTH: 1600,
  UPLOAD_QUALITY: 0.7,
} as const;

export const API = {
  DEFAULT_MIME_TYPE: "image/jpeg",
  /** Port of the local API dev server (`npm run dev` at the repo root). */
  DEV_PORT: 3000,
  TIMEOUT_MS: 60000,
} as const;

export const WEB_SHARING = {
  BASE_URL: "https://cash-splitter-v2.netlify.app/",
} as const;
