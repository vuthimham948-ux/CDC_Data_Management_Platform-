-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'INVESTOR', 'MINISTRY_OFFICER', 'DONOR', 'ANALYST');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'PENDING_VALIDATION', 'PENDING_MINISTRY_REVIEW', 'PENDING_CDC_REVIEW', 'PENDING_COUNCIL_APPROVAL', 'APPROVED', 'REJECTED', 'WITHDRAWN', 'ON_HOLD', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ApprovalAction" AS ENUM ('SUBMIT', 'VALIDATE', 'REVIEW', 'APPROVE', 'REJECT', 'RETURN_FOR_REVISION', 'WITHDRAW');

-- CreateEnum
CREATE TYPE "ODAStatus" AS ENUM ('PROPOSED', 'NEGOTIATING', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('PROJECT_PROPOSAL', 'FEASIBILITY_STUDY', 'ENVIRONMENTAL_IMPACT', 'LEGAL_AGREEMENT', 'FINANCIAL_REPORT', 'PROGRESS_REPORT', 'MINISTRY_APPROVAL', 'COUNCIL_DECISION', 'OTHER');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('SUBMISSION', 'APPROVAL', 'REJECTION', 'RETURN_FOR_REVISION', 'COMMENT', 'DEADLINE_REMINDER', 'SYSTEM');

-- CreateEnum
CREATE TYPE "Sector" AS ENUM ('AGRICULTURE', 'INDUSTRY', 'TOURISM', 'INFRASTRUCTURE', 'ENERGY', 'EDUCATION', 'HEALTH', 'TECHNOLOGY', 'BANKING_FINANCE', 'CONSTRUCTION', 'TRANSPORT', 'TELECOMMUNICATION', 'MINING', 'OTHER');

-- CreateEnum
CREATE TYPE "InvestmentType" AS ENUM ('FOREIGN_DIRECT', 'LOCAL_INVESTMENT', 'PUBLIC_PRIVATE_PARTNERSHIP', 'JOINT_VENTURE');

-- CreateEnum
CREATE TYPE "Province" AS ENUM ('PHNOM_PENH', 'KANDAL', 'PREAH_VIHEAR', 'SIEM_REAP', 'BATTAMBANG', 'PURSAT', 'KAMPONG_CHAM', 'KAMPONG_CHHNANG', 'KAMPONG_SPEU', 'KAMPONG_THOM', 'KAMPOT', 'KEP', 'KRATIE', 'MONDULKIRI', 'OTDAR_MEANCHEY', 'PAILIN', 'PREAH_SIHANOUK', 'PREY_VENG', 'RATANAKIRI', 'STUNG_TRENG', 'SVAY_RIENG', 'TAKEO', 'TBONG_KHMUM', 'KOH_KONG', 'BANTEAY_MEANCHEY');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'INVESTOR',
    "organization" TEXT,
    "position" TEXT,
    "phone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "refreshToken" TEXT,
    "mfaSecret" TEXT,
    "mfaBackupCodes" JSONB,
    "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investment_projects" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "titleKh" TEXT,
    "titleEn" TEXT NOT NULL,
    "description" TEXT,
    "sector" "Sector" NOT NULL DEFAULT 'OTHER',
    "subSector" TEXT,
    "investmentType" "InvestmentType" NOT NULL DEFAULT 'FOREIGN_DIRECT',
    "totalInvestment" DECIMAL(18,2) NOT NULL,
    "capitalSource" TEXT,
    "province" "Province" NOT NULL,
    "district" TEXT,
    "commune" TEXT,
    "address" TEXT,
    "status" "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
    "submittedAt" TIMESTAMP(3),
    "decisionAt" TIMESTAMP(3),
    "investorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "investment_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "oda_projects" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "titleKh" TEXT,
    "titleEn" TEXT NOT NULL,
    "description" TEXT,
    "donorName" TEXT NOT NULL,
    "donorContact" TEXT,
    "fundingAmount" DECIMAL(18,2) NOT NULL,
    "fundingCurrency" TEXT NOT NULL DEFAULT 'USD',
    "disbursedAmount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" "ODAStatus" NOT NULL DEFAULT 'PROPOSED',
    "province" "Province" NOT NULL,
    "sector" "Sector" NOT NULL DEFAULT 'OTHER',
    "implementingAgency" TEXT NOT NULL,
    "donorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "oda_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approvals" (
    "id" TEXT NOT NULL,
    "stage" INTEGER NOT NULL DEFAULT 1,
    "totalStages" INTEGER NOT NULL DEFAULT 1,
    "action" "ApprovalAction" NOT NULL,
    "comments" TEXT,
    "isApproved" BOOLEAN,
    "approverId" TEXT NOT NULL,
    "investmentProjectId" TEXT,
    "odaProjectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "storedName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "category" "DocumentCategory" NOT NULL DEFAULT 'OTHER',
    "description" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isEncrypted" BOOLEAN NOT NULL DEFAULT true,
    "accessLevel" TEXT NOT NULL DEFAULT 'CONFIDENTIAL',
    "checksum" TEXT,
    "uploaderId" TEXT NOT NULL,
    "investmentProjectId" TEXT,
    "odaProjectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "previousValues" JSONB,
    "newValues" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "recipientId" TEXT NOT NULL,
    "senderId" TEXT,
    "entityType" TEXT,
    "entityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "investment_projects_projectId_key" ON "investment_projects"("projectId");

-- CreateIndex
CREATE INDEX "investment_projects_status_idx" ON "investment_projects"("status");

-- CreateIndex
CREATE INDEX "investment_projects_sector_idx" ON "investment_projects"("sector");

-- CreateIndex
CREATE INDEX "investment_projects_province_idx" ON "investment_projects"("province");

-- CreateIndex
CREATE INDEX "investment_projects_investorId_idx" ON "investment_projects"("investorId");

-- CreateIndex
CREATE UNIQUE INDEX "oda_projects_projectId_key" ON "oda_projects"("projectId");

-- CreateIndex
CREATE INDEX "oda_projects_status_idx" ON "oda_projects"("status");

-- CreateIndex
CREATE INDEX "oda_projects_province_idx" ON "oda_projects"("province");

-- CreateIndex
CREATE INDEX "oda_projects_donorId_idx" ON "oda_projects"("donorId");

-- CreateIndex
CREATE INDEX "approvals_investmentProjectId_idx" ON "approvals"("investmentProjectId");

-- CreateIndex
CREATE INDEX "approvals_odaProjectId_idx" ON "approvals"("odaProjectId");

-- CreateIndex
CREATE INDEX "approvals_approverId_idx" ON "approvals"("approverId");

-- CreateIndex
CREATE INDEX "documents_investmentProjectId_idx" ON "documents"("investmentProjectId");

-- CreateIndex
CREATE INDEX "documents_odaProjectId_idx" ON "documents"("odaProjectId");

-- CreateIndex
CREATE INDEX "documents_uploaderId_idx" ON "documents"("uploaderId");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_entity_idx" ON "audit_logs"("entity");

-- CreateIndex
CREATE INDEX "audit_logs_entityId_idx" ON "audit_logs"("entityId");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- CreateIndex
CREATE INDEX "notifications_recipientId_isRead_idx" ON "notifications"("recipientId", "isRead");

-- CreateIndex
CREATE INDEX "notifications_createdAt_idx" ON "notifications"("createdAt");

-- AddForeignKey
ALTER TABLE "investment_projects" ADD CONSTRAINT "investment_projects_investorId_fkey" FOREIGN KEY ("investorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "oda_projects" ADD CONSTRAINT "oda_projects_donorId_fkey" FOREIGN KEY ("donorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_investmentProjectId_fkey" FOREIGN KEY ("investmentProjectId") REFERENCES "investment_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approvals" ADD CONSTRAINT "approvals_odaProjectId_fkey" FOREIGN KEY ("odaProjectId") REFERENCES "oda_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploaderId_fkey" FOREIGN KEY ("uploaderId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_investmentProjectId_fkey" FOREIGN KEY ("investmentProjectId") REFERENCES "investment_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_odaProjectId_fkey" FOREIGN KEY ("odaProjectId") REFERENCES "oda_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

