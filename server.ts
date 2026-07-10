import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { User, Deposit, Withdrawal, Transaction, ChatMessage, Announcement, SystemSettings, ServerMachine } from './src/types.js';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db-storage.json');

app.use(express.json());

// Initialize Database Storage
interface DatabaseSchema {
  users: User[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  transactions: Transaction[];
  chatMessages: ChatMessage[];
  announcements: Announcement[];
  settings: SystemSettings;
  machines?: ServerMachine[];
  adminCleanedUp?: boolean;
}

const defaultDB: DatabaseSchema = {
  users: [
    {
      id: 'usr_john',
      name: 'John Mulenga',
      phone: '0971234567',
      balance: 5300,
      deposited: 12500,
      profit: 4350,
      withdrawn: 18600,
      referralCode: 'JOHN4582',
      referralEarnings: 1200,
      role: 'user',
      isSuspended: false,
      is2faEnabled: false,
      password: '1234',
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
    }
  ],
  deposits: [],
  withdrawals: [],
  transactions: [],
  chatMessages: [
    {
      id: 'chat_1',
      userPhone: '0971234567',
      sender: 'user',
      message: 'Hello, how long does it take for withdrawals to reach Airtel money?',
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'chat_2',
      userPhone: '0971234567',
      sender: 'admin',
      message: 'Hello John! Airtel and MTN withdrawals are processed within 48hours.',
      createdAt: new Date(Date.now() - 23 * 3600 * 1000).toISOString()
    }
  ],
  announcements: [
    {
      id: 'ann_1',
      title: 'Welcome to Zambia’s Premium Investment Portal',
      content: 'We are officially live! Start growing your capital with Zambia’s highest yield, fully secured Mobile Money and Banking investment gateway.',
      createdAt: new Date().toISOString()
    }
  ],
  settings: {
    whatsappGroupLink: 'https://chat.whatsapp.com/ExampleZambiaVestCommunity',
    companyPaymentNumber: '0976620860, 0972189840, 0764780894',
    minWithdrawal: 100
  },
  machines: [
    {
      id: 'srv_silver',
      name: 'Silver Node Core S1',
      price: 150,
      dailyReturn: 7.50,
      twentyDayIncome: 150,
      description: 'Perfect for beginners. High-efficiency entry computing core node.',
      cores: '4 vCPUs',
      ram: '8GB ECC RAM',
      image: 'srv_silver'
    },
    {
      id: 'srv_gold',
      name: 'Gold Node Core G2',
      price: 500,
      dailyReturn: 30.00,
      twentyDayIncome: 600,
      description: 'High efficiency server node. Multi-threaded cloud processing optimization.',
      cores: '16 vCPUs',
      ram: '32GB ECC RAM',
      image: 'srv_gold'
    },
    {
      id: 'srv_platinum',
      name: 'Platinum Node Core P3',
      price: 1500,
      dailyReturn: 105.00,
      twentyDayIncome: 2100,
      description: 'Enterprise scaling capability. Advanced computation architecture.',
      cores: '64 vCPUs',
      ram: '128GB ECC RAM',
      image: 'srv_platinum'
    },
    {
      id: 'srv_enterprise',
      name: 'Enterprise Node Core E4',
      price: 5000,
      dailyReturn: 257.14,
      twentyDayIncome: 9000,
      description: 'Ultimate cloud node. Engineered for heavy industrial machine learning yields.',
      cores: '128 vCPUs',
      ram: '256GB ECC RAM',
      image: 'srv_enterprise'
    },
    {
      id: 'srv_quantum',
      name: 'Quantum Node Core Q5',
      price: 8000,
      dailyReturn: 371.43,
      twentyDayIncome: 13000,
      description: 'Next-generation quantum node. The absolute summit of financial passive power.',
      cores: '256 Qubit Cores',
      ram: '512GB Optical Storage',
      image: 'srv_quantum'
    }
  ]
};

let memoryDB: DatabaseSchema | null = null;

function getDB(): DatabaseSchema {
  if (memoryDB) {
    return memoryDB;
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2));
    memoryDB = JSON.parse(JSON.stringify(defaultDB));
    return memoryDB!;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const db = JSON.parse(raw) as DatabaseSchema;
    let modified = false;

    // One-time Admin cleanup to delete all existing admins and start a fresh registration
    if (!db.adminCleanedUp) {
      if (db.users) {
        db.users = db.users.filter(u => u.role !== 'admin' && u.id !== 'usr_admin' && u.phone !== '0960000000');
      }
      db.adminCleanedUp = true;
      modified = true;
    }

    if (db && db.users) {
      db.users.forEach(u => {
        if (!u.purchasedServers) {
          u.purchasedServers = [];
          modified = true;
        }
      });
    }
    if (!db.machines || db.machines.length === 0) {
      db.machines = defaultDB.machines;
      modified = true;
    }
    if (modified) {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
    memoryDB = db;
    return db;
  } catch (err) {
    console.error("Error reading database file, resetting to default schema", err);
    memoryDB = JSON.parse(JSON.stringify(defaultDB));
    return memoryDB!;
  }
}

