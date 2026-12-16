# ARA 741 — Auditor de Segurança

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo ARA 741">

**Vulnerabilidades no código encontradas e explicadas — um scanner corporal de raio-X de aeroporto: a silhueta do seu código escaneada, com um ponto de alerta para cada problema.**

O ARA 741 faz análise estática local com 14 regras de segurança. Cada achado vem com severidade (crítica/alta/média/baixa), CWE, linha, trecho, explicação do risco em português claro e a correção sugerida — além de nota 0–100 e veredito (**não liberar**, **liberar com ressalvas** ou **aprovado**). Segredos encontrados aparecem **mascarados** (`"••••"`), nunca em texto claro. Só biblioteca padrão do Node, nada sai da máquina.

![print do scanner de raio-X](assets/print.png)

## O que ele procura

| Regra | Severidade | CWE |
|---|---|---|
| `eval` / `construtor-function` | crítica | CWE-95 |
| `sql-concatenado` | crítica | CWE-89 |
| `comando-shell` | crítica | CWE-78 |
| `innerhtml` (XSS) | alta | CWE-79 |
| `segredo-no-codigo` | alta | CWE-798 |
| `tls-sem-verificar` | alta | CWE-295 |
| `desserializacao-insegura` | alta | CWE-502 |
| `crypto-fraco` (MD5/SHA-1) | média | CWE-327 |
| `aleatorio-fraco` (Math.random p/ token) | média | CWE-338 |
| `cors-aberto` | média | CWE-942 |
| `path-traversal` | média | CWE-22 |
| `http-sem-tls` / `debug-sensivel` | baixa | CWE-319 / CWE-532 |

Nota: 100 − 25 por crítica − 15 por alta − 7 por média − 3 por baixa. Qualquer crítica ou alta força **não liberar**.

> Regras por linha são rápidas e explicáveis, mas não enxergam fluxo de dados entre arquivos. Isto é uma primeira revista, não substitui revisão humana nem uma ferramenta SAST completa — e não prova que o código está seguro.

## Exemplo real (demo)

`./bin/ara741 demo` audita o museu de erros fictício de `exemplo/app-vulneravel.js`:

```text
Auditoria de segurança — exemplo/app-vulneravel.js (fictício) (18 linhas, 14 regras)
Nota 0/100 — não liberar (3 crítica, 3 alta, 3 média, 0 baixa)

  [critica] linha 3 sql-concatenado (CWE-89) — SQL montado por concatenação/interpolação
      Entrada do usuário dentro da consulta permite injeção de SQL: ler, alterar ou apagar o banco inteiro.
      → Use consultas parametrizadas (placeholders ? ou $1) e passe os valores separados.
      | const sql = "SELECT * FROM usuarios WHERE id = " + req.query.id;
  [critica] linha 10 comando-shell (CWE-78) — Comando de shell montado com concatenação
      Um ; ou && na entrada executa comandos arbitrários no servidor.
      → Use execFile/spawn com lista de argumentos, sem shell, e valide cada argumento.
      | exec("ping -c 1 " + req.query.host, (e, saida) => res.send(saida));
  [critica] linha 13 eval (CWE-95) — eval() executa texto como código
      Se o texto vier do usuário, ele roda com todos os privilégios do processo (RCE no servidor, XSS no navegador).
      → Troque por um interpretador limitado (parser de expressões) ou por uma tabela de operações permitidas.
      | res.json({ resultado: eval(req.body.expressao) });
  [alta] linha 1 segredo-no-codigo (CWE-798) — Segredo escrito direto no código
      Quem lê o repositório (ou o histórico do Git) fica com a chave para sempre, mesmo após apagar a linha.
      → Mova para variável de ambiente/cofre e rotacione o valor exposto agora.
      | const apiKey = "••••";
  [alta] linha 7 innerhtml (CWE-79) — HTML inserido sem escapar (XSS)
      Texto do usuário vira HTML executável na página de outra pessoa: roubo de sessão e ações em nome dela.
      → Use textContent para texto; se precisar de HTML, sanitize com uma biblioteca conhecida (DOMPurify).
      | document.getElementById("saida").innerHTML = req.query.q;
  [alta] linha 17 tls-sem-verificar (CWE-295) — Verificação TLS desligada
      Sem validar o certificado, qualquer um no caminho da rede se passa pelo servidor (man-in-the-middle).
      → Ligue a verificação e instale a CA correta; nunca desligue em produção.
      | const agente = new https.Agent({ rejectUnauthorized: false });
  [media] linha 15 aleatorio-fraco (CWE-338) — Math.random() gerando token/senha
      Math.random é previsível: quem observa algumas saídas adivinha as próximas e forja sessões.
      → Use crypto.randomBytes / crypto.getRandomValues (CSPRNG do sistema).
      | function tokenDeSessao() { return Math.random().toString(36).slice(2); }
  [media] linha 16 crypto-fraco (CWE-327) — Hash fraco (MD5/SHA-1)
      MD5 e SHA-1 têm colisões práticas e são rápidos demais para senha: força bruta sai barata.
      → Senha: argon2/bcrypt/scrypt com salt. Integridade: SHA-256 ou superior.
      | function hashSenha(senha) { return crypto.createHash("md5").update(senha).digest("hex"); }
  [media] linha 18 cors-aberto (CWE-942) — CORS aberto para qualquer origem (*)
      Qualquer site pode chamar sua API pelo navegador do usuário; com credenciais, vira vazamento.
      → Liste as origens permitidas explicitamente.
      | app.use(cors({ origin: "*" }));
```

![gráfico de achados por severidade](assets/grafico.svg)

## Como rodar (CLI)

Requer Node 22+ (type stripping nativo, zero dependências).

```bash
./bin/ara741 demo                            # auditoria determinística do exemplo
./bin/ara741 auditar src/app.ts              # audita um arquivo (exit 2 se "não liberar")
cat app.js | ./bin/ara741 auditar            # …ou pelo stdin
./bin/ara741 auditar --json src/app.ts       # relatório em JSON (CI/scripts)
./bin/ara741 grafico > assets/grafico.svg    # regenera o gráfico (determinístico)
./bin/ara741 serve                           # interface web local
```

## Interface web

`./bin/ara741 serve` abre o scanner em <http://127.0.0.1:7410> (só localhost): a silhueta escaneada no centro, a linha de varredura descendo e um ponto de alerta colorido sobre o corpo para cada vulnerabilidade, na altura proporcional à linha do código. Cole seu código, passe pelo scanner e leia o relatório do raio-X ao lado.

## API JSON

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara741","porta":7410}` |
| `GET /api/demo` | relatório completo da demo |
| `POST /api/auditar` | corpo `{"codigo":"...","arquivo":"app.ts"}` → relatório |

## Testes

```bash
make test    # node --test (11 testes: regras, máscara, comentários, demo/gráfico determinísticos, servidor)
make check   # testes + diff do gráfico + demo + exemplo (exit 2 esperado)
```

## Privacidade

Local e privado por desenho: servidor só em `127.0.0.1`, sem rede externa, sem CDN, sem telemetria, zero dependências. Seu código nunca sai da máquina — importante justamente porque ele pode conter segredos.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
