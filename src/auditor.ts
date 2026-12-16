// ARA 741 — Auditor de Segurança.
// Análise estática local por regras explícitas (regex por linha):
// rápido e explicável, mas não substitui revisão humana nem SAST completo.

export type Severidade = "critica" | "alta" | "media" | "baixa";

export interface Regra {
  id: string;
  severidade: Severidade;
  cwe: string;
  padrao: RegExp;
  titulo: string;
  explicacao: string;
  correcao: string;
  mascarar?: boolean;
}

export const REGRAS: Regra[] = [
  { id: "eval", severidade: "critica", cwe: "CWE-95", padrao: /\beval\s*\(/,
    titulo: "eval() executa texto como código",
    explicacao: "Se o texto vier do usuário, ele roda com todos os privilégios do processo (RCE no servidor, XSS no navegador).",
    correcao: "Troque por um interpretador limitado (parser de expressões) ou por uma tabela de operações permitidas." },
  { id: "construtor-function", severidade: "critica", cwe: "CWE-95", padrao: /new\s+Function\s*\(/,
    titulo: "new Function() compila texto como código",
    explicacao: "Mesmo risco do eval: texto externo vira código executável.",
    correcao: "Use funções normais e dados estruturados; nunca compile entrada do usuário." },
  { id: "sql-concatenado", severidade: "critica", cwe: "CWE-89",
    padrao: /\b(SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*(\+|\$\{)/i,
    titulo: "SQL montado por concatenação/interpolação",
    explicacao: "Entrada do usuário dentro da consulta permite injeção de SQL: ler, alterar ou apagar o banco inteiro.",
    correcao: "Use consultas parametrizadas (placeholders ? ou $1) e passe os valores separados." },
  { id: "comando-shell", severidade: "critica", cwe: "CWE-78",
    padrao: /\b(exec|execSync|spawn|system|popen|os\.system)\s*\([^)]*(\+|\$\{)/,
    titulo: "Comando de shell montado com concatenação",
    explicacao: "Um ; ou && na entrada executa comandos arbitrários no servidor.",
    correcao: "Use execFile/spawn com lista de argumentos, sem shell, e valide cada argumento." },
  { id: "innerhtml", severidade: "alta", cwe: "CWE-79", padrao: /\.innerHTML\s*=|dangerouslySetInnerHTML|document\.write\s*\(/,
    titulo: "HTML inserido sem escapar (XSS)",
    explicacao: "Texto do usuário vira HTML executável na página de outra pessoa: roubo de sessão e ações em nome dela.",
    correcao: "Use textContent para texto; se precisar de HTML, sanitize com uma biblioteca conhecida (DOMPurify)." },
  { id: "segredo-no-codigo", severidade: "alta", cwe: "CWE-798", mascarar: true,
    padrao: /\b(api[_-]?key|secret|senha|password|token)\b\s*[:=]\s*["'][^"']{8,}["']/i,
    titulo: "Segredo escrito direto no código",
    explicacao: "Quem lê o repositório (ou o histórico do Git) fica com a chave para sempre, mesmo após apagar a linha.",
    correcao: "Mova para variável de ambiente/cofre e rotacione o valor exposto agora." },
  { id: "tls-sem-verificar", severidade: "alta", cwe: "CWE-295",
    padrao: /rejectUnauthorized\s*:\s*false|verify\s*=\s*False|InsecureSkipVerify\s*:\s*true/,
    titulo: "Verificação TLS desligada",
    explicacao: "Sem validar o certificado, qualquer um no caminho da rede se passa pelo servidor (man-in-the-middle).",
    correcao: "Ligue a verificação e instale a CA correta; nunca desligue em produção." },
  { id: "desserializacao-insegura", severidade: "alta", cwe: "CWE-502",
    padrao: /pickle\.loads?\s*\(|yaml\.load\s*\((?![^)]*SafeLoader)|unserialize\s*\(/,
    titulo: "Desserialização de dados não confiáveis",
    explicacao: "Formatos como pickle executam código durante a leitura: arquivo malicioso vira RCE.",
    correcao: "Use JSON ou yaml.safe_load; assine os dados se o formato for binário." },
  { id: "crypto-fraco", severidade: "media", cwe: "CWE-327",
    padrao: /createHash\(\s*["'](md5|sha1)["']|hashlib\.(md5|sha1)\s*\(|\bMD5\s*\(/,
    titulo: "Hash fraco (MD5/SHA-1)",
    explicacao: "MD5 e SHA-1 têm colisões práticas e são rápidos demais para senha: força bruta sai barata.",
    correcao: "Senha: argon2/bcrypt/scrypt com salt. Integridade: SHA-256 ou superior." },
  { id: "aleatorio-fraco", severidade: "media", cwe: "CWE-338",
    padrao: /Math\.random\s*\([^)]*\)[^\n]*(token|senha|password|session|sessao|id)|(?:token|senha|password|session|sessao)[^\n]*Math\.random/i,
    titulo: "Math.random() gerando token/senha",
    explicacao: "Math.random é previsível: quem observa algumas saídas adivinha as próximas e forja sessões.",
    correcao: "Use crypto.randomBytes / crypto.getRandomValues (CSPRNG do sistema)." },
  { id: "cors-aberto", severidade: "media", cwe: "CWE-942",
    padrao: /origin\s*:\s*["']\*["']|Access-Control-Allow-Origin["']?\s*[:=]\s*["']\*/,
    titulo: "CORS aberto para qualquer origem (*)",
    explicacao: "Qualquer site pode chamar sua API pelo navegador do usuário; com credenciais, vira vazamento.",
    correcao: "Liste as origens permitidas explicitamente." },
  { id: "path-traversal", severidade: "media", cwe: "CWE-22",
    padrao: /(readFile|createReadStream|sendFile|open)\s*\([^)]*(\+|\$\{)[^)]*(req\.|params|query|input|nome|arquivo)/i,
    titulo: "Caminho de arquivo montado com entrada externa",
    explicacao: "Um ../ na entrada escapa da pasta permitida e lê arquivos do servidor (ex.: /etc/passwd).",
    correcao: "Resolva o caminho absoluto e confira que ele continua dentro da pasta base." },
  { id: "http-sem-tls", severidade: "baixa", cwe: "CWE-319",
    padrao: /["']http:\/\/(?!localhost|127\.0\.0\.1)/,
    titulo: "URL http:// sem TLS",
    explicacao: "Tráfego em texto claro pode ser lido e alterado no caminho.",
    correcao: "Use https:// em tudo que não for localhost." },
  { id: "debug-sensivel", severidade: "baixa", cwe: "CWE-532",
    padrao: /console\.log\s*\([^)]*(senha|password|token|secret)/i,
    titulo: "Segredo impresso no log",
    explicacao: "Log costuma ir para agregadores e backups com acesso bem mais amplo que o cofre.",
    correcao: "Nunca logue segredo; no máximo um identificador mascarado." },
];

export interface Achado {
  regra: string;
  severidade: Severidade;
  cwe: string;
  linha: number;
  trecho: string;
  titulo: string;
  explicacao: string;
  correcao: string;
}

export interface Relatorio {
  arquivo: string;
  linhas: number;
  nota: number;
  veredito: string;
  contagens: Record<Severidade, number>;
  achados: Achado[];
  regrasAplicadas: number;
}

const PESO: Record<Severidade, number> = { critica: 25, alta: 15, media: 7, baixa: 3 };
const ORDEM: Record<Severidade, number> = { critica: 0, alta: 1, media: 2, baixa: 3 };

function mascararTrecho(linha: string): string {
  return linha.replace(/(["'])[^"']{4,}(["'])/g, "$1••••$2").trim().slice(0, 110);
}

export function auditar(codigo: string, arquivo = "codigo"): Relatorio {
  const linhas = codigo.split("\n");
  const achados: Achado[] = [];
  linhas.forEach((texto, i) => {
    const aparado = texto.trim();
    if (aparado.startsWith("//") || aparado.startsWith("#") || aparado.startsWith("*")) return;
    for (const regra of REGRAS) {
      if (regra.padrao.test(texto)) {
        achados.push({
          regra: regra.id, severidade: regra.severidade, cwe: regra.cwe,
          linha: i + 1,
          trecho: regra.mascarar ? mascararTrecho(texto) : aparado.slice(0, 110),
          titulo: regra.titulo, explicacao: regra.explicacao, correcao: regra.correcao,
        });
      }
    }
  });
  achados.sort((a, b) => ORDEM[a.severidade] - ORDEM[b.severidade] || a.linha - b.linha);
  const contagens: Record<Severidade, number> = { critica: 0, alta: 0, media: 0, baixa: 0 };
  let desconto = 0;
  for (const a of achados) { contagens[a.severidade]++; desconto += PESO[a.severidade]; }
  const nota = Math.max(0, 100 - desconto);
  const veredito = contagens.critica + contagens.alta > 0
    ? "não liberar"
    : contagens.media > 0 ? "liberar com ressalvas" : "aprovado";
  return { arquivo, linhas: linhas.length, nota, veredito, contagens, achados, regrasAplicadas: REGRAS.length };
}

export function resumoTexto(rel: Relatorio): string {
  const c = rel.contagens;
  const partes = [
    `Auditoria de segurança — ${rel.arquivo} (${rel.linhas} linhas, ${rel.regrasAplicadas} regras)`,
    `Nota ${rel.nota}/100 — ${rel.veredito} (${c.critica} crítica, ${c.alta} alta, ${c.media} média, ${c.baixa} baixa)`,
    "",
  ];
  if (rel.achados.length === 0) partes.push("Nenhum padrão perigoso encontrado. (Regras por linha: revise também a lógica.)");
  for (const a of rel.achados) {
    partes.push(`  [${a.severidade}] linha ${a.linha} ${a.regra} (${a.cwe}) — ${a.titulo}`);
    partes.push(`      ${a.explicacao}`);
    partes.push(`      → ${a.correcao}`);
    partes.push(`      | ${a.trecho}`);
  }
  return partes.join("\n") + "\n";
}
