import { auditar, type Relatorio } from "./auditor.ts";

// Demo determinística: mesmo código fictício de exemplo/app-vulneravel.js,
// embutido para a demo não depender de arquivo.
export const CODIGO_DEMO = [
  'const apiKey = "sk-ficticia-1234567890abcdef";',
  'app.get("/usuario", (req, res) => {',
  '  const sql = "SELECT * FROM usuarios WHERE id = " + req.query.id;',
  '  db.query(sql, (e, linhas) => res.json(linhas));',
  '});',
  'app.get("/busca", (req, res) => {',
  '  document.getElementById("saida").innerHTML = req.query.q;',
  '});',
  'app.get("/ping", (req, res) => {',
  '  exec("ping -c 1 " + req.query.host, (e, saida) => res.send(saida));',
  '});',
  'app.post("/calcular", (req, res) => {',
  '  res.json({ resultado: eval(req.body.expressao) });',
  '});',
  'function tokenDeSessao() { return Math.random().toString(36).slice(2); }',
  'function hashSenha(senha) { return crypto.createHash("md5").update(senha).digest("hex"); }',
  'const agente = new https.Agent({ rejectUnauthorized: false });',
  'app.use(cors({ origin: "*" }));',
].join("\n");

export function relatorioDemo(): Relatorio {
  return auditar(CODIGO_DEMO, "exemplo/app-vulneravel.js (fictício)");
}
