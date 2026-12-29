// App-wide constants for the Cash Splitter app

export const TIMING = {
  PROCESSING_STEP_DELAY: 800,
  PROCESSING_START_DELAY: 1000,
  RESULTS_NAVIGATION_DELAY: 500,
  CAMERA_READY_DELAY: 100,
} as const;

export const CAMERA = {
  QUALITY: 0.7,
  ICON_SIZE: 28,
  CAPTURE_BUTTON_SIZE: 64,
  CAPTURE_BUTTON_RADIUS: 32,
} as const;

export const IMAGES = {
  QUALITY: 0.8,
  ASPECT_RATIO: [4, 3] as const,
  HEIGHT: 320, // h-80 in Tailwind
  UPLOAD_MAX_WIDTH: 1600,
  UPLOAD_QUALITY: 0.7,
} as const;

export const COLORS = {
  GRAY_800: "#374151",
  SKY_500: "#0ea5e9",
  SKY_400: "#38bdf8",
  WHITE: "#ffffff",
} as const;

export const MESSAGES = {
  CAMERA_PERMISSION: "Cash Splitter uses your camera to scan receipts.",
  GALLERY_PERMISSION: "Cash Splitter opens your photos so you can pick a receipt.",
  PROCESSING_STEPS: [
    "Reading your receipt...",
    "Finding the items...",
    "Adding it up...",
    "Almost done...",
  ],
  WEB_URL_GENERATED: "Your link is ready. Send it to your friends.",
  WEB_URL_ERROR: "Couldn't create the link. Please try again.",
  WEB_URL_TOO_LONG: "This bill is too long for one link.",

  ERRORS: {
    NETWORK: "You're offline. Check your connection and try again.",
    TIMEOUT: "This is taking too long. Please try again.",
    PROCESSING_FAILED: "We couldn't read this receipt. Please try again.",
    CAMERA_ERROR: "The camera had a problem. Please try again.",
    PERMISSION_DENIED: "Permission needed. You can turn it on in Settings.",
  },

  SUCCESS: {
    RECEIPT_PROCESSED: "Receipt scanned!",
    ITEM_ADDED: "Item added",
    ITEM_UPDATED: "Item updated",
    ITEM_DELETED: "Item removed",
  },
} as const;

export const API = {
  DEFAULT_MIME_TYPE: "image/jpeg",
  DEV_PORT: 3000,
  TIMEOUT_MS: 60000,
  MAX_RETRIES: 3,
} as const;

export const WEB_SHARING = {
  BASE_URL: "https://cash-splitter-v2.netlify.app/",
  MAX_URL_LENGTH: 2048,
  FALLBACK_SHARE_MESSAGE: "Here's our bill. Tap to see what you owe.",
} as const;

// UI Constants
export const UI = {
  COLORS: {
    PRIMARY: "#3b82f6",
    SECONDARY: "#64748b",
    SUCCESS: "#10b981",
    WARNING: "#f59e0b",
    ERROR: "#ef4444",
    SURFACE: "#f8fafc",
    SURFACE_DARK: "#0f172a",
  },
  SPACING: {
    XS: 4,
    SM: 8,
    MD: 16,
    LG: 24,
    XL: 32,
  },
  BORDER_RADIUS: {
    SM: 8,
    MD: 12,
    LG: 16,
    XL: 20,
  },
  FONT_SIZES: {
    XS: 12,
    SM: 14,
    BASE: 16,
    LG: 18,
    XL: 20,
    XXL: 24,
  },
} as const;

// Animation Constants
export const ANIMATIONS = {
  DURATION: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
  },
  EASING: {
    EASE_IN: "ease-in",
    EASE_OUT: "ease-out",
    EASE_IN_OUT: "ease-in-out",
  },
} as const;

// Feature Flags
export const FEATURES = {
  ENABLE_ANALYTICS: false, // Set to true if you want to add analytics
  ENABLE_CRASH_REPORTING: false, // Set to true if you want to add crash reporting
  ENABLE_DEBUG_LOGS: __DEV__,
  ENABLE_MOCK_DATA: __DEV__, // Only enable mock data in development
} as const;

// App Configuration
export const APP_CONFIG = {
  VERSION: "2.0.0",
  BUILD_NUMBER: 1,
  MIN_ANDROID_VERSION: 21,
  MIN_IOS_VERSION: "13.0",
  SUPPORTED_IMAGE_FORMATS: ["jpg", "jpeg", "png", "webp"],
  MAX_IMAGE_SIZE_MB: 10,
} as const;
