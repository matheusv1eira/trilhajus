-- ADMIN DA PLATAFORMA (acessa /admin). Rode DEPOIS de "npx prisma db push".
-- 1) Crie a conta em /cadastro (como advogado) e confirme o e-mail.  2) Troque SEU_EMAIL_AQUI.  3) Rode no SQL Editor do Supabase.
insert into "PlatformAdmin" ("id","email")
select id, email from auth.users where lower(email) = lower('SEU_EMAIL_AQUI')
on conflict ("id") do nothing;
-- Conferir:  select * from "PlatformAdmin";
-- Remover:   delete from "PlatformAdmin" where lower("email") = lower('SEU_EMAIL_AQUI');
