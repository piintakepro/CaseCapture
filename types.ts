
export enum SubscriptionStatus {
  ACTIVE = 'active',
  TRIALING = 'trialing',
  PAST_DUE = 'past_due',
  INACTIVE = 'inactive',
  INCOMPLETE = 'incomplete'
}

export interface FinancialDetail {
  provider: string;
  amount: number;
}

export interface Voicemail {
  id: string;
  firmId: string;
  callerId: string;
  timestamp: string;
  recordingUrl: string;
  smsSent: boolean;
  status: 'new' | 'archived';
}

export interface Lead {
  id: string;
  firmId: string; // Multi-tenant support
  timestamp: string;
  clientName: string;
  phone: string;
  email: string;
  smsConsent: boolean;
  accidentDate: string;
  accidentLocation: string;
  accidentType: 'car' | 'slip-and-fall' | 'other';
  injuries: string;
  treatment: string;
  faultDetails: string;
  witnesses: string;
  priorClaims: string;
  additionalEvidence: string;
  status: 'New' | 'Contacted' | 'Signed' | 'Rejected';
  
  // AI State
  processingStatus: 'completed' | 'pending_subscription';
  
  // AI Generated Data
  score: number;
  summary: string;
  redFlags: string[];
  profitEstimate: {
    gross: string;
    net: string;
  };
  details: string;

  // Enhanced Financial Data
  financials: {
    medicalBillsTotal: number;
    liens: FinancialDetail[];
    policyLimits: string;
  };
  
  // File attachments
  attachments: Attachment[];
}

export interface Attachment {
  name: string;
  type: string;
  data: string; // URL from Firebase Storage
}

export interface FirmSettings {
  firmId: string;
  ownerId: string;
  name: string;
  subscription: SubscriptionStatus;
  trialEndDate?: string;
  onboarded: boolean;
  apiKey?: string;
  nextBillingDate?: string;
  emailNotificationsEnabled: boolean; // New safety check toggle
  stripeCustomerId?: string; // Link to Stripe
  twilioPhoneNumber?: string; // Provisioned number
}

export interface FormData {
  clientName: string;
  phone: string;
  email: string;
  smsConsent: boolean;
  accidentDate: string;
  accidentLocation: string;
  accidentType: string;
  injuries: string;
  treatment: string;
  faultDetails: string;
  witnesses: string;
  priorClaims: string;
  files: File[];
}