function writeDB(data: DatabaseSchema) {
  memoryDB = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing to database file", err);
  }
}

// Helper to generate IDs
const generateId = (prefix: string) => `${prefix}_${Math.random().toString(36).substr(2, 9)}`;

// ================= AUTHENTICATION =================

app.post('/api/auth/register', (req, res) => {
  const { name, phone, password, referredBy, role } = req.body;
  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'Name, phone, and password are required' });
  }

  const db = getDB();
  const normalizedPhone = phone.trim();
  const existingUser = db.users.find(u => u.phone === normalizedPhone);

  if (existingUser) {
    return res.status(400).json({ error: 'Phone number already registered' });
  }

  const referralCode = name.substring(0, 4).toUpperCase() + Math.floor(1000 + Math.random() * 9000);
  
  // Track referral relationships
  let validReferrer = undefined;
  if (referredBy) {
    const refVal = referredBy.trim();
    const referrer = db.users.find(u => u.referralCode === refVal.toUpperCase() || u.phone === refVal);
    if (referrer) {
      validReferrer = referrer.referralCode;
    }
  }

  const newUser: User & { isNewUser?: boolean } = {
    id: generateId('usr'),
    name,
    phone: normalizedPhone,
    balance: role === 'admin' ? 1000000 : 50,
    deposited: 0,
    profit: 0,
    withdrawn: 0,
    referralCode,
    referredBy: validReferrer,
    referralEarnings: 0,
    role: role === 'admin' ? 'admin' : 'user',
    isSuspended: false,
    is2faEnabled: false,
    isNewUser: role !== 'admin',
    password,
    createdAt: new Date().toISOString()
  };

  const bonusTx: Transaction = {
    id: generateId('tx'),
    userPhone: normalizedPhone,
    type: 'Bonus',
    amount: 50,
    description: 'K50 Sign-up Bonus from FinGrow',
    status: 'Success',
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  db.transactions.push(bonusTx);
  writeDB(db);

  res.status(201).json({ message: 'Registration successful', user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: 'Phone and password are required' });
  }

  const db = getDB();
  
  // Auto-seed default administrator if the request matches default admin credentials
  if (phone === '0960000000' && password === '7777') {
    let adminUser = db.users.find(u => u.phone === '0960000000');
    if (!adminUser) {
      adminUser = {
        id: 'usr_admin',
        name: 'System Administrator',
        phone: '0960000000',
        balance: 1000000,
        deposited: 0,
        profit: 0,
        withdrawn: 0,
        referralCode: 'ADM7777',
        referralEarnings: 0,
        role: 'admin',
        isSuspended: false,
        is2faEnabled: false,
        password: '7777',
        createdAt: new Date().toISOString()
      };
      db.users.push(adminUser);
      writeDB(db);
    }
  }

  const user = db.users.find(u => u.phone === phone);

  if (!user) {
    return res.status(401).json({ error: 'Invalid phone or password' });
  }

  // Check against stored password, or fallback
  const storedPassword = user.password;
  if (storedPassword) {
    if (password !== storedPassword) {
      return res.status(401).json({ error: 'Incorrect PIN password details' });
    }
  } else {
    // Fallback for pre-existing users without stored password
    if (password !== 'password123' && password !== 'admin123' && password !== '1234' && password !== '7777' && password.length < 4) {
      return res.status(401).json({ error: 'Incorrect password details' });
    }
    // Set password so they have it
    user.password = password;
    writeDB(db);
  }

  if (user.isSuspended) {
    return res.status(403).json({ error: 'Your account is currently suspended. Please contact customer support.' });
  }

  res.json({ message: 'Login successful', user });
});

app.post('/api/user/clear-new-user', (req, res) => {
  const { phone } = req.body;
  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (user) {
    delete (user as any).isNewUser;
    writeDB(db);
  }
  res.json({ success: true });
});

