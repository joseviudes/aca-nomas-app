-- CreateEnum
CREATE TYPE "business_approval_status" AS ENUM ('pending', 'approved', 'rejected');

-- AlterTable: los negocios existentes quedan aprobados para no ocultar fichas ya publicadas.
ALTER TABLE "businesses"
ADD COLUMN "approval_status" "business_approval_status" NOT NULL DEFAULT 'approved',
ADD COLUMN "rejection_reason" VARCHAR(200);

-- Los negocios nuevos que se creen a partir de ahora nacen pendientes de moderación.
ALTER TABLE "businesses"
ALTER COLUMN "approval_status" SET DEFAULT 'pending';

-- CreateIndex
CREATE INDEX "businesses_approval_status_idx" ON "businesses"("approval_status");
