
import { User, License, Payment, LicenseStatus, DashboardStats, TrialData } from '../types';
import { STORAGE_KEYS, PRICING, ADMIN_CONFIG } from '../constants';

class FirebaseService {
  // Helper: Firestore Collections Simulation
  private getCollection<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private saveCollection<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // --- Auth & Verification ---
  async requestEmailVerification(email: string): Promise<boolean> {
    console.log(`%c[FIREBASE AUTH] Sending verification to: ${email}`, "color: #1A73E8; font-weight: bold;");
    return true; // Simulate successful request
  }

  async verifyEmail(email: string): Promise<User> {
    const users = this.getCollection<User>(STORAGE_KEYS.FIREBASE_MOCK_USERS);
    let user = users.find(u => u.email === email);
    
    if (!user) {
      user = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        verified: true,
        createdAt: Date.now()
      };
      users.push(user);
      this.saveCollection(STORAGE_KEYS.FIREBASE_MOCK_USERS, users);
    } else {
      user.verified = true;
      this.saveCollection(STORAGE_KEYS.FIREBASE_MOCK_USERS, users);
    }
    return user;
  }

  /**
   * Generates a cryptographically secure license key.
   * Format: BLF-XXXX-XXXX-XXXX
   * Uses window.crypto for entropy and avoids ambiguous characters.
   */
  private generateSecureKey(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const generateSegment = () => {
      const randomValues = new Uint32Array(4);
      window.crypto.getRandomValues(randomValues);
      let segment = '';
      for (let i = 0; i < 4; i++) {
        // Use high-quality random byte and map to character set
        segment += chars[randomValues[i] % chars.length];
      }
      return segment;
    };
    return `BLF-${generateSegment()}-${generateSegment()}-${generateSegment()}`;
  }

  // --- Payment & Key Generation (Cloud Functions Mock) ---
  async processPaymentAndGenerateKey(email: string): Promise<License> {
    const payments = this.getCollection<Payment>(STORAGE_KEYS.FIREBASE_MOCK_PAYMENTS);
    const newPayment: Payment = {
      id: `PAY-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      email,
      amount: PRICING.amount,
      currency: 'INR',
      paymentStatus: 'paid',
      createdAt: Date.now()
    };
    payments.push(newPayment);
    this.saveCollection(STORAGE_KEYS.FIREBASE_MOCK_PAYMENTS, payments);

    const key = this.generateSecureKey();
    const now = Date.now();
    const expiry = now + PRICING.enforcedExpiryDays * 24 * 60 * 60 * 1000;

    const licenses = this.getCollection<License>(STORAGE_KEYS.FIREBASE_MOCK_LICENSES);
    
    licenses.forEach(l => {
      if (l.email === email && l.status === 'active') l.status = 'revoked';
    });

    const newLicense: License = {
      id: `LIC-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      email,
      activationKey: key,
      status: 'active',
      createdAt: now,
      expiresAt: expiry,
      plan: 'monthly',
      amount: PRICING.amount
    };

    licenses.push(newLicense);
    this.saveCollection(STORAGE_KEYS.FIREBASE_MOCK_LICENSES, licenses);

    console.log(`
%c--------------------------------------------------
📩 ACTIVATION KEY EMAIL
TO: ${email}
KEY: ${key}
EXPIRES: ${new Date(expiry).toLocaleDateString()}
--------------------------------------------------%c`, "color: #34A853; font-weight: bold;", "");

    return newLicense;
  }

  // --- Trial Management ---
  startTrial(email: string): TrialData {
    const trials = this.getCollection<TrialData & { email: string }>(STORAGE_KEYS.USER_TRIAL_DATA);
    let trial = trials.find(t => t.email === email);
    if (!trial) {
      const now = Date.now();
      trial = {
        email,
        startedAt: now,
        expiresAt: now + PRICING.trialDays * 24 * 60 * 60 * 1000
      };
      trials.push(trial);
      this.saveCollection(STORAGE_KEYS.USER_TRIAL_DATA, trials);
    }
    return trial;
  }

  getTrial(email: string): TrialData | undefined {
    const trials = this.getCollection<TrialData & { email: string }>(STORAGE_KEYS.USER_TRIAL_DATA);
    return trials.find(t => t.email === email);
  }

  // --- Validation ---
  validateActivationKey(key: string): { status: LicenseStatus; license?: License } {
    const licenses = this.getCollection<License>(STORAGE_KEYS.FIREBASE_MOCK_LICENSES);
    const license = licenses.find(l => l.activationKey === key);

    if (!license || license.status === 'revoked') return { status: LicenseStatus.INVALID };
    
    if (Date.now() > license.expiresAt) {
      if (license.status !== 'expired') {
        license.status = 'expired';
        this.saveCollection(STORAGE_KEYS.FIREBASE_MOCK_LICENSES, licenses);
      }
      return { status: LicenseStatus.EXPIRED, license };
    }

    return { status: LicenseStatus.ACTIVE, license };
  }

  // --- Admin Methods ---
  getAdminStats(): DashboardStats {
    const users = this.getCollection<User>(STORAGE_KEYS.FIREBASE_MOCK_USERS);
    const licenses = this.getCollection<License>(STORAGE_KEYS.FIREBASE_MOCK_LICENSES);
    const payments = this.getCollection<Payment>(STORAGE_KEYS.FIREBASE_MOCK_PAYMENTS);

    const activeLicenses = licenses.filter(l => l.status === 'active' && l.expiresAt > Date.now());
    const totalRevenue = payments.reduce((acc, curr) => acc + curr.amount, 0);
    const today = new Date().setHours(0, 0, 0, 0);
    const todayRevenue = payments
      .filter(p => p.createdAt >= today)
      .reduce((acc, curr) => acc + curr.amount, 0);

    return {
      totalUsers: users.length,
      verifiedUsers: users.filter(u => u.verified).length,
      activeLicenses: activeLicenses.length,
      totalRevenue,
      todayRevenue
    };
  }

  getUsers(): User[] { return this.getCollection<User>(STORAGE_KEYS.FIREBASE_MOCK_USERS); }
  getLicenses(): License[] { return this.getCollection<License>(STORAGE_KEYS.FIREBASE_MOCK_LICENSES); }
  
  expireLicense(id: string) {
    const licenses = this.getCollection<License>(STORAGE_KEYS.FIREBASE_MOCK_LICENSES);
    const license = licenses.find(l => l.id === id);
    if (license) license.status = 'expired';
    this.saveCollection(STORAGE_KEYS.FIREBASE_MOCK_LICENSES, licenses);
  }

  isAdmin(email: string): boolean {
    return ADMIN_CONFIG.ALLOW_LIST.includes(email.toLowerCase());
  }
}

export const firebase = new FirebaseService();
