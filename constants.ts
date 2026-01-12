
export const COLORS = {
  googleBlue: '#1A73E8',
  googleGreen: '#34A853',
  googleYellow: '#FBBC05',
  googleRed: '#EA4335',
  bgLight: '#F8F9FA',
  white: '#FFFFFF',
};

export const PRICING = {
  amount: 11,
  currency: 'INR',
  validityDays: 30,
  enforcedExpiryDays: 29,
  trialDays: 14,
};

export const ADMIN_CONFIG = {
  ALLOW_LIST: ['admin@lumina.com', 'owner@shield.com'],
};

export const STORAGE_KEYS = {
  FIREBASE_MOCK_USERS: 'fb_users',
  FIREBASE_MOCK_LICENSES: 'fb_licenses',
  FIREBASE_MOCK_PAYMENTS: 'fb_payments',
  SESSION_USER: 'ls_session_user',
  APP_SETTINGS: 'ls_app_settings',
  // Added missing keys for licenseService compatibility
  MOCK_BACKEND_DB: 'ls_mock_db',
  USER_TRIAL_DATA: 'ls_trial_data',
  USER_LICENSE_KEY: 'ls_license_key',
  USER_EMAIL: 'ls_user_email',
};

export const PRESETS = {
  Day: { intensity: 15 },
  Evening: { intensity: 45 },
  Night: { intensity: 75 },
  Reading: { intensity: 30 },
};