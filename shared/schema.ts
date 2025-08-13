import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  amount: integer("amount").notNull(), // stored in cents
  category: text("category"),
  payee: text("payee"),
  date: timestamp("date").notNull(),
  type: text("type").notNull(), // 'income' | 'expense'
  status: text("status").notNull().default('pending'), // 'pending' | 'reviewed' | 'approved'
  accountId: text("account_id"),
  isParentAccount: boolean("is_parent_account").default(false),
  needsAttention: boolean("needs_attention").default(false),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  balance: integer("balance").notNull(),
  lastSyncDate: timestamp("last_sync_date"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
});

export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type BankAccount = typeof bankAccounts.$inferSelect;
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;

// Shared vendor data to prevent inconsistencies between dashboard and vendor view
export const allVendors = [
  {
    name: 'Michael Rodriguez',
    entityType: 'Individual',
    email: 'michael.rodriguez@email.com',
    totalSpend: '$25,000.00',
    eligibleSpend: '$20,000.00',
    address: '123 Oak Street',
    cityState: 'New York, NY 10001',
    tin: '***-**-1234',
    tinType: 'SSN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Sarah Williams',
    entityType: 'Individual',
    email: 'sarah.williams@email.com',
    totalSpend: '$22,800.00',
    eligibleSpend: '$18,500.00',
    address: '321 Maple Avenue',
    cityState: 'Austin, TX 78701',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'James Thompson',
    entityType: 'Unknown',
    email: '',
    totalSpend: '$21,000.00',
    eligibleSpend: '$18,000.00',
    address: '456 Pine Street',
    cityState: 'Boston, MA 02101',
    tin: '***-**-5678',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Emily Davis',
    entityType: 'Individual',
    email: 'emily.davis@email.com',
    totalSpend: '$19,500.00',
    eligibleSpend: '$16,500.00',
    address: '',
    cityState: '',
    tin: '***-**-9012',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Christopher Lee',
    entityType: 'Individual',
    email: 'christopher.lee@email.com',
    totalSpend: '$18,000.00',
    eligibleSpend: '$15,000.00',
    address: '456 Elm Boulevard',
    cityState: 'Boston, MA 02101',
    tin: '***-**-3456',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Amanda Johnson',
    entityType: 'Individual',
    email: 'amanda.johnson@email.com',
    totalSpend: '$17,500.00',
    eligibleSpend: '$14,500.00',
    address: '789 Cedar Avenue',
    cityState: 'Chicago, IL 60601',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Digital Solutions LLC',
    entityType: 'LLC',
    email: 'info@digitalsolutionsllc.com',
    totalSpend: '$17,000.00',
    eligibleSpend: '$17,000.00',
    address: '321 Innovation Way',
    cityState: 'Austin, TX 78701',
    tin: '***-***7890',
    tinType: 'EIN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Robert Martinez',
    entityType: 'Individual',
    email: 'robert.martinez@email.com',
    totalSpend: '$16,500.00',
    eligibleSpend: '$15,500.00',
    address: '789 Washington Street',
    cityState: 'Chicago, IL 60601',
    tin: '***-**-1234',
    tinType: 'SSN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Premier Accounting Services Inc',
    entityType: 'Corporation',
    email: 'contact@premieraccounting.com',
    totalSpend: '$16,000.00',
    eligibleSpend: '$16,000.00',
    address: '987 Financial Boulevard',
    cityState: 'Boston, MA 02101',
    tin: '***-***5678',
    tinType: 'EIN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Tech Consulting Group Inc',
    entityType: 'Unknown',
    email: 'contact@techconsultinggroup.com',
    totalSpend: '$15,200.00',
    eligibleSpend: '$12,800.00',
    address: '',
    cityState: '',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'ABC Marketing Solutions',
    entityType: 'Corporation',
    email: 'info@abcmarketing.com',
    totalSpend: '$12,500.00',
    eligibleSpend: '$12,500.00',
    address: '123 Business Avenue',
    cityState: 'New York, NY 10001',
    tin: '***-***3456',
    tinType: 'EIN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Phoenix IT Solutions Inc',
    entityType: 'Corporation',
    email: 'contact@phoenixit.com',
    totalSpend: '$11,200.00',
    eligibleSpend: '$9,800.00',
    address: '852 Desert View Drive',
    cityState: 'Phoenix, AZ 85001',
    tin: '***-***5678',
    tinType: 'EIN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Jennifer Chen',
    entityType: 'Individual',
    email: 'jennifer.chen@email.com',
    totalSpend: '$7,300.00',
    eligibleSpend: '$7,300.00',
    address: '147 Pine Street',
    cityState: 'Seattle, WA 98101',
    tin: '***-**-4567',
    tinType: 'SSN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Sarah Mitchell',
    entityType: 'Individual',
    email: 'sarah.mitchell@email.com',
    totalSpend: '$5,850.00',
    eligibleSpend: '$5,850.00',
    address: '',
    cityState: '',
    tin: '***-**-5432',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Mike Rodriguez',
    entityType: 'Individual',
    email: '',
    totalSpend: '$4,200.00',
    eligibleSpend: '$4,200.00',
    address: '654 Oak Street',
    cityState: 'Miami, FL 33101',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Johnson Web Design',
    entityType: 'Unknown',
    email: '',
    totalSpend: '$8,750.00',
    eligibleSpend: '$450.00',
    address: '456 Design Street',
    cityState: 'Los Angeles, CA 90210',
    tin: '***-**-6789',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Creative Design Studio LLC',
    entityType: 'LLC',
    email: 'hello@creativedesignstudio.com',
    totalSpend: '$9,200.00',
    eligibleSpend: '$8,800.00',
    address: '789 Creative Lane',
    cityState: 'Portland, OR 97201',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Robert Thompson',
    entityType: 'Individual',
    email: 'robert.thompson@email.com',
    totalSpend: '$7,800.00',
    eligibleSpend: '$7,800.00',
    address: '',
    cityState: '',
    tin: '***-**-9876',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Global Logistics Inc',
    entityType: 'Corporation',
    email: 'logistics@globallogistics.com',
    totalSpend: '$12,300.00',
    eligibleSpend: '$10,500.00',
    address: '456 Logistics Way',
    cityState: 'Chicago, IL 60601',
    tin: '***-***2345',
    tinType: 'EIN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Maria Garcia',
    entityType: 'Individual',
    email: 'maria.garcia@email.com',
    totalSpend: '$6,500.00',
    eligibleSpend: '$6,500.00',
    address: '321 Elm Street',
    cityState: 'San Antonio, TX 78201',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Advanced Software Solutions Inc',
    entityType: 'Unknown',
    email: '',
    totalSpend: '$14,700.00',
    eligibleSpend: '$12,200.00',
    address: '654 Tech Boulevard',
    cityState: 'Denver, CO 80201',
    tin: '***-***4567',
    tinType: 'EIN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'David Wilson',
    entityType: 'Individual',
    email: 'david.wilson@email.com',
    totalSpend: '$8,900.00',
    eligibleSpend: '$8,900.00',
    address: '147 Maple Avenue',
    cityState: 'Nashville, TN 37201',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Elite Consulting Group LLC',
    entityType: 'LLC',
    email: 'info@eliteconsulting.com',
    totalSpend: '$11,800.00',
    eligibleSpend: '$9,600.00',
    address: '',
    cityState: '',
    tin: '***-***7890',
    tinType: 'EIN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Lisa Anderson',
    entityType: 'Individual',
    email: '',
    totalSpend: '$7,200.00',
    eligibleSpend: '$7,200.00',
    address: '852 Pine Street',
    cityState: 'Minneapolis, MN 55401',
    tin: '***-**-3456',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Innovation Technologies Inc',
    entityType: 'Unknown',
    email: 'contact@innovationtech.com',
    totalSpend: '$16,500.00',
    eligibleSpend: '$13,800.00',
    address: '987 Innovation Drive',
    cityState: 'Atlanta, GA 30301',
    tin: '',
    tinType: '',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Complete Solutions Inc',
    entityType: 'Corporation',
    email: 'info@completesolutions.com',
    totalSpend: '$15,200.00',
    eligibleSpend: '$12,800.00',
    address: '555 Complete Street',
    cityState: 'Boston, MA 02101',
    tin: '***-***5678',
    tinType: 'EIN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Ready to File LLC',
    entityType: 'LLC',
    email: 'contact@readytofile.com',
    totalSpend: '$13,500.00',
    eligibleSpend: '$11,200.00',
    address: '789 Ready Avenue',
    cityState: 'Austin, TX 73301',
    tin: '***-***9012',
    tinType: 'EIN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'All Info Present Corp',
    entityType: 'Corporation',
    email: 'info@allinfopresent.com',
    totalSpend: '$14,800.00',
    eligibleSpend: '$12,500.00',
    address: '321 Info Boulevard',
    cityState: 'Seattle, WA 98101',
    tin: '***-***3456',
    tinType: 'EIN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  },
  {
    name: 'Thomas Brown',
    entityType: 'Individual',
    email: 'thomas.brown@email.com',
    totalSpend: '$9,500.00',
    eligibleSpend: '$9,500.00',
    address: '456 Complete Lane',
    cityState: 'Miami, FL 33101',
    tin: '***-**-7890',
    tinType: 'SSN',
    w9Status: 'No W-9',
    w9Icon: 'AlertCircle',
    w9Color: 'text-red-500'
  },
  {
    name: 'Jessica Taylor',
    entityType: 'Individual',
    email: 'jessica.taylor@email.com',
    totalSpend: '$8,200.00',
    eligibleSpend: '$8,200.00',
    address: '654 W9 Street',
    cityState: 'Denver, CO 80201',
    tin: '***-**-1234',
    tinType: 'SSN',
    w9Status: 'View W-9',
    w9Icon: 'CheckCircle',
    w9Color: 'text-green-500'
  }
];

// Helper function to get vendor data by name
export const getVendorByName = (vendorName: string) => {
  return allVendors.find(v => v.name === vendorName) || null;
};

// Helper function to get all vendors (for dashboard)
export const getAllVendors = () => {
  return allVendors;
};
