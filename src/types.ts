export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  tier: 1 | 2 | 3 | 4;
  tokenBalance: number;
  verificationStatus: 'unverified' | 'pending' | 'verified';
  whatsapp?: string;
  idDocument?: string;
  businessDocs?: string;
  cart?: CartItem[];
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  description: string;
  logo: string;
  type?: 'retail' | 'logistics' | 'lender' | 'insurance';
  verificationStatus: 'verified' | 'unverified';
  rating: number;
  totalRatings: number;
  categories: string[];
  joinedAt: string;
  terms?: string;
  registrationNumber?: string;
  location?: string;
  taxInfo?: string;
}

export interface InsuranceQuote {
  id: string;
  productId: string;
  userId: string;
  vendorId: string;
  details: {
    itemValue?: number;
    individualsCount?: number;
    additionalInfo?: string;
  };
  status: 'pending' | 'quoted' | 'rejected';
  quoteAmount?: number;
  timestamp: string;
}

export interface LoanApplication {
  id: string;
  productId: string;
  userId: string;
  vendorId: string;
  amount: number;
  duration: string;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
  metadata?: any;
}

export interface Promotion {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  vendorId: string;
  productId?: string; // Optional: can apply to specific product or all vendor products
  active: boolean;
  expiryDate: string;
}

export interface Rating {
  id: string;
  vendorId: string;
  userId: string;
  score: number;
  comment: string;
  timestamp: string;
}

export interface Transaction {
  id?: string;
  fromUid: string;
  toUid: string;
  amount: number;
  currency?: string;
  type: 'transfer' | 'withdrawal' | 'payment' | 'credit' | 'exchange' | 'deposit';
  status: 'pending' | 'completed' | 'failed';
  timestamp: string;
  metadata?: {
    momoNumber?: string;
    network?: 'MTN' | 'Airtel';
    fiatAmount?: string;
    rate?: number;
    platform?: string;
    items?: any[];
  };
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface LogEntry {
  id: string;
  type: 'security' | 'transaction' | 'system';
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  vendorId: string;
  category: 'Transport' | 'Travel' | 'Commerce' | 'Events' | 'Digital';
  image: string;
  promotions?: Promotion[];
  metadata?: {
    routes?: string[];
    schedule?: string;
    amenities?: string[];
  };
}

export interface VerificationRequest {
  id: string;
  uid: string;
  targetTier: number;
  data: any;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}

export interface FinancialProduct {
  id: string;
  name: string;
  description: string;
  type: 'loan' | 'insurance';
  vendorId: string;
  price: number; // Interest rate or premium
  terms: string;
  status: 'pending' | 'active' | 'rejected';
  image: string;
  metadata: {
    maxAmount?: number;
    duration?: string;
    coverage?: string;
    deductible?: number;
  };
}

export type View = 'chat' | 'wallet' | 'siterep' | 'marketplace' | 'logs' | 'profile' | 'logistics' | 'bookings' | 'financial' | 'admin';
