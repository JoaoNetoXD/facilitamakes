import { criarPostAnalisarNota } from "../../../../lib/nota-fiscal/rotas-nota.mjs";

export const runtime = "nodejs";
export const maxDuration = 120;

export const POST = criarPostAnalisarNota();
