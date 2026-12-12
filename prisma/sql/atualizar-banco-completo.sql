-- TrilhaJus: atualização COMPLETA e IDEMPOTENTE do banco (pode rodar mais de uma vez; não apaga dados).
-- Equivale a "npx prisma db push" para os itens adicionados depois do primeiro init. Rode no SQL Editor do Supabase;
-- depois rode prisma/sql/rls.sql e, no seu computador, "npx prisma generate".

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;
CREATE TABLE IF NOT EXISTS "CivilAccount" ("id" UUID NOT NULL, "name" TEXT NOT NULL, "email" TEXT NOT NULL, "phone" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CivilAccount_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX IF NOT EXISTS "CivilAccount_email_key" ON "CivilAccount"("email");
CREATE TABLE IF NOT EXISTS "TrackedProcess" ("id" UUID NOT NULL, "ownerId" UUID NOT NULL, "officeId" UUID, "cnj" TEXT NOT NULL, "tribunal" TEXT NOT NULL, "snapshot" JSONB NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "TrackedProcess_pkey" PRIMARY KEY ("id"));
ALTER TABLE "TrackedProcess" ADD COLUMN IF NOT EXISTS "clientId" UUID;
ALTER TABLE "TrackedProcess" ADD COLUMN IF NOT EXISTS "labels" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "TrackedProcess" ADD COLUMN IF NOT EXISTS "notes" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "TrackedProcess_ownerId_cnj_key" ON "TrackedProcess"("ownerId","cnj");
CREATE INDEX IF NOT EXISTS "TrackedProcess_ownerId_idx" ON "TrackedProcess"("ownerId");
DO $$ BEGIN ALTER TABLE "TrackedProcess" ADD CONSTRAINT "TrackedProcess_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "ProcessLookupCache" ("cnj" TEXT NOT NULL, "tribunal" TEXT NOT NULL, "payload" JSONB NOT NULL, "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ProcessLookupCache_pkey" PRIMARY KEY ("cnj"));
CREATE TABLE IF NOT EXISTS "PlatformAdmin" ("id" UUID NOT NULL, "email" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "PlatformAdmin_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX IF NOT EXISTS "PlatformAdmin_email_key" ON "PlatformAdmin"("email");
CREATE TABLE IF NOT EXISTS "Contract" ("id" UUID NOT NULL, "officeId" UUID NOT NULL, "clientId" UUID, "title" TEXT NOT NULL, "kind" TEXT NOT NULL DEFAULT 'HONORARIOS', "status" TEXT NOT NULL DEFAULT 'RASCUNHO', "startsAt" TIMESTAMP(3), "endsAt" TIMESTAMP(3), "amount" DECIMAL(14,2), "storagePath" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Contract_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "Contract_officeId_status_idx" ON "Contract"("officeId","status");
DO $$ BEGIN ALTER TABLE "Contract" ADD CONSTRAINT "Contract_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "Contract" ADD CONSTRAINT "Contract_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "Holiday" ("id" UUID NOT NULL, "officeId" UUID NOT NULL, "date" DATE NOT NULL, "name" TEXT NOT NULL, CONSTRAINT "Holiday_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX IF NOT EXISTS "Holiday_officeId_date_key" ON "Holiday"("officeId","date");
DO $$ BEGIN ALTER TABLE "Holiday" ADD CONSTRAINT "Holiday_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "CivilProcess" ("id" UUID NOT NULL, "accountId" UUID NOT NULL, "cnj" TEXT NOT NULL, "tribunal" TEXT NOT NULL, "snapshot" JSONB NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CivilProcess_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX IF NOT EXISTS "CivilProcess_accountId_cnj_key" ON "CivilProcess"("accountId","cnj");
DO $$ BEGIN ALTER TABLE "CivilProcess" ADD CONSTRAINT "CivilProcess_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CivilAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "CivilDocument" ("id" UUID NOT NULL, "accountId" UUID NOT NULL, "name" TEXT NOT NULL, "category" TEXT NOT NULL, "storagePath" TEXT NOT NULL, "sizeBytes" INTEGER, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CivilDocument_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "CivilDocument_accountId_category_idx" ON "CivilDocument"("accountId","category");
DO $$ BEGIN ALTER TABLE "CivilDocument" ADD CONSTRAINT "CivilDocument_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CivilAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "CivilReminder" ("id" UUID NOT NULL, "accountId" UUID NOT NULL, "title" TEXT NOT NULL, "dueAt" TIMESTAMP(3) NOT NULL, "notes" TEXT, "doneAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CivilReminder_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "CivilReminder_accountId_dueAt_idx" ON "CivilReminder"("accountId","dueAt");
DO $$ BEGIN ALTER TABLE "CivilReminder" ADD CONSTRAINT "CivilReminder_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CivilAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "CivilAiConversation" ("id" UUID NOT NULL, "accountId" UUID NOT NULL, "title" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CivilAiConversation_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "CivilAiConversation_accountId_idx" ON "CivilAiConversation"("accountId");
DO $$ BEGIN ALTER TABLE "CivilAiConversation" ADD CONSTRAINT "CivilAiConversation_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "CivilAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS "CivilAiMessage" ("id" UUID NOT NULL, "accountId" UUID NOT NULL, "conversationId" UUID NOT NULL, "role" TEXT NOT NULL, "content" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "CivilAiMessage_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "CivilAiMessage_conversationId_idx" ON "CivilAiMessage"("conversationId");
DO $$ BEGIN ALTER TABLE "CivilAiMessage" ADD CONSTRAINT "CivilAiMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "CivilAiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Conferir: deve listar as 9 tabelas abaixo.
-- select table_name from information_schema.tables where table_schema='public' and table_name in ('CivilAccount','TrackedProcess','ProcessLookupCache','PlatformAdmin','Contract','Holiday','CivilProcess','CivilDocument','CivilReminder','CivilAiConversation','CivilAiMessage') order by 1;

-- Etapa 2 (Prazos e Publicações): rode de novo o arquivo inteiro, é idempotente.
ALTER TABLE "Deadline" ALTER COLUMN "processId" DROP NOT NULL;
ALTER TABLE "Deadline" ADD COLUMN IF NOT EXISTS "cnj" TEXT;
ALTER TABLE "Deadline" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "Publication" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'NOVA';
ALTER TABLE "Publication" ADD COLUMN IF NOT EXISTS "cnj" TEXT;

-- Admin da plataforma: auditoria.
CREATE TABLE IF NOT EXISTS "AdminAudit" ("id" UUID NOT NULL, "adminId" UUID NOT NULL, "action" TEXT NOT NULL, "officeId" UUID, "detail" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "AdminAudit_pkey" PRIMARY KEY ("id"));
CREATE INDEX IF NOT EXISTS "AdminAudit_createdAt_idx" ON "AdminAudit"("createdAt");

-- Reconhecimento por OAB (DJEN): rode de novo o arquivo inteiro, é idempotente.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "oabSyncedAt" TIMESTAMP(3);
ALTER TABLE "Publication" ADD COLUMN IF NOT EXISTS "externalId" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Publication_officeId_externalId_key" ON "Publication"("officeId","externalId");
ALTER TABLE "TrackedProcess" ADD COLUMN IF NOT EXISTS "origem" TEXT NOT NULL DEFAULT 'MANUAL';
