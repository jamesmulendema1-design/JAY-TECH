export interface User {
  id: string;
  name: string;
  phone: string;
  balance: number;
  deposited: number;
  profit: number;
  withdrawn: number;
  referralCode: string;
  referredBy?: string;
  referralEarnings: number;
  role: 'user' | 'admin';
  isSuspended: boolean;
  is2faEnabled: boolean;
  createdAt: string;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  purchasedServers?: PurchasedServer[];
  password?: string;
  resetOtp?: string;
}

export interface ServerMachine {
  id: string;
  name: string;
  price: number;
  dailyReturn: number;
  twentyDayIncome: number;
  description: string;
  cores: string;
  ram: string;
  image?: string;
}

export interface PurchasedServer {
  id: string;
  serverId: string;
  serverName: string;
  price: number;
  dailyReturn: number;
  image?: string;
  purchasedAt: string;
  daysActive: number;
  lastClaimedAt?: string;
}

export interface Deposit {
  id: string;
  userPhone: string;
  amount: number;
  paymentNumber: string;
  reference: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Submitted';
  expiresAt: string;
  createdAt: string;
}

export interface Withdrawal {
  id: string;
  userPhone: string;
  amount: number;
  bank: string;
  mobileMoneyNumber: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export interface Transaction {
  id: string;
  userPhone: string;
  type: 'Deposit' | 'Withdrawal' | 'Profit' | 'Bonus' | 'Referral';
  amount: number;
  description: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Success' | 'Submitted';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  userPhone: string;
  sender: 'user' | 'admin';
  message: string;
  read?: boolean;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface SystemSettings {
  whatsappGroupLink: string;
  companyPaymentNumber: string;
  minWithdrawal: number;
}
