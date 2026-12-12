import { PrismaClient } from "@prisma/client";
const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

/** Modelos que pertencem a um escritório. Use forOffice(ctx.officeId) para que o filtro por officeId seja IMPOSSÍVEL de esquecer. */
const TENANT = new Set(["Client", "Process", "Movement", "Document", "Deadline", "Appointment", "Task", "Publication", "Fee", "FinancialEntry", "Contract", "Holiday", "ActivityLog", "AiConversation", "AiMessage", "Invite"]);
export const forOffice = (officeId: string) =>
  prisma.$extends({ query: { $allModels: { $allOperations: async ({ model, operation, args, query }) => {
    if (!TENANT.has(model)) return query(args);
    const a: any = args ?? {};
    if (operation === "create") a.data = { ...a.data, officeId };
    else if (operation === "createMany") a.data = (Array.isArray(a.data) ? a.data : [a.data]).map((d: any) => ({ ...d, officeId }));
    else if (operation === "upsert") throw new Error("upsert não é permitido via forOffice; use find + create/update.");
    else a.where = { ...(a.where ?? {}), officeId };
    return query(a);
  } } } });
