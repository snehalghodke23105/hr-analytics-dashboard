import { pgTable, text, serial, integer, numeric, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const employeesTable = pgTable("employees", {
  id: serial("id").primaryKey(),
  employeeId: text("employee_id").notNull().unique(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  department: text("department").notNull(),
  jobRole: text("job_role").notNull(),
  salary: numeric("salary", { precision: 10, scale: 2 }).notNull(),
  education: text("education").notNull(),
  yearsAtCompany: integer("years_at_company").notNull(),
  satisfactionScore: real("satisfaction_score").notNull(),
  performanceRating: integer("performance_rating").notNull(),
  attrition: text("attrition").notNull().default("No"),
  promoted: text("promoted").notNull().default("No"),
  workLifeBalance: integer("work_life_balance").notNull(),
  overtime: text("overtime").notNull().default("No"),
  attendanceRate: real("attendance_rate").notNull(),
  hireDate: text("hire_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEmployeeSchema = createInsertSchema(employeesTable).omit({ id: true, createdAt: true });
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employeesTable.$inferSelect;
