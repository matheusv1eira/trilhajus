// TEXTO-BASE descritivo do que o sistema realmente faz. Deve ser REVISADO por um advogado antes de publicar em produção.
export const EMPRESA = process.env.NEXT_PUBLIC_EMPRESA_NOME || "TrilhaJus (defina NEXT_PUBLIC_EMPRESA_NOME)";
export const CONTATO = process.env.NEXT_PUBLIC_CONTATO_EMAIL || "(defina NEXT_PUBLIC_CONTATO_EMAIL)";
export const ATUALIZADO = "dezembro de 2026";
export type Secao = { titulo: string; texto: string[] };
export const TERMOS: Secao[] = [
  { titulo: "1. Aceitação e conta", texto: ["O TrilhaJus é usado por advogados e escritórios e por pessoas que acompanham seus próprios processos. Ao criar uma conta você declara ter 18 anos ou mais, informar dados verdadeiros e manter sua senha em sigilo. Você é responsável pelas atividades feitas na sua conta."] },
  { titulo: "2. O que é o TrilhaJus", texto: ["Uma plataforma de gestão e apoio. O TrilhaJus não é escritório de advocacia, não presta serviços jurídicos e não substitui um advogado."] },
  { titulo: "3. Inteligência artificial", texto: ["As respostas da IA são geradas automaticamente e podem conter erros. Peças e análises são minutas de apoio, sujeitas à revisão do advogado; o sistema não protocola nada e não define prazos sozinho.", "O conteúdo enviado à IA é processado por provedor terceiro (Google Gemini). No plano gratuito do provedor, o conteúdo pode ser usado para melhoria dos produtos dele. Não envie dados sigilosos, nomes de clientes ou documentos confidenciais."] },
  { titulo: "4. Consulta de processos", texto: ["Os dados vêm da API pública do DataJud (CNJ): metadados de processos públicos, que podem ter defasagem e não substituem a consulta no sistema do tribunal."] },
  { titulo: "5. Planos e pagamento", texto: ["Os recursos disponíveis dependem do plano do escritório. Quando houver período de teste, ele termina na data informada e os módulos pagos são bloqueados se não houver plano ativo. Valores e condições são informados antes da contratação."] },
  { titulo: "6. Responsabilidades do usuário", texto: ["O advogado é responsável pelo sigilo profissional, pela conferência de prazos e pelo conteúdo que insere. É proibido usar a plataforma para fins ilícitos, tentar acessar dados de terceiros ou comprometer a segurança do serviço."] },
  { titulo: "7. Disponibilidade", texto: ["Empenhamo-nos para manter o serviço disponível, mas não garantimos funcionamento ininterrupto. Podem existir manutenções e limites de uso."] },
  { titulo: "8. Encerramento", texto: ["Você pode encerrar sua conta quando quiser. Podemos suspender contas que violem estes termos."] },
  { titulo: "9. Alterações e foro", texto: ["Estes termos podem ser atualizados, com aviso na plataforma. Aplica-se a lei brasileira. Foro: (definir comarca)."] },
];
export const PRIVACIDADE: Secao[] = [
  { titulo: "1. Quem somos", texto: [`Controlador: ${EMPRESA}. Contato para assuntos de privacidade: ${CONTATO}.`] },
  { titulo: "2. Dados que tratamos", texto: ["Cadastro: nome, e-mail, telefone, número da OAB e nome do escritório.", "Uso: processos acompanhados, clientes, prazos, tarefas, documentos e mensagens trocadas com a IA.", "Técnicos: endereço IP e registros de acesso, usados para segurança e limite de tentativas."] },
  { titulo: "3. Papéis", texto: ["O advogado/escritório é o controlador dos dados de seus clientes que insere na plataforma; o TrilhaJus atua como operador desses dados e só os trata para prestar o serviço."] },
  { titulo: "4. Finalidades e bases legais", texto: ["Prestar o serviço contratado (execução de contrato); manter a segurança e prevenir fraudes (legítimo interesse); cumprir obrigações legais; e, quando aplicável, com o seu consentimento."] },
  { titulo: "5. Com quem compartilhamos", texto: ["Provedores necessários ao serviço: Supabase (autenticação, banco de dados e armazenamento), a hospedagem da aplicação, Google (Gemini) quando você usa a IA, CNJ (DataJud) quando consulta um processo (é enviado o número do processo) e provedor de e-mail, quando houver. Não vendemos dados pessoais."] },
  { titulo: "6. Cookies", texto: ["Usamos apenas cookies essenciais de sessão e autenticação. Não usamos cookies de publicidade."] },
  { titulo: "7. Segurança e sigilo", texto: ["Acesso restrito por escritório e por perfil, conexão criptografada e registro de ações administrativas. Nenhuma medida elimina todo risco; em caso de incidente relevante, comunicaremos os afetados e a autoridade conforme a LGPD."] },
  { titulo: "8. Retenção e exclusão", texto: ["Mantemos os dados enquanto a conta existir e pelo tempo necessário a obrigações legais. A pessoa civil pode exportar e excluir seus dados em Meu Perfil; escritórios podem solicitar a exclusão pelo contato acima."] },
  { titulo: "9. Seus direitos (LGPD, art. 18)", texto: ["Confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre compartilhamento e revogação do consentimento. Solicite pelo contato acima."] },
  { titulo: "10. Alterações", texto: ["Esta política pode ser atualizada; a data da última atualização aparece no topo."] },
];