app.post('/api/auth/forgot-password-request', (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'This phone number is not registered in our system.' });
  }

  // Generate 4-digit numeric OTP code
  const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
  user.resetOtp = otpCode;
  writeDB(db);

  res.json({ success: true, otp: otpCode, message: 'OTP verification code generated successfully!' });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { phone, otp, newPassword } = req.body;
  if (!phone || !otp || !newPassword) {
    return res.status(400).json({ error: 'Phone, OTP code, and new password are required' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (!user.resetOtp || user.resetOtp !== otp.trim()) {
    return res.status(400).json({ error: 'Invalid or expired OTP confirmation code. Please try again.' });
  }

  user.password = newPassword;
  delete user.resetOtp; // Clear OTP after success
  user.createdAt = new Date().toISOString(); // refresh time
  writeDB(db);

  res.json({ success: true, message: 'Password reset successfully' });
});

app.post('/api/auth/toggle-2fa', (req, res) => {
  const { phone } = req.body;
  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.is2faEnabled = !user.is2faEnabled;
  writeDB(db);

  res.json({ success: true, is2faEnabled: user.is2faEnabled });
});

// ================= SERVER NODE MACHINES =================
const SERVER_MACHINES: ServerMachine[] = [
  {
    id: 'srv_silver',
    name: 'Silver Node Core S1',
    price: 150,
    dailyReturn: 7.50, // 5% daily return
    twentyDayIncome: 150, // 20 days: 7.50 * 20 = 150
    description: 'Perfect for beginners. High-efficiency entry computing core node.',
    cores: '4 vCPUs',
    ram: '8GB ECC RAM',
    image: 'srv_silver'
  },
  {
    id: 'srv_gold',
    name: 'Gold Node Core G2',
    price: 500,
    dailyReturn: 30.00, // 6% daily return
    twentyDayIncome: 600, // 20 days: 30.00 * 20 = 600
    description: 'High efficiency server node. Multi-threaded cloud processing optimization.',
    cores: '16 vCPUs',
    ram: '32GB ECC RAM',
    image: 'srv_gold'
  },
  {
    id: 'srv_platinum',
    name: 'Platinum Node Core P3',
    price: 1500,
    dailyReturn: 105.00, // 7% daily return
    twentyDayIncome: 2100, // 20 days: 105.00 * 20 = 2100
    description: 'Enterprise scaling capability. Advanced computation architecture.',
    cores: '64 vCPUs',
    ram: '128GB ECC RAM',
    image: 'srv_platinum'
  },
  {
    id: 'srv_enterprise',
    name: 'Enterprise Node Core E4',
    price: 5000,
    dailyReturn: 257.14, // 9000 / 35 = 257.14
    twentyDayIncome: 9000, // 35 days: 9000.00
    description: 'Ultimate cloud node. Engineered for heavy industrial machine learning yields.',
    cores: '128 vCPUs',
    ram: '256GB ECC RAM',
    image: 'srv_enterprise'
  },
  {
    id: 'srv_quantum',
    name: 'Quantum Node Core Q5',
    price: 8000, // price changed to 8000 as requested
    dailyReturn: 371.43, // 13000 / 35 = 371.43
    twentyDayIncome: 13000, // 35 days: 13000.00
    description: 'Next-generation quantum node. The absolute summit of financial passive power.',
    cores: '256 Qubit Cores',
    ram: '512GB Optical Storage',
    image: 'srv_quantum'
  }
];

app.get('/api/servers', (req, res) => {
  const db = getDB();
  res.json(db.machines || SERVER_MACHINES);
});

app.post('/api/user/save-bank-details', (req, res) => {
  const { phone, bankName, bankAccountName, bankAccountNumber } = req.body;
  if (!phone || !bankName || !bankAccountName || !bankAccountNumber) {
    return res.status(400).json({ error: 'All banking/mobile wallet fields are required.' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'Investor account not found' });
  }

  user.bankName = bankName;
  user.bankAccountName = bankAccountName;
  user.bankAccountNumber = bankAccountNumber;

  writeDB(db);
  res.json({ success: true, message: 'Bank details saved successfully', user });
});

app.post('/api/user/buy-server', (req, res) => {
  const { phone, serverId } = req.body;
  if (!phone || !serverId) {
    return res.status(400).json({ error: 'Phone and serverId are required' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'Investor account not found' });
  }

  const server = (db.machines || SERVER_MACHINES).find(s => s.id === serverId);
  if (!server) {
    return res.status(404).json({ error: 'Server machine model not found' });
  }

  if (user.balance < server.price) {
    return res.status(400).json({ error: 'Insufficient wallet balance. Please make a deposit first.' });
  }

  // Deduct balance and register investment
  user.balance -= server.price;
  user.deposited += server.price;

  if (!user.purchasedServers) {
    user.purchasedServers = [];
  }

  const newPurchased = {
    id: generateId('ps'),
    serverId: server.id,
    serverName: server.name,
    price: server.price,
    dailyReturn: server.dailyReturn,
    image: server.image,
    purchasedAt: new Date().toISOString(),
    daysActive: 0,
    lastClaimedAt: new Date().toISOString()
  };

  user.purchasedServers.push(newPurchased);

  // Create a transaction record
  db.transactions.push({
    id: generateId('tx'),
    userPhone: phone,
    type: 'Deposit',
    amount: server.price,
    description: `Rented ${server.name} Server (K${server.price})`,
    status: 'Success',
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.json({ success: true, message: `Successfully activated ${server.name}!`, user });
});

app.post('/api/user/refund-server', (req, res) => {
  const { phone, purchasedServerId } = req.body;
  if (!phone || !purchasedServerId) {
    return res.status(400).json({ error: 'Phone and purchasedServerId are required' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'Investor account not found' });
  }

  if (!user.purchasedServers || user.purchasedServers.length === 0) {
    return res.status(400).json({ error: 'No active servers to unselect/refund' });
  }

  const index = user.purchasedServers.findIndex(s => s.id === purchasedServerId);
  if (index === -1) {
    return res.status(404).json({ error: 'Selected rented server not found' });
  }

  const purchased = user.purchasedServers[index];
  
  // Refund the price to user balance, adjust deposited
  user.balance += purchased.price;
  user.deposited = Math.max(0, user.deposited - purchased.price);

  // Remove from the list
  user.purchasedServers.splice(index, 1);

  // Create a transaction record
  db.transactions.push({
    id: generateId('tx'),
    userPhone: phone,
    type: 'Bonus',
    amount: purchased.price,
    description: `Unselected and refunded ${purchased.serverName} (K${purchased.price})`,
    status: 'Success',
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.json({ success: true, message: `Successfully unselected and refunded ${purchased.serverName}!`, user });
});

app.post('/api/user/renew-server', (req, res) => {
  const { phone, purchasedServerId } = req.body;
  if (!phone || !purchasedServerId) {
    return res.status(400).json({ error: 'Phone and purchasedServerId are required' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'Investor account not found' });
  }

  if (!user.purchasedServers || user.purchasedServers.length === 0) {
    return res.status(400).json({ error: 'No rented servers found' });
  }

  const ps = user.purchasedServers.find(s => s.id === purchasedServerId);
  if (!ps) {
    return res.status(404).json({ error: 'Rented machine not found' });
  }

  if (user.balance < ps.price) {
    return res.status(400).json({ error: `Insufficient balance. You need K${ps.price} to renew this server.` });
  }

  // Deduct balance and reset server progress
  user.balance -= ps.price;
  user.deposited += ps.price;
  ps.daysActive = 0;
  delete ps.lastClaimedAt; // resets claim timer so they can claim immediately

  // Create a transaction record
  db.transactions.push({
    id: generateId('tx'),
    userPhone: phone,
    type: 'Deposit',
    amount: ps.price,
    description: `Renewed ${ps.serverName} Server (K${ps.price})`,
    status: 'Success',
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.json({ success: true, message: `Successfully renewed and reactivated ${ps.serverName}!`, user });
});

app.post('/api/user/claim-server-yield', (req, res) => {
  const { phone, purchasedServerId } = req.body;
  if (!phone || !purchasedServerId) {
    return res.status(400).json({ error: 'Phone and purchasedServerId are required' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'Investor account not found' });
  }

  const ps = user.purchasedServers?.find(s => s.id === purchasedServerId);
  if (!ps) {
    return res.status(404).json({ error: 'Rented machine not found' });
  }

  // Check 24-hour limit
  if (ps.lastClaimedAt) {
    const elapsedMs = Date.now() - new Date(ps.lastClaimedAt).getTime();
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;
    if (elapsedMs < twentyFourHoursMs) {
      const remainingMs = twentyFourHoursMs - elapsedMs;
      const hours = Math.floor(remainingMs / (3600 * 1000));
      const minutes = Math.floor((remainingMs % (3600 * 1000)) / (60 * 1000));
      const seconds = Math.floor((remainingMs % (60 * 1000)) / 1000);
      return res.status(400).json({ 
        error: `Yield can only be claimed once every 24 hours. Please wait ${hours}h ${minutes}m ${seconds}s.` 
      });
    }
  }

  // Claim yield
  ps.daysActive += 1;
  ps.lastClaimedAt = new Date().toISOString();
  
  user.balance += ps.dailyReturn;
  user.profit += ps.dailyReturn;

  db.transactions.push({
    id: generateId('tx'),
    userPhone: phone,
    type: 'Profit',
    amount: ps.dailyReturn,
    description: `Claimed daily yield from ${ps.serverName} Node (Day ${ps.daysActive})`,
    status: 'Success',
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.json({ 
    success: true, 
    message: `Successfully received K${ps.dailyReturn} from ${ps.serverName}!`, 
    user 
  });
});

// ================= USER OPERATIONS =================

app.get('/api/user/profile/:phone', (req, res) => {
  const db = getDB();
  const user = db.users.find(u => u.phone === req.params.phone);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

app.get('/api/user/transactions/:phone', (req, res) => {
  const db = getDB();
  const list = db.transactions.filter(t => t.userPhone === req.params.phone);
  res.json(list.reverse()); // latest first
});

app.post('/api/user/deposit', (req, res) => {
  const { phone, amount } = req.body;
  if (!phone || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid deposit amount' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Generate a random reference e.g., INV458291
  const reference = 'INV' + Math.floor(100000 + Math.random() * 900000);
  
  // Zambian Mobile money payment receivers (rotates to ensure a different number is presented)
  let paymentNumbers = ['0976620860', '0972189840', '0764780894'];
  
  if (db.settings && db.settings.companyPaymentNumber) {
    const customList = db.settings.companyPaymentNumber
      .split(',')
      .map((n: string) => n.trim())
      .filter((n: string) => n.length > 0);
    if (customList.length > 0) {
      paymentNumbers = customList;
    }
  }

  // Find user's last deposit to avoid presenting the same payment number twice in a row if possible
  const userDeposits = db.deposits.filter((d: any) => d.userPhone === phone);
  let paymentNumber = '';

  if (userDeposits.length > 0 && paymentNumbers.length > 1) {
    // Sort deposits by date descending to find the latest one
    const sorted = [...userDeposits].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const lastPaymentNumber = sorted[0].paymentNumber;
    
    // Filter out the last payment number to guarantee a different one
    const availableNumbers = paymentNumbers.filter((num: string) => num !== lastPaymentNumber);
    if (availableNumbers.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableNumbers.length);
      paymentNumber = availableNumbers[randomIndex];
    } else {
      paymentNumber = paymentNumbers[0];
    }
  } else {
    const randomIndex = Math.floor(Math.random() * paymentNumbers.length);
    paymentNumber = paymentNumbers[randomIndex];
  }

  const newDeposit: Deposit = {
    id: generateId('dep'),
    userPhone: phone,
    amount: Number(amount),
    paymentNumber,
    reference,
    status: 'Pending',
    expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes expiration
    createdAt: new Date().toISOString()
  };

  const newTx: Transaction = {
    id: generateId('tx'),
    userPhone: phone,
    type: 'Deposit',
    amount: Number(amount),
    description: `Deposit Request - Ref: ${reference}`,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  db.deposits.push(newDeposit);
  db.transactions.push(newTx);
  writeDB(db);

  res.json(newDeposit);
});

app.post('/api/user/confirm-deposit', (req, res) => {
  const { depositId } = req.body;
  const db = getDB();
  const deposit = db.deposits.find(d => d.id === depositId);
  
  if (!deposit) {
    return res.status(404).json({ error: 'Deposit request not found' });
  }

  // If the deposit is already approved, return success
  if (deposit.status === 'Approved') {
    return res.json({ success: true, message: 'Deposit already approved and credited!' });
  }

  // Set status to Submitted (waiting for admin to approve)
  deposit.status = 'Submitted';

  // Synchronize/Create submitted transaction record
  const pendingTx = db.transactions.find(t => 
    t.userPhone === deposit.userPhone && 
    t.type === 'Deposit' && 
    (t.status === 'Pending' || t.status === 'Submitted') && 
    t.description.includes(deposit.reference)
  );

  if (pendingTx) {
    pendingTx.status = 'Submitted';
    pendingTx.description = `Deposit Submitted - Ref: ${deposit.reference}`;
  } else {
    db.transactions.push({
      id: generateId('tx'),
      userPhone: deposit.userPhone,
      type: 'Deposit',
      amount: deposit.amount,
      description: `Deposit Submitted - Ref: ${deposit.reference}`,
      status: 'Submitted',
      createdAt: new Date().toISOString()
    });
  }

  writeDB(db);
  res.json({ success: true, message: 'Deposit confirmation recorded! Waiting for administrator review.' });
});

app.get('/api/user/withdrawals/:phone', (req, res) => {
  const db = getDB();
  const list = db.withdrawals.filter(w => w.userPhone === req.params.phone);
  res.json(list.reverse());
});

app.post('/api/user/withdraw', (req, res) => {
  const { phone, amount, bank, mobileMoneyNumber } = req.body;
  if (!phone || !amount || amount <= 0 || !bank || !mobileMoneyNumber) {
    return res.status(400).json({ error: 'All fields are required and amount must be positive' });
  }

  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (amount < db.settings.minWithdrawal) {
    return res.status(400).json({ error: `Minimum withdrawal is K${db.settings.minWithdrawal}` });
  }

  if (user.balance < amount) {
    return res.status(400).json({ error: 'Insufficient funds in your account balance' });
  }

  // Deduct user balance immediately to hold it in escrow
  user.balance -= Number(amount);

  const newWithdrawal: Withdrawal = {
    id: generateId('wd'),
    userPhone: phone,
    amount: Number(amount),
    bank,
    mobileMoneyNumber,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  const newTx: Transaction = {
    id: generateId('tx'),
    userPhone: phone,
    type: 'Withdrawal',
    amount: Number(amount),
    description: `Withdrawal request to ${bank} (${mobileMoneyNumber})`,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  db.withdrawals.push(newWithdrawal);
  db.transactions.push(newTx);
  writeDB(db);

  res.json({ success: true, withdrawal: newWithdrawal, balance: user.balance });
});

// ================= SUPPORT CHAT =================

app.get('/api/chat/:phone', (req, res) => {
  const db = getDB();
  const list = db.chatMessages.filter(m => m.userPhone === req.params.phone);
  res.json(list);
});

app.post('/api/chat', (req, res) => {
  const { phone, sender, message } = req.body;
  if (!phone || !sender || !message) {
    return res.status(400).json({ error: 'Incomplete chat fields' });
  }

  const db = getDB();
  const newMessage: ChatMessage = {
    id: generateId('chat'),
    userPhone: phone,
    sender,
    message,
    read: sender === 'admin' ? false : true,
    createdAt: new Date().toISOString()
  };

  db.chatMessages.push(newMessage);
  writeDB(db);

  res.status(201).json(newMessage);
});

app.post('/api/chat/read', (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number required' });
  }
  const db = getDB();
  let updated = false;
  if (db.chatMessages) {
    db.chatMessages = db.chatMessages.map(m => {
      if (m.userPhone === phone && m.sender === 'admin' && !m.read) {
        m.read = true;
        updated = true;
      }
      return m;
    });
  }
  if (updated) {
    writeDB(db);
  }
  res.json({ success: true });
});

// ================= SYSTEM INFO =================

app.get('/api/settings', (req, res) => {
  const db = getDB();
  res.json(db.settings);
});

app.get('/api/announcements', (req, res) => {
  const db = getDB();
  res.json([...db.announcements].reverse());
});

// ================= ADMINISTRATIVE CONTROL PANEL =================

app.get('/api/admin/users', (req, res) => {
  const db = getDB();
  res.json(db.users);
});

app.get('/api/admin/chats', (req, res) => {
  const db = getDB();
  res.json(db.chatMessages || []);
});

app.post('/api/admin/chat/broadcast', (req, res) => {
  const { message, adminPhone } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  if (adminPhone !== '0960000000') {
    return res.status(403).json({ error: 'Access Denied: Only the main system administrator can broadcast messages.' });
  }

  const db = getDB();
  const usersToBroadcast = db.users.filter(u => u.role !== 'admin');

  if (usersToBroadcast.length === 0) {
    return res.status(400).json({ error: 'No registered users found' });
  }

  const messagesAdded: ChatMessage[] = [];
  usersToBroadcast.forEach(user => {
    const newMessage: ChatMessage = {
      id: generateId('chat'),
      userPhone: user.phone,
      sender: 'admin',
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.chatMessages.push(newMessage);
    messagesAdded.push(newMessage);
  });

  writeDB(db);
  res.json({ success: true, count: messagesAdded.length });
});

app.post('/api/admin/users/suspend', (req, res) => {
  const { phone } = req.body;
  const db = getDB();
  const user = db.users.find(u => u.phone === phone);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (user.role === 'admin') {
    return res.status(400).json({ error: 'Cannot suspend an administrator account' });
  }

  user.isSuspended = !user.isSuspended;
  writeDB(db);
  res.json({ success: true, isSuspended: user.isSuspended });
});

app.post('/api/admin/users/delete', (req, res) => {
  const { phone } = req.body;
  const db = getDB();
  const userIndex = db.users.findIndex(u => u.phone === phone);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });

  const user = db.users[userIndex];
  if (user.role === 'admin') {
    return res.status(400).json({ error: 'Cannot delete an administrator account' });
  }

  db.users.splice(userIndex, 1);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/admin/deposits', (req, res) => {
  const db = getDB();
  res.json([...db.deposits].reverse());
});

app.post('/api/admin/deposits/approve', (req, res) => {
  const { depositId } = req.body;
  const db = getDB();
  const deposit = db.deposits.find(d => d.id === depositId);
  if (!deposit) return res.status(404).json({ error: 'Deposit not found' });

  if (deposit.status !== 'Pending' && deposit.status !== 'Submitted') {
    return res.status(400).json({ error: 'This deposit has already been processed' });
  }

  deposit.status = 'Approved';

  const user = db.users.find(u => u.phone === deposit.userPhone);
  if (user) {
    // Check if first deposit to trigger referral bonus (10% reward)
    const isFirstDeposit = user.deposited === 0;

    user.balance += deposit.amount;
    user.deposited += deposit.amount;

    // Handle referral bonus
    if (isFirstDeposit && user.referredBy) {
      const referrer = db.users.find(u => u.referralCode === user.referredBy);
      if (referrer) {
        const bonusAmount = deposit.amount * 0.10; // 10%
        referrer.balance += bonusAmount;
        referrer.referralEarnings += bonusAmount;

        // Log referral bonus transaction
        db.transactions.push({
          id: generateId('tx'),
          userPhone: referrer.phone,
          type: 'Bonus',
          amount: bonusAmount,
          description: `Referral 10% bonus from ${user.name}'s first deposit!`,
          status: 'Success',
          createdAt: new Date().toISOString()
        });
      }
    }

    // Synchronize pending transaction status to Approved
    const pendingTx = db.transactions.find(t => 
      t.userPhone === deposit.userPhone && 
      t.type === 'Deposit' && 
      (t.status === 'Pending' || t.status === 'Submitted') && 
      t.description.includes(deposit.reference)
    );

    if (pendingTx) {
      pendingTx.status = 'Approved';
      pendingTx.description = `Deposit Approved - Ref: ${deposit.reference}`;
    } else {
      db.transactions.push({
        id: generateId('tx'),
        userPhone: deposit.userPhone,
        type: 'Deposit',
        amount: deposit.amount,
        description: `Deposit Approved - Ref: ${deposit.reference}`,
        status: 'Approved',
        createdAt: new Date().toISOString()
      });
    }
  }

  writeDB(db);
  res.json({ success: true, deposit });
});

app.post('/api/admin/deposits/reject', (req, res) => {
  const { depositId } = req.body;
  const db = getDB();
  const deposit = db.deposits.find(d => d.id === depositId);
  if (!deposit) return res.status(404).json({ error: 'Deposit not found' });

  if (deposit.status !== 'Pending' && deposit.status !== 'Submitted') {
    return res.status(400).json({ error: 'This deposit has already been processed' });
  }

  deposit.status = 'Rejected';

  // Synchronize pending transaction status to Rejected
  const pendingTx = db.transactions.find(t => 
    t.userPhone === deposit.userPhone && 
    t.type === 'Deposit' && 
    (t.status === 'Pending' || t.status === 'Submitted') && 
    t.description.includes(deposit.reference)
  );

  if (pendingTx) {
    pendingTx.status = 'Rejected';
    pendingTx.description = `Deposit Rejected - Ref: ${deposit.reference}`;
  } else {
    db.transactions.push({
      id: generateId('tx'),
      userPhone: deposit.userPhone,
      type: 'Deposit',
      amount: deposit.amount,
      description: `Deposit Rejected - Ref: ${deposit.reference}`,
      status: 'Rejected',
      createdAt: new Date().toISOString()
    });
  }

  writeDB(db);
  res.json({ success: true, deposit });
});

app.get('/api/admin/withdrawals', (req, res) => {
  const db = getDB();
  res.json([...db.withdrawals].reverse());
});

app.post('/api/admin/withdrawals/approve', (req, res) => {
  const { withdrawalId } = req.body;
  const db = getDB();
  const withdrawal = db.withdrawals.find(w => w.id === withdrawalId);
  if (!withdrawal) return res.status(404).json({ error: 'Withdrawal not found' });

  if (withdrawal.status !== 'Pending') {
    return res.status(400).json({ error: 'This withdrawal has already been processed' });
  }

  withdrawal.status = 'Approved';

  const user = db.users.find(u => u.phone === withdrawal.userPhone);
  if (user) {
    user.withdrawn += withdrawal.amount;

    // Synchronize pending transaction status to Approved
    const pendingTx = db.transactions.find(t => 
      t.userPhone === withdrawal.userPhone && 
      t.type === 'Withdrawal' && 
      t.status === 'Pending' &&
      Math.abs(t.amount - withdrawal.amount) < 0.01
    );

    if (pendingTx) {
      pendingTx.status = 'Approved';
      pendingTx.description = `Withdrawal Approved - Paid to ${withdrawal.bank} (${withdrawal.mobileMoneyNumber})`;
    } else {
      db.transactions.push({
        id: generateId('tx'),
        userPhone: withdrawal.userPhone,
        type: 'Withdrawal',
        amount: withdrawal.amount,
        description: `Withdrawal successfully paid to ${withdrawal.bank}`,
        status: 'Approved',
        createdAt: new Date().toISOString()
      });
    }
  }

  writeDB(db);
  res.json({ success: true, withdrawal });
});

app.post('/api/admin/withdrawals/reject', (req, res) => {
  const { withdrawalId } = req.body;
  const db = getDB();
  const withdrawal = db.withdrawals.find(w => w.id === withdrawalId);
  if (!withdrawal) return res.status(404).json({ error: 'Withdrawal not found' });

  if (withdrawal.status !== 'Pending') {
    return res.status(400).json({ error: 'This withdrawal has already been processed' });
  }

  withdrawal.status = 'Rejected';

  const user = db.users.find(u => u.phone === withdrawal.userPhone);
  if (user) {
    // Return money to user balance
    user.balance += withdrawal.amount;

    // Synchronize pending transaction status to Rejected
    const pendingTx = db.transactions.find(t => 
      t.userPhone === withdrawal.userPhone && 
      t.type === 'Withdrawal' && 
      t.status === 'Pending' &&
      Math.abs(t.amount - withdrawal.amount) < 0.01
    );

    if (pendingTx) {
      pendingTx.status = 'Rejected';
      pendingTx.description = `Withdrawal Rejected - funds K${withdrawal.amount} refunded to balance`;
    } else {
      db.transactions.push({
        id: generateId('tx'),
        userPhone: withdrawal.userPhone,
        type: 'Withdrawal',
        amount: withdrawal.amount,
        description: `Withdrawal rejected - funds K${withdrawal.amount} refunded to balance`,
        status: 'Rejected',
        createdAt: new Date().toISOString()
      });
    }
  }

  writeDB(db);
  res.json({ success: true, withdrawal });
});

app.post('/api/admin/settings', (req, res) => {
  const { whatsappGroupLink, companyPaymentNumber, minWithdrawal } = req.body;
  const db = getDB();
  
  if (whatsappGroupLink) db.settings.whatsappGroupLink = whatsappGroupLink;
  if (companyPaymentNumber) db.settings.companyPaymentNumber = companyPaymentNumber;
  if (minWithdrawal) db.settings.minWithdrawal = Number(minWithdrawal);

  writeDB(db);
  res.json({ success: true, settings: db.settings });
});

app.post('/api/admin/announcements', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });

  const db = getDB();
  const ann: Announcement = {
    id: generateId('ann'),
    title,
    content,
    createdAt: new Date().toISOString()
  };

  db.announcements.push(ann);
  writeDB(db);
  res.status(201).json(ann);
});

app.post('/api/admin/servers/update', (req, res) => {
  const { id, name, price, dailyReturn, twentyDayIncome, description, cores, ram, image } = req.body;
  if (!id || !name) {
    return res.status(400).json({ error: 'Server ID and name are required' });
  }

  const db = getDB();
  if (!db.machines) {
    db.machines = [];
  }

  const index = db.machines.findIndex(m => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Server machine model not found' });
  }

  db.machines[index] = {
    ...db.machines[index],
    name,
    price: Number(price),
    dailyReturn: Number(dailyReturn),
    twentyDayIncome: Number(twentyDayIncome),
    description,
    cores,
    ram,
    image
  };

  writeDB(db);
  res.json({ success: true, machine: db.machines[index] });
});

// Simulation of Daily Growth/Profit (A fantastic interactive tool for demonstrating investment returns)
app.post('/api/admin/simulate-profit', (req, res) => {
  const db = getDB();
  let userCount = 0;
  let totalPayout = 0;

  db.users.forEach(u => {
    if (u.role === 'user') {
      let userPayout = 0;
      let profitBreakdown: string[] = [];

      // 1. Calculate payout from purchased servers
      if (u.purchasedServers && u.purchasedServers.length > 0) {
        u.purchasedServers.forEach(ps => {
          ps.daysActive += 1;
          userPayout += ps.dailyReturn;
          profitBreakdown.push(`${ps.serverName} (Day ${ps.daysActive}: +K${ps.dailyReturn})`);
        });
      }

      // 2. Also, if they have plain deposits that aren't tied to server purchases, they get the base 1.5%
      const serversPriceSum = u.purchasedServers ? u.purchasedServers.reduce((sum, s) => sum + s.price, 0) : 0;
      const plainDeposited = Math.max(0, u.deposited - serversPriceSum);
      if (plainDeposited > 0) {
        const plainPayout = Math.round(plainDeposited * 0.015 * 100) / 100;
        if (plainPayout > 0) {
          userPayout += plainPayout;
          profitBreakdown.push(`Capital yield of 1.5% (+K${plainPayout})`);
        }
      }

      if (userPayout > 0) {
        userPayout = Math.round(userPayout * 100) / 100;
        u.balance += userPayout;
        u.profit += userPayout;
        userCount++;
        totalPayout += userPayout;

        // Log transaction history
        db.transactions.push({
          id: generateId('tx'),
          userPhone: u.phone,
          type: 'Profit',
          amount: userPayout,
          description: `Daily yield payout: ${profitBreakdown.join(', ')}`,
          status: 'Success',
          createdAt: new Date().toISOString()
        });
      }
    }
  });

  writeDB(db);
  res.json({ success: true, message: `Yield simulated successfully! Paid out K${totalPayout} across ${userCount} active investors.` });
});

// Retrieve Admin Stats
app.get('/api/admin/stats', (req, res) => {
  const db = getDB();
  const totalUsers = db.users.filter(u => u.role === 'user').length;
  const totalDeposited = db.users.filter(u => u.role === 'user').reduce((acc, u) => acc + u.deposited, 0);
  const totalWithdrawn = db.users.filter(u => u.role === 'user').reduce((acc, u) => acc + u.withdrawn, 0);
  const totalProfit = db.users.filter(u => u.role === 'user').reduce((acc, u) => acc + u.profit, 0);
  const totalEscrowBalance = db.users.filter(u => u.role === 'user').reduce((acc, u) => acc + u.balance, 0);

  res.json({
    totalUsers,
    totalDeposited,
    totalWithdrawn,
    totalProfit,
    totalEscrowBalance
  });
});

// ================= VITE ASSET ROUTING AND STATIC SERVING =================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Zambian Investment Platform backend listening on port ${PORT}`);
  });
}

startServer();
