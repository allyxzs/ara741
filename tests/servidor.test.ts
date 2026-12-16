import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  if (typeof endereco === "object" && endereco) base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("health", async () => {
  const corpo = await (await fetch(base + "/api/health")).json() as any;
  assert.equal(corpo.ok, true);
  assert.equal(corpo.agente, "ara741");
  assert.equal(corpo.porta, 7410);
});

test("página é o scanner de raio-X", async () => {
  const html = await (await fetch(base + "/")).text();
  assert.ok(html.includes("scanner corporal de raio-X"));
  assert.ok(html.includes("silhueta"));
});

test("demo e POST auditar", async () => {
  const demo = await (await fetch(base + "/api/demo")).json() as any;
  assert.equal(demo.veredito, "não liberar");
  const rel = await (await fetch(base + "/api/auditar", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ codigo: "eval(entrada);" }),
  })).json() as any;
  assert.equal(rel.contagens.critica, 1);
});
