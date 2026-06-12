import { pgTable, uuid, text, jsonb, timestamp } from "drizzle-orm/pg-core";

export const prdDocuments = pgTable("prd_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  appName: text("app_name").notNull(),
  appIdea: text("app_idea"),
  problem: text("problem"),
  targetUser: text("target_user"),
  firstAction: text("first_action"),
  techStack: jsonb("tech_stack"),
  features: jsonb("features"),
  advantages: jsonb("advantages"),
  retention: jsonb("retention"),
  style: jsonb("style"),
  markdownOutput: text("markdown_output"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
