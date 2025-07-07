import { 
  users, 
  transactions, 
  bankAccounts,
  type User, 
  type InsertUser,
  type Transaction,
  type InsertTransaction,
  type BankAccount,
  type InsertBankAccount
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTransactions(): Promise<Transaction[]>;
  getTransactionsByType(type: string): Promise<Transaction[]>;
  getTransactionsNeedingAttention(): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: number, updates: Partial<Transaction>): Promise<Transaction>;
  
  getBankAccounts(): Promise<BankAccount[]>;
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private transactions: Map<number, Transaction>;
  private bankAccounts: Map<number, BankAccount>;
  private currentUserId: number;
  private currentTransactionId: number;
  private currentBankAccountId: number;

  constructor() {
    this.users = new Map();
    this.transactions = new Map();
    this.bankAccounts = new Map();
    this.currentUserId = 1;
    this.currentTransactionId = 1;
    this.currentBankAccountId = 1;

    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample bank accounts
    const checkingAccount: BankAccount = {
      id: this.currentBankAccountId++,
      name: "Business Checking",
      type: "checking",
      balance: 45000,
      lastSyncDate: new Date(),
    };
    this.bankAccounts.set(checkingAccount.id, checkingAccount);

    // Create sample transactions that need attention
    const sampleTransactions: Transaction[] = [
      {
        id: this.currentTransactionId++,
        description: "Office supplies purchase",
        amount: 15000,
        category: "Office Expenses",
        payee: "Office Depot",
        date: new Date('2025-01-15'),
        type: "expense",
        status: "pending",
        accountId: "1",
        isParentAccount: false,
        needsAttention: false,
      },
      {
        id: this.currentTransactionId++,
        description: "Large equipment purchase",
        amount: 350000,
        category: "Equipment",
        payee: "Tech Solutions Inc",
        date: new Date('2025-02-10'),
        type: "expense",
        status: "pending",
        accountId: "1",
        isParentAccount: false,
        needsAttention: true,
      },
      {
        id: this.currentTransactionId++,
        description: "Unknown transaction",
        amount: 25000,
        category: null,
        payee: null,
        date: new Date('2025-03-05'),
        type: "expense",
        status: "pending",
        accountId: "1",
        isParentAccount: false,
        needsAttention: true,
      },
    ];

    sampleTransactions.forEach(transaction => {
      this.transactions.set(transaction.id, transaction);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values());
  }

  async getTransactionsByType(type: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(
      transaction => transaction.type === type
    );
  }

  async getTransactionsNeedingAttention(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(
      transaction => transaction.needsAttention || !transaction.category || !transaction.payee
    );
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentTransactionId++;
    const transaction: Transaction = { 
      ...insertTransaction, 
      id,
      status: insertTransaction.status || "pending",
      category: insertTransaction.category || null,
      payee: insertTransaction.payee || null,
      accountId: insertTransaction.accountId || null,
      isParentAccount: insertTransaction.isParentAccount || false,
      needsAttention: insertTransaction.needsAttention || false,
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(id: number, updates: Partial<Transaction>): Promise<Transaction> {
    const existing = this.transactions.get(id);
    if (!existing) {
      throw new Error(`Transaction with id ${id} not found`);
    }
    const updated = { ...existing, ...updates };
    this.transactions.set(id, updated);
    return updated;
  }

  async getBankAccounts(): Promise<BankAccount[]> {
    return Array.from(this.bankAccounts.values());
  }

  async createBankAccount(insertBankAccount: InsertBankAccount): Promise<BankAccount> {
    const id = this.currentBankAccountId++;
    const bankAccount: BankAccount = { 
      ...insertBankAccount, 
      id,
      lastSyncDate: insertBankAccount.lastSyncDate || null,
    };
    this.bankAccounts.set(id, bankAccount);
    return bankAccount;
  }
}

export const storage = new MemStorage();
