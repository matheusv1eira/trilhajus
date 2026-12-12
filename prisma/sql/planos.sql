-- Cadastra os 4 planos. Idempotente e NÃO sobrescreve edições feitas depois (on conflict do nothing).
-- priceCents = 0 significa "preço a definir". Os recursos de cada plano vivem em limits.features (ver lib/features.ts).
insert into "Plan" ("id","code","name","priceCents","limits") values
 (gen_random_uuid(),'START','Start',0,'{"features":["processos","clientes","publicacoes","prazos","agenda","tarefas","documentos"]}'::jsonb),
 (gen_random_uuid(),'PRO','Pro',0,'{"features":["processos","clientes","publicacoes","prazos","agenda","tarefas","documentos","ia.assistente","ia.peticoes","ia.analise","equipe"]}'::jsonb),
 (gen_random_uuid(),'PREMIUM','Premium',0,'{"features":["processos","clientes","publicacoes","prazos","agenda","tarefas","documentos","ia.assistente","ia.peticoes","ia.analise","equipe","ia.pesquisa","contratos","financeiro","relatorios"]}'::jsonb),
 (gen_random_uuid(),'ENTERPRISE','Enterprise',0,'{"features":["processos","clientes","publicacoes","prazos","agenda","tarefas","documentos","ia.assistente","ia.peticoes","ia.analise","equipe","ia.pesquisa","contratos","financeiro","relatorios"]}'::jsonb)
on conflict ("code") do nothing;
-- Para conceder um plano manualmente a um escritório (exemplo):
-- insert into "Subscription" ("id","officeId","planId","status","currentPeriodEnd")
-- select gen_random_uuid(), o."id", p."id", 'ACTIVE', now() + interval '30 days' from "Office" o, "Plan" p where o."name"='NOME DO ESCRITORIO' and p."code"='PRO'
-- on conflict ("officeId") do update set "planId"=excluded."planId","status"='ACTIVE',"currentPeriodEnd"=excluded."currentPeriodEnd";
