import { test } from "node:test";
import assert from "node:assert/strict";
import { auditar, REGRAS, resumoTexto } from "../src/auditor.ts";
import { relatorioDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("catálogo tem 14 regras com CWE e correção", () => {
  assert.equal(REGRAS.length, 14);
  for (const r of REGRAS) {
    assert.match(r.cwe, /^CWE-\d+$/);
    assert.ok(r.correcao.length > 10 && r.explicacao.length > 10);
  }
});

test("detecta eval, SQL concatenado e shell como críticos", () => {
  const rel = auditar('eval(x);\nconst q = "SELECT * FROM t WHERE id=" + id;\nexec("ls " + dir);');
  assert.equal(rel.contagens.critica, 3);
  assert.equal(rel.veredito, "não liberar");
});

test("segredo é mascarado no relatório", () => {
  const rel = auditar('const apiKey = "sk-ficticia-1234567890abcdef";');
  assert.equal(rel.achados.length, 1);
  assert.ok(!JSON.stringify(rel).includes("sk-ficticia"));
  assert.ok(rel.achados[0].trecho.includes("••••"));
});

test("código limpo aprova com nota 100", () => {
  const rel = auditar('const q = "SELECT * FROM t WHERE id = ?";\ndb.query(q, [id]);\nel.textContent = nome;');
  assert.equal(rel.nota, 100);
  assert.equal(rel.veredito, "aprovado");
});

test("comentários não disparam regra", () => {
  const rel = auditar("// nunca use eval() aqui\n# nem innerHTML =\nconst x = 1;");
  assert.equal(rel.achados.length, 0);
});

test("crypto fraco e aleatório fraco são média", () => {
  const rel = auditar('crypto.createHash("md5");\nconst token = Math.random().toString(36);');
  assert.equal(rel.contagens.media, 2);
  assert.equal(rel.veredito, "liberar com ressalvas");
});

test("demo determinística com achados em 3 severidades", () => {
  const a = relatorioDemo(), b = relatorioDemo();
  assert.equal(resumoTexto(a), resumoTexto(b));
  assert.ok(a.contagens.critica >= 3 && a.contagens.alta >= 3 && a.contagens.media >= 3);
  assert.equal(a.veredito, "não liberar");
});

test("gráfico determinístico", () => {
  assert.equal(graficoSVG(), graficoSVG());
  assert.ok(graficoSVG().includes("severidade"));
});
