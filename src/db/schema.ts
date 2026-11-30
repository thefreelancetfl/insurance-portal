import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  password_hash: text("password_hash").notNull(),
  role: text("role", { enum: ["SUPER_ADMIN", "AGENT"] }).notNull().default("AGENT"),
  status: text("status", { enum: ["PENDING", "APPROVED", "REJECTED"] }).notNull().default("PENDING"),
  created_at: text("created_at").notNull(),
});

export const insurance_plans = sqliteTable("insurance_plans", {
  id: text("id").primaryKey(),
  source: text("source", { enum: ["EXCEL", "MANUAL"] }).notNull().default("MANUAL"),
  company_name: text("company_name").notNull(),
  claim_settlement_ratio: real("claim_settlement_ratio").notNull().default(98.5),
  plan_name: text("plan_name").notNull(),
  category: text("category", { 
    enum: ["CAR", "BIKE", "TERM", "HEALTH", "SAVINGS", "MUTUAL_FUND"] 
  }).notNull(),
  base_premium: real("base_premium").notNull(),
  tenure_years: integer("tenure_years").notNull(),
  expected_return_amount: real("expected_return_amount").notNull().default(0),
  interest_rate_percent: real("interest_rate_percent").notNull().default(0),
  base_commission_percent: real("base_commission_percent").notNull().default(0),
  bonus_incentive_percent: real("bonus_incentive_percent").notNull().default(0),
  agent_fixed_bonus: real("agent_fixed_bonus").notNull().default(0),
  benefits_en: text("benefits_en").notNull(),
  benefits_hi: text("benefits_hi").notNull(),
  is_active: integer("is_active", { mode: "boolean" }).notNull().default(true),
  updated_at: text("updated_at").notNull(),
});

export const api_connectors = sqliteTable("api_connectors", {
  id: text("id").primaryKey(),
  company_name: text("company_name").notNull(),
  claim_settlement_ratio: real("claim_settlement_ratio").notNull().default(98.0),
  category: text("category").notNull(),
  api_endpoint: text("api_endpoint").notNull(),
  api_key: text("api_key").default(""),
  api_secret: text("api_secret").default(""),
  premium_json_path: text("premium_json_path").default("data.premium"),
  return_json_path: text("return_json_path").default("data.maturity_benefit"),
  plan_name_json_path: text("plan_name_json_path").default("data.plan_name"),
  base_commission_percent: real("base_commission_percent").notNull().default(0),
  bonus_incentive_percent: real("bonus_incentive_percent").notNull().default(0),
  is_active: integer("is_active", { mode: "boolean" }).notNull().default(true),
  last_synced_at: text("last_synced_at").notNull(),
});

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  agent_id: text("agent_id"),
  customer_name: text("customer_name").notNull(),
  customer_phone: text("customer_phone").notNull(),
  category: text("category").notNull(),
  selected_plan_name: text("selected_plan_name").notNull(),
  premium_amount: real("premium_amount").notNull(),
  estimated_commission: real("estimated_commission").notNull().default(0),
  policy_start_date: text("policy_start_date"),
  renewal_due_date: text("renewal_due_date"),
  status: text("status", { enum: ["NEW", "CONTACTED", "CLOSED"] }).notNull().default("NEW"),
  created_at: text("created_at").notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type InsurancePlan = typeof insurance_plans.$inferSelect;
export type InsertInsurancePlan = typeof insurance_plans.$inferInsert;
export type ApiConnector = typeof api_connectors.$inferSelect;
export type InsertApiConnector = typeof api_connectors.$inferInsert;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;
