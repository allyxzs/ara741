import { readFileSync } from "node:fs";
import { auditar, resumoTexto } from "./auditor.ts";
import { relatorioDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir, PORTA } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 741 — Auditor de Segurança (scanner corporal de raio-X)
Vulnerabilidades no código encontradas e explicadas. Nada sai da máquina.

Uso:
  ara741 demo                  auditoria determinística do exemplo fictício
  ara741 auditar [arquivo]     audita um arquivo (sem arquivo: stdin)
  ara741 auditar --json arq    relatório em JSON
  ara741 grafico               SVG dos achados da demo (stdout)
  ara741 serve                 interface web em http://127.0.0.1:${PORTA}
  ara741 --version | --help
`;

const [comando, ...resto] = process.argv.slice(2);
switch (comando) {
  case undefined:
  case "--help":
  case "-h":
    process.stdout.write(USO);
    break;
  case "--version":
  case "-v":
    console.log("ara741", VERSAO);
    break;
  case "demo":
    process.stdout.write(resumoTexto(relatorioDemo()));
    break;
  case "grafico":
    process.stdout.write(graficoSVG());
    break;
  case "serve":
    servir();
    break;
  case "auditar": {
    const jsonOut = resto.includes("--json");
    const arquivo = resto.find((a) => !a.startsWith("--"));
    const codigo = arquivo ? readFileSync(arquivo, "utf8") : readFileSync(0, "utf8");
    const rel = auditar(codigo, arquivo ?? "stdin");
    process.stdout.write(jsonOut ? JSON.stringify(rel, null, 2) + "\n" : resumoTexto(rel));
    if (rel.veredito === "não liberar") process.exit(2);
    break;
  }
  default:
    console.error("comando desconhecido:", comando);
    process.stdout.write(USO);
    process.exit(1);
}
