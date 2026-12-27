-- CreateEnum
CREATE TYPE "public"."ServiceType" AS ENUM ('INSTALLATION', 'PREVENTIVE_MAINTENANCE');

-- CreateEnum
CREATE TYPE "public"."RabItemCategory" AS ENUM ('JASA', 'MATERIAL');

-- AlterTable: quotations (RAB/BOQ & PPN 11%)
ALTER TABLE "public"."quotations"
ADD COLUMN "serviceType" "public"."ServiceType" NOT NULL DEFAULT 'INSTALLATION',
ADD COLUMN "subtotal" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN "taxRate" DECIMAL(5,2) NOT NULL DEFAULT 11,
ADD COLUMN "taxAmount" DECIMAL(15,2) NOT NULL DEFAULT 0;

-- Backfill existing quotations safely without altering totalAmount
UPDATE "public"."quotations"
SET "subtotal" = "totalAmount",
    "taxRate" = 0,
    "taxAmount" = 0
WHERE "subtotal" = 0;

-- CreateTable: quotation_items
CREATE TABLE "public"."quotation_items" (
    "id" TEXT NOT NULL,
    "quotationId" TEXT NOT NULL,
    "category" "public"."RabItemCategory" NOT NULL DEFAULT 'JASA',
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(12,2) NOT NULL,
    "unit" TEXT NOT NULL,
    "unitPrice" DECIMAL(15,2) NOT NULL,
    "lineTotal" DECIMAL(15,2) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "quotation_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "quotation_items_quotationId_sortOrder_idx" ON "public"."quotation_items"("quotationId", "sortOrder");

ALTER TABLE "public"."quotation_items"
ADD CONSTRAINT "quotation_items_quotationId_fkey"
FOREIGN KEY ("quotationId") REFERENCES "public"."quotations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable: projects (ServiceType & Unit Summary)
ALTER TABLE "public"."projects"
ADD COLUMN "serviceType" "public"."ServiceType" NOT NULL DEFAULT 'INSTALLATION',
ADD COLUMN "unitSummary" TEXT;

-- CreateTable: project_checklist_items
CREATE TABLE "public"."project_checklist_items" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "unitTag" TEXT,
    "label" TEXT NOT NULL,
    "isChecked" BOOLEAN NOT NULL DEFAULT false,
    "checkedAt" TIMESTAMP(3),
    "checkedById" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "project_checklist_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "project_checklist_items_projectId_sortOrder_idx" ON "public"."project_checklist_items"("projectId", "sortOrder");

ALTER TABLE "public"."project_checklist_items"
ADD CONSTRAINT "project_checklist_items_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "public"."projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."project_checklist_items"
ADD CONSTRAINT "project_checklist_items_checkedById_fkey"
FOREIGN KEY ("checkedById") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: project_logs (Before Photo)
ALTER TABLE "public"."project_logs"
ADD COLUMN "beforePhotoUrl" TEXT;

-- AlterTable: invoices (Termin & Pajak)
ALTER TABLE "public"."invoices"
ADD COLUMN "termLabel" TEXT,
ADD COLUMN "subtotal" DECIMAL(15,2) NOT NULL DEFAULT 0,
ADD COLUMN "taxRate" DECIMAL(5,2) NOT NULL DEFAULT 0,
ADD COLUMN "taxAmount" DECIMAL(15,2) NOT NULL DEFAULT 0;

UPDATE "public"."invoices"
SET "subtotal" = "amount"
WHERE "subtotal" = 0;

-- Defense in depth for Supabase PostgREST (matches 20261222000000_enable_rls)
ALTER TABLE "public"."quotation_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."project_checklist_items" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "public"."quotation_items" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."project_checklist_items" FROM anon, authenticated;
