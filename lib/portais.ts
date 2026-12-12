import { limpar, tribunalDe } from "./cnj";
/** Link para o site OFICIAL do tribunal (só os verificados). Não fazemos raspagem: o site do TJPE exige verificação humana. */
export function portalOficial(cnj: string): { nome: string; url: string } | null {
  const d = limpar(cnj);
  if (d.length === 20 && tribunalDe(d)?.alias === "api_publica_tjpe") return { nome: "site oficial do TJPE", url: `https://srv01.tjpe.jus.br/consultaprocessualunificada/processo/${d}` };
  return null;
}
