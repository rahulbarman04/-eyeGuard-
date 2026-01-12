
import { LicenseKeyData, LicenseStatus, ValidationResponse, TrialData } from '../types';
import { STORAGE_KEYS, PRICING } from '../constants';

class LicenseService {
  private getDB(): Record<string, LicenseKeyData> {
    const db = localStorage.getItem(STORAGE_KEYS.MOCK_BACKEND_DB);
    return db ? JSON.parse(db) : {};
  }

  private saveDB(db: Record<string, LicenseKeyData>) {
    localStorage.setItem(STORAGE_KEYS.MOCK_BACKEND_DB, JSON.stringify(db));
  }

  private generateKey(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const generateSegment = () => {
      const randomValues = new Uint32Array(4);
      window.crypto.getRandomValues(randomValues);
      let segment = '';
      for (let i = 0; i < 4; i++) {
        segment += chars[randomValues[i] % chars.length];
      }
      return segment;
    };
    return `BLF-${generateSegment()}-${generateSegment()}-${generateSegment()}`;
  }

  // Find a key associated with an email
  findKeyByEmail(email: string): string | null {
    const db = this.getDB();
    const entry = Object.values(db).find(license => license.email.toLowerCase() === email.toLowerCase());
    return entry ? entry.key : null;
  }

  async processPayment(email: string): Promise<string> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const key = this.generateKey();
        const now = Date.now();
        const expiry = now + PRICING.enforcedExpiryDays * 24 * 60 * 60 * 1000;

        const newLicense: LicenseKeyData = {
          key,
          email,
          createdAt: now,
          expiresAt: expiry
        };

        const db = this.getDB();
        db[key] = newLicense;
        this.saveDB(db);

        // Simulated Email Body
        console.log(`
%c--------------------------------------------------
📩 EMAIL TO: ${email}
SUBJECT: Your LuminaShield License Key
--------------------------------------------------
Hello,

Thank you for your purchase! Here is your license key:

🔑 KEY: ${key}

Valid for 30 days. Paste this in the app to activate.
--------------------------------------------------%c`, "color: #1A73E8; font-weight: bold; background: #f0f7ff; padding: 10px;", "");
        
        resolve(key);
      }, 1500);
    });
  }

  startTrial(): void {
    const now = Date.now();
    const expiry = now + PRICING.trialDays * 24 * 60 * 60 * 1000;
    const trialData: TrialData = { startedAt: now, expiresAt: expiry };
    localStorage.setItem(STORAGE_KEYS.USER_TRIAL_DATA, JSON.stringify(trialData));
  }

  validateKey(key: string | null): ValidationResponse {
    const now = Date.now();

    if (key) {
      const db = this.getDB();
      const license = db[key];
      if (license) {
        if (now > license.expiresAt) {
          return { status: LicenseStatus.EXPIRED, data: license };
        }
        const diff = license.expiresAt - now;
        return { 
          status: LicenseStatus.ACTIVE, 
          data: license,
          daysRemaining: Math.ceil(diff / (1000 * 60 * 60 * 24))
        };
      }
    }

    const trialRaw = localStorage.getItem(STORAGE_KEYS.USER_TRIAL_DATA);
    if (trialRaw) {
      const trial: TrialData = JSON.parse(trialRaw);
      if (now < trial.expiresAt) {
        const diff = trial.expiresAt - now;
        return {
          status: LicenseStatus.TRIAL,
          trialData: trial,
          daysRemaining: Math.ceil(diff / (1000 * 60 * 60 * 24))
        };
      }
    }

    return { status: LicenseStatus.FREE };
  }

  getLocalKey(): string | null {
    return localStorage.getItem(STORAGE_KEYS.USER_LICENSE_KEY);
  }

  saveLocalKey(key: string) {
    localStorage.setItem(STORAGE_KEYS.USER_LICENSE_KEY, key);
  }

  getUserEmail(): string | null {
    return localStorage.getItem(STORAGE_KEYS.USER_EMAIL);
  }

  setUserEmail(email: string) {
    localStorage.setItem(STORAGE_KEYS.USER_EMAIL, email);
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.USER_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.USER_LICENSE_KEY);
    localStorage.removeItem(STORAGE_KEYS.USER_TRIAL_DATA);
  }
}

export const licenseService = new LicenseService();
