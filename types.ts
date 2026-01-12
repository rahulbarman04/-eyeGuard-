
export enum LicenseStatus {
  FREE = 'FREE',
  TRIAL = 'TRIAL',
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  INVALID = 'INVALID'
}

export interface User {
  id: string;
  email: string;
  verified: boolean;
  createdAt: number;
}

export interface License {
  id: string;
  email: string;
  activationKey: string;
  status: 'active' | 'expired' | 'revoked';
  createdAt: number;
  expiresAt: number;
  plan: 'monthly';
  amount: number;
}

// Added LicenseKeyData to support licenseService
export interface LicenseKeyData {
  key: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

// Added TrialData to support licenseService
export interface TrialData {
  startedAt: number;
  expiresAt: number;
}

// Added ValidationResponse to support licenseService
export interface ValidationResponse {
  status: LicenseStatus;
  data?: LicenseKeyData;
  trialData?: TrialData;
  daysRemaining?: number;
}

export interface Payment {
  id: string;
  email: string;
  amount: number;
  currency: 'INR';
  paymentStatus: 'paid' | 'failed' | 'pending';
  createdAt: number;
}

export interface AppSettings {
  intensity: number;
  isAutoSchedule: boolean;
  isEyeRestEnabled: boolean;
  selectedPreset: 'Day' | 'Evening' | 'Night' | 'Reading' | 'Custom';
  focusMode: boolean;
  darkMode: boolean;
}

export interface DashboardStats {
  totalUsers: number;
  verifiedUsers: number;
  activeLicenses: number;
  totalRevenue: number;
  todayRevenue: number;
}