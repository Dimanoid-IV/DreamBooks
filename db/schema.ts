import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    customerName: text("customer_name").notNull(),
    phone: text("phone"),
    language: text("language", { enum: ["ru", "et"] }).notNull(),
    theme: text("theme").notNull(),
    childName: text("child_name").notNull(),
    childAge: integer("child_age").notNull(),
    interests: text("interests"),
    format: text("format", { enum: ["pdf", "print"] }).notNull(),
    amountCents: integer("amount_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull().default(0),
    lockerId: text("locker_id"),
    lockerName: text("locker_name"),
    lockerAddress: text("locker_address"),
    status: text("status").notNull().default("payment_pending"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("idx_orders_email").on(table.email),
    index("idx_orders_status_created").on(table.status, table.createdAt),
  ],
);

export const generationJobs = sqliteTable(
  "generation_jobs",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id").notNull().references(() => orders.id),
    stage: text("stage").notNull().default("waiting_for_payment"),
    completedPages: integer("completed_pages").notNull().default(2),
    totalPages: integer("total_pages").notNull().default(24),
    coverKey: text("cover_key"),
    samplePageKey: text("sample_page_key"),
    pdfKey: text("pdf_key"),
    lastError: text("last_error"),
    attempts: integer("attempts").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("idx_generation_jobs_order").on(table.orderId),
    index("idx_generation_jobs_stage").on(table.stage),
  ],
);

export const parcelLockers = sqliteTable(
  "parcel_lockers",
  {
    id: text("id").primaryKey(),
    provider: text("provider").notNull().default("unisend"),
    country: text("country").notNull().default("EE"),
    city: text("city").notNull(),
    name: text("name").notNull(),
    address: text("address").notNull(),
    postalCode: text("postal_code"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    syncedAt: integer("synced_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("idx_parcel_lockers_city_active").on(table.city, table.active)],
);
