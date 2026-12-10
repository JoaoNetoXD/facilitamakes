import { criarGetXmlNota } from "../../../../../lib/nota-fiscal/rotas-nota.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = criarGetXmlNota();
