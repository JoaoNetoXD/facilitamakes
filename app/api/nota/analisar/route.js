import { criarPostAnalisarNota } from "../../../../lib/nota-fiscal/analisar-nota.mjs";

export const runtime = "nodejs";
export const maxDuration = 120;

export const POST = criarPostAnalisarNota();
