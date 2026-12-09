#requires -Version 5.1
<#
.SYNOPSIS
    Deploy do tema Facilita para Nuvemshop via Nuvemshop CLI.
.DESCRIPTION
    Empacota as alterações do tema e sobe para a loja usando o CLI oficial da Nuvemshop.
    A credencial é lida do keychain do Sistema Operacional via 'nuvemshop login'
    ou da variável de ambiente $env:NUVEMSHOP_FTP_PASS (caso o keychain ainda não
    esteja configurado). O script NUNCA imprime a credencial.
.PARAMETER StoreId
    Identificador da loja na Nuvemshop (ex.: facilitamakes4). Default: facilitamakes4.
.PARAMETER Only
    Lista opcional de caminhos relativos (dentro de layout/) para subir. Vazio = tudo modificado.
.PARAMETER Message
    Mensagem do deploy (aparece no log do CLI).
.EXAMPLE
    .\deploy.ps1
    .\deploy.ps1 -Only 'templates/home.tpl','templates/cart.tpl'
.NOTES
    Caminho oficial recomendado pela Nuvemshop: CLI. Veja botão "Conheça Nuvemshop CLI"
    no painel de edição do layout.
    Variáveis de ambiente usadas:
      NUVEMSHOP_FTP_USER   — usuário FTP (default: facilitamakes4 — confirmado pelo VLM do print do painel 2026-07-14)
      NUVEMSHOP_FTP_HOST   — host FTP     (default: ftp.nuvemshop.com.br)
      NUVEMSHOP_FTP_PASS   — senha FTP    (NUNCA colar em chat/script/log; usar keychain ou env var do shell do usuário)
#>

[CmdletBinding()]
param(
    [string]$StoreId = 'facilitamakes4',
    [string[]]$Only = @(),
    [string]$Message = 'deploy tema Facilita'
)

$ErrorActionPreference = 'Stop'

# 1) Verifica se o CLI está disponível
if (-not (Get-Command nuvemshop -ErrorAction SilentlyContinue)) {
    Write-Host "Nuvemshop CLI não encontrado." -ForegroundColor Red
    Write-Host "Instale com: npm install -g @nuvemshop/cli" -ForegroundColor Yellow
    Write-Host "Ou siga: https://tienda.nuvemshop.com.br/" -ForegroundColor Yellow
    exit 1
}

# 2) Verifica login (keychain OU env var)
$envUser = $env:NUVEMSHOP_FTP_USER
if (-not $envUser) { $envUser = $StoreId }

$envPass = $env:NUVEMSHOP_FTP_PASS

Write-Host "Verificando login Nuvemshop..." -ForegroundColor Cyan
if ($envPass) {
    Write-Host "Usando credencial da variavel NUVEMSHOP_FTP_PASS (nao sera exibida)." -ForegroundColor Cyan
} else {
    Write-Host "Sem NUVEMSHOP_FTP_PASS no shell." -ForegroundColor Cyan
    Write-Host "Execute antes no seu terminal: nuvemshop login --user $envUser" -ForegroundColor Yellow
    Write-Host "Apos login, a credencial fica no keychain do SO e nao passa por aqui." -ForegroundColor Yellow
}

# 3) Define diretório do tema
$themeRoot = Split-Path -Parent $PSScriptRoot

# 4) Determina arquivos a subir
if ($Only.Count -gt 0) {
    $files = $Only | ForEach-Object {
        $p = Join-Path $themeRoot $_
        if (-not (Test-Path $p)) {
            throw "Arquivo nao encontrado dentro do tema: $_"
        }
        $p
    }
    Write-Host "Enviando apenas $($files.Count) arquivo(s) selecionado(s)." -ForegroundColor Cyan
} else {
    # detecta modificados em relacao a HEAD (git diff --name-only)
    Push-Location (Split-Path -Parent $themeRoot)
    try {
        $files = git diff --name-only -- nuvemshop/theme-recife-facilita/ 2>$null
        if (-not $files) { $files = git status --short nuvemshop/theme-recife-facilita/ } else { $files }
    } finally {
        Pop-Location
    }
    if (-not $files) {
        Write-Host "Nenhum arquivo modificado em nuvemshop/theme-recife-facilita/. Nada a fazer." -ForegroundColor Yellow
        exit 0
    }
    Write-Host "Enviando arquivos modificados:" -ForegroundColor Cyan
    $files | ForEach-Object { Write-Host "  - $_" }
}

# 5) Subir via CLI
Write-Host ""
Write-Host "Iniciando deploy..." -ForegroundColor Cyan
foreach ($file in $files) {
    $relPath = $file.Substring($themeRoot.Length).TrimStart('\','/')
    Write-Host "  > $relPath"
    nuvemshop theme deploy --store $StoreId --file $file --message $Message
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Falha no deploy de $relPath (exit $LASTEXITCODE)." -ForegroundColor Red
        exit $LASTEXITCODE
    }
}

Write-Host ""
Write-Host "Deploy concluido. As alteracoes entram no ar em alguns minutos." -ForegroundColor Green
Write-Host "Cache de pagina: 10-15 min. CDN de assets: atualiza mais rapido." -ForegroundColor DarkGray
