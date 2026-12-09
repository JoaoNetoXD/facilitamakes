#!/usr/bin/env bash
# Deploy do tema Facilita para Nuvemshop via Nuvemshop CLI (Linux/macOS).
# A credencial eh lida do keychain do SO via 'nuvemshop login' ou da variavel
# de ambiente $NUVEMSHOP_FTP_PASS. O script NUNCA imprime a credencial.

set -euo pipefail

STORE_ID="${STORE_ID:-facilitamakes4}"

# 1) CLI no PATH
if ! command -v nuvemshop >/dev/null 2>&1; then
  echo "Nuvemshop CLI nao encontrado."
  echo "Instale com: npm install -g @nuvemshop/cli"
  exit 1
fi

# 2) Login: keychain OU env var
if [ -n "${NUVEMSHOP_FTP_PASS:-}" ]; then
  echo "Usando credencial da variavel NUVEMSHOP_FTP_PASS (nao sera exibida)."
else
  echo "Sem NUVEMSHOP_FTP_PASS no shell."
  echo "Antes execute: nuvemshop login --user ${STORE_ID}"
  echo "Apos login, a credencial fica no keychain do SO e nao passa por aqui."
fi

# 3) Tema
THEME_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# 4) Arquivos modificados via git (relativo ao repo)
REPO_ROOT="$(cd "${THEME_ROOT}/../.." && pwd)"
cd "$REPO_ROOT"

if [ "$#" -gt 0 ]; then
  FILES=("$@")
else
  mapfile -t FILES < <(git diff --name-only -- nuvemshop/theme-recife-facilita/ || true)
fi

if [ "${#FILES[@]}" -eq 0 ]; then
  echo "Nenhum arquivo modificado. Nada a fazer."
  exit 0
fi

echo "Arquivos a enviar:"
for f in "${FILES[@]}"; do echo "  - $f"; done
echo

echo "Iniciando deploy..."
for f in "${FILES[@]}"; do
  full="$THEME_ROOT/${f#nuvemshop/theme-recife-facilita/}"
  echo "  > $f"
  nuvemshop theme deploy --store "$STORE_ID" --file "$full" --message "deploy tema Facilita"
done

echo
echo "Deploy concluido. Cache de pagina: 10-15 min. CDN: atualiza mais rapido."
