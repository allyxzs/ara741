import { relatorioDemo } from "./demo.ts";
import type { Severidade } from "./auditor.ts";

// SVG determinístico: achados da demo por severidade.
export function graficoSVG(): string {
  const rel = relatorioDemo();
  const linhas: Array<[Severidade, string, string]> = [
    ["critica", "crítica", "#d64541"],
    ["alta", "alta", "#e07b24"],
    ["media", "média", "#e0a100"],
    ["baixa", "baixa", "#3fae5a"],
  ];
  const max = Math.max(1, ...linhas.map(([s]) => rel.contagens[s]));
  const partes = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="320" viewBox="0 0 760 320">`,
    `<rect width="760" height="320" fill="#0b1e26"/>`,
    `<text x="36" y="44" font-family="sans-serif" font-size="22" font-weight="bold" fill="#d9f2f7">ARA 741 · achados da demo por severidade</text>`,
    `<text x="36" y="70" font-family="sans-serif" font-size="14" fill="#8fc3cf">${rel.arquivo} · nota ${rel.nota}/100 · ${rel.veredito}</text>`,
  ];
  let y = 104;
  for (const [sev, rotulo, cor] of linhas) {
    const n = rel.contagens[sev];
    partes.push(`<text x="36" y="${y + 16}" font-family="sans-serif" font-size="15" fill="#d9f2f7">${rotulo}</text>`);
    partes.push(`<rect x="150" y="${y}" width="480" height="20" rx="4" fill="#12303c"/>`);
    partes.push(`<rect x="150" y="${y}" width="${Math.round((n / max) * 480)}" height="20" rx="4" fill="${cor}"/>`);
    partes.push(`<text x="644" y="${y + 16}" font-family="sans-serif" font-size="15" font-weight="bold" fill="${cor}">${n}</text>`);
    y += 42;
  }
  partes.push(`<text x="36" y="300" font-family="sans-serif" font-size="12" fill="#8fc3cf">${rel.regrasAplicadas} regras locais · segredos mascarados · nada sai da máquina</text>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
