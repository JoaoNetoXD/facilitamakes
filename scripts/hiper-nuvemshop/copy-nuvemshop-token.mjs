// Copia o token da Nuvemshop (o mesmo do CLI do tema) para a área de transferência do Windows,
// para o João colar em NUVEMSHOP_ACCESS_TOKEN na Vercel. Nunca imprime o token.
// Uso, na raiz do repositório: node scripts/hiper-nuvemshop/copy-nuvemshop-token.mjs
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const file = resolve(process.argv[2] || "nuvemshop/theme-recife-facilita/.nuvem");

let token;
try {
  const parsed = JSON.parse(Buffer.from((await readFile(file, "utf8")).trim(), "base64").toString("utf8"));
  token = parsed?.["theme-api"]?.publicApiToken;
} catch (error) {
  console.error(`Não consegui ler ${file} (${error.code || error.name}). Rode na raiz do repositório.`);
  process.exit(1);
}
if (typeof token !== "string" || !token.trim()) {
  console.error(`${file} não tem theme-api.publicApiToken.`);
  process.exit(1);
}

const clip = spawn("clip", { stdio: ["pipe", "ignore", "inherit"], windowsHide: true });
clip.on("error", (error) => { console.error(`Não achei o comando clip do Windows (${error.code}).`); process.exit(1); });
clip.on("close", (code) => {
  if (code !== 0) { console.error(`clip saiu com código ${code}.`); process.exit(1); }
  console.log(`Token copiado (${token.trim().length} caracteres). Cole na Vercel em NUVEMSHOP_ACCESS_TOKEN (Production) e depois limpe a área de transferência.`);
});
clip.stdin.end(token.trim());
