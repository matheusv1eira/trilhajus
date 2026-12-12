import { createClient } from "@supabase/supabase-js";
export const BUCKET = "documentos";
/** Usa a chave de serviço (SECRETA, só no servidor). Sem ela, o módulo mostra as instruções de configuração. */
export const storageConfigurado = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
export const clienteStorage = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
