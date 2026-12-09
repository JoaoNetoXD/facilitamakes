// Builds one self-contained HTML file (no imports) that opens by double-click, offline.
// Usage: node tools/conversor-nota/montar.mjs  ->  tools/conversor-nota/dist/Conversor-de-nota.html
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const aqui = new URL("./", import.meta.url);
const ler = (caminho) => readFileSync(new URL(caminho, aqui), "utf8");
const semModulo = (codigo) => codigo.replace(/^import .*$/gm, "").replace(/^export /gm, "");

const pagina = ler("index.html");
const importacao = 'import { converter, lerNota } from "../../lib/nota-fiscal/conversor-box.mjs";';
if (!pagina.includes(importacao)) throw new Error("index.html mudou: atualize montar.mjs");

// IIFE keeps the module's helper names from clashing with the page script.
const codigo = [ler("../../lib/integrations/gtin.mjs"), ler("../../lib/nota-fiscal/conversor-box.mjs")].map(semModulo).join("\n");
const embutido = `const { converter, lerNota } = (() => {\n${codigo}\nreturn { converter, lerNota };\n})();`;
mkdirSync(new URL("dist/", aqui), { recursive: true });
writeFileSync(new URL("dist/Conversor-de-nota.html", aqui), pagina.replace(importacao, () => embutido));
console.log("ok dist/Conversor-de-nota.html");
