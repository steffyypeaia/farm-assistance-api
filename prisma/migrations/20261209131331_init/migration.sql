-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "description" VARCHAR(150),

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "authorization_policies" (
    "id" SERIAL NOT NULL,
    "role_id" INTEGER NOT NULL,
    "permission_name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(150),
    "is_granted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "authorization_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "role_id" INTEGER NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "barangays" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "municipality" VARCHAR(80) NOT NULL,

    CONSTRAINT "barangays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmers" (
    "id" SERIAL NOT NULL,
    "barangay_id" INTEGER NOT NULL,
    "registered_by" INTEGER NOT NULL,
    "farmer_no" VARCHAR(30) NOT NULL,
    "first_name" VARCHAR(60) NOT NULL,
    "last_name" VARCHAR(60) NOT NULL,
    "contact_no" VARCHAR(20),
    "farm_size_ha" DECIMAL(6,2),
    "main_crop" VARCHAR(60),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "consent_given" BOOLEAN NOT NULL DEFAULT false,
    "consent_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "farmers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assistance_programs" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "status" VARCHAR(15) NOT NULL DEFAULT 'active',

    CONSTRAINT "assistance_programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cancellation_policies" (
    "id" SERIAL NOT NULL,
    "program_id" INTEGER NOT NULL,
    "policy_text" TEXT NOT NULL,
    "effective_date" DATE NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "cancellation_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "suppliers" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "contact_person" VARCHAR(100),
    "contact_no" VARCHAR(20),
    "email" VARCHAR(100),
    "address" VARCHAR(150),
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supply_items" (
    "id" SERIAL NOT NULL,
    "supplier_id" INTEGER,
    "name" VARCHAR(100) NOT NULL,
    "category" VARCHAR(20) NOT NULL,
    "unit" VARCHAR(20) NOT NULL,
    "quantity_on_hand" INTEGER NOT NULL DEFAULT 0,
    "reorder_level" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "supply_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assistance_requests" (
    "id" SERIAL NOT NULL,
    "farmer_id" INTEGER NOT NULL,
    "program_id" INTEGER NOT NULL,
    "reviewed_by" INTEGER,
    "status" VARCHAR(15) NOT NULL DEFAULT 'pending',
    "remarks" VARCHAR(255),
    "reviewed_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assistance_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "request_items" (
    "id" SERIAL NOT NULL,
    "request_id" INTEGER NOT NULL,
    "supply_item_id" INTEGER NOT NULL,
    "quantity_requested" INTEGER NOT NULL,
    "quantity_approved" INTEGER,

    CONSTRAINT "request_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback" (
    "id" SERIAL NOT NULL,
    "request_id" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "comments" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "distributions" (
    "id" SERIAL NOT NULL,
    "request_id" INTEGER NOT NULL,
    "released_by" INTEGER NOT NULL,
    "received_by_name" VARCHAR(100) NOT NULL,
    "distributed_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "remarks" VARCHAR(255),

    CONSTRAINT "distributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "distribution_items" (
    "id" SERIAL NOT NULL,
    "distribution_id" INTEGER NOT NULL,
    "supply_item_id" INTEGER NOT NULL,
    "quantity_released" INTEGER NOT NULL,

    CONSTRAINT "distribution_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" SERIAL NOT NULL,
    "supply_item_id" INTEGER NOT NULL,
    "distribution_id" INTEGER,
    "recorded_by" INTEGER NOT NULL,
    "movement_type" VARCHAR(20) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "remarks" VARCHAR(200),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "action" VARCHAR(30) NOT NULL,
    "entity" VARCHAR(40) NOT NULL,
    "entity_id" INTEGER,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE INDEX "authorization_policies_role_id_idx" ON "authorization_policies"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_id_idx" ON "users"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "farmers_farmer_no_key" ON "farmers"("farmer_no");

-- CreateIndex
CREATE INDEX "farmers_barangay_id_idx" ON "farmers"("barangay_id");

-- CreateIndex
CREATE INDEX "farmers_registered_by_idx" ON "farmers"("registered_by");

-- CreateIndex
CREATE INDEX "farmers_last_name_first_name_idx" ON "farmers"("last_name", "first_name");

-- CreateIndex
CREATE INDEX "cancellation_policies_program_id_idx" ON "cancellation_policies"("program_id");

-- CreateIndex
CREATE UNIQUE INDEX "supply_items_name_key" ON "supply_items"("name");

-- CreateIndex
CREATE INDEX "supply_items_supplier_id_idx" ON "supply_items"("supplier_id");

-- CreateIndex
CREATE INDEX "assistance_requests_farmer_id_idx" ON "assistance_requests"("farmer_id");

-- CreateIndex
CREATE INDEX "assistance_requests_program_id_idx" ON "assistance_requests"("program_id");

-- CreateIndex
CREATE INDEX "assistance_requests_reviewed_by_idx" ON "assistance_requests"("reviewed_by");

-- CreateIndex
CREATE INDEX "assistance_requests_status_idx" ON "assistance_requests"("status");

-- CreateIndex
CREATE INDEX "request_items_supply_item_id_idx" ON "request_items"("supply_item_id");

-- CreateIndex
CREATE UNIQUE INDEX "request_items_request_id_supply_item_id_key" ON "request_items"("request_id", "supply_item_id");

-- CreateIndex
CREATE INDEX "feedback_request_id_idx" ON "feedback"("request_id");

-- CreateIndex
CREATE INDEX "distributions_request_id_idx" ON "distributions"("request_id");

-- CreateIndex
CREATE INDEX "distributions_released_by_idx" ON "distributions"("released_by");

-- CreateIndex
CREATE INDEX "distribution_items_supply_item_id_idx" ON "distribution_items"("supply_item_id");

-- CreateIndex
CREATE UNIQUE INDEX "distribution_items_distribution_id_supply_item_id_key" ON "distribution_items"("distribution_id", "supply_item_id");

-- CreateIndex
CREATE INDEX "stock_movements_supply_item_id_created_at_idx" ON "stock_movements"("supply_item_id", "created_at");

-- CreateIndex
CREATE INDEX "stock_movements_distribution_id_idx" ON "stock_movements"("distribution_id");

-- CreateIndex
CREATE INDEX "stock_movements_recorded_by_idx" ON "stock_movements"("recorded_by");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs"("user_id");

-- AddForeignKey
ALTER TABLE "authorization_policies" ADD CONSTRAINT "authorization_policies_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_barangay_id_fkey" FOREIGN KEY ("barangay_id") REFERENCES "barangays"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_registered_by_fkey" FOREIGN KEY ("registered_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cancellation_policies" ADD CONSTRAINT "cancellation_policies_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "assistance_programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supply_items" ADD CONSTRAINT "supply_items_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "assistance_programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_items" ADD CONSTRAINT "request_items_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "assistance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_items" ADD CONSTRAINT "request_items_supply_item_id_fkey" FOREIGN KEY ("supply_item_id") REFERENCES "supply_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "assistance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distributions" ADD CONSTRAINT "distributions_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "assistance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distributions" ADD CONSTRAINT "distributions_released_by_fkey" FOREIGN KEY ("released_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribution_items" ADD CONSTRAINT "distribution_items_distribution_id_fkey" FOREIGN KEY ("distribution_id") REFERENCES "distributions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "distribution_items" ADD CONSTRAINT "distribution_items_supply_item_id_fkey" FOREIGN KEY ("supply_item_id") REFERENCES "supply_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_supply_item_id_fkey" FOREIGN KEY ("supply_item_id") REFERENCES "supply_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_distribution_id_fkey" FOREIGN KEY ("distribution_id") REFERENCES "distributions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CheckConstraints
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_farm_size_ck" CHECK ("farm_size_ha" >= 0);
ALTER TABLE "assistance_programs" ADD CONSTRAINT "programs_status_ck" CHECK ("status" IN ('active','closed'));
ALTER TABLE "supply_items" ADD CONSTRAINT "items_category_ck" CHECK ("category" IN ('seed','fertilizer','equipment','other'));
ALTER TABLE "supply_items" ADD CONSTRAINT "items_stock_ck" CHECK ("quantity_on_hand" >= 0);
ALTER TABLE "stock_movements" ADD CONSTRAINT "movements_type_ck" CHECK ("movement_type" IN ('in','out','adjust'));
ALTER TABLE "stock_movements" ADD CONSTRAINT "movements_qty_ck" CHECK ("movement_type" = 'adjust' OR "quantity" > 0);
ALTER TABLE "assistance_requests" ADD CONSTRAINT "requests_status_ck" CHECK ("status" IN ('pending','approved','rejected','fulfilled','cancelled'));
ALTER TABLE "request_items" ADD CONSTRAINT "request_items_requested_ck" CHECK ("quantity_requested" > 0);
ALTER TABLE "request_items" ADD CONSTRAINT "request_items_approved_ck" CHECK ("quantity_approved" IS NULL OR "quantity_approved" >= 0);
ALTER TABLE "distribution_items" ADD CONSTRAINT "dist_items_qty_ck" CHECK ("quantity_released" > 0);