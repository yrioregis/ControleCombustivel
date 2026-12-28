# ============================================================
# Abastecí - Automação de geração do APK Release
# Compatível com Windows PowerShell 5.1
# ============================================================

$ErrorActionPreference = "Stop"

# ------------------------------------------------------------
# CONFIGURAÇÕES
# ------------------------------------------------------------

$SourcePath = "C:\Users\Laptop\source\repos\ControleCombustivel"
$BuildPath = "C:\AbasteciBuild"

$AndroidPath = Join-Path $BuildPath "android"

$ApkPath = Join-Path $AndroidPath "app\build\outputs\apk\release\app-release.apk"

$KeystorePath = "C:\Users\Laptop\abasteci-release.p12"
$GradleProperties = "C:\Users\Laptop\.gradle\gradle.properties"

$SdkPath = $env:ANDROID_HOME

if ([string]::IsNullOrWhiteSpace($SdkPath)) {
    $SdkPath = Join-Path $env:LOCALAPPDATA "Android\Sdk"
}

# ------------------------------------------------------------
# FUNÇÕES
# ------------------------------------------------------------

function Write-Step {
    param([string]$Message)

    Write-Host ""
    Write-Host "============================================================" -ForegroundColor DarkCyan
    Write-Host $Message -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor DarkCyan
}

function Stop-Build {
    param([string]$Message)

    Write-Host ""
    Write-Host "ERRO: $Message" -ForegroundColor Red
    exit 1
}

function Sync-Directory {
    param(
        [string]$Source,
        [string]$Destination
    )

    if (!(Test-Path $Source)) {
        Stop-Build "Diretório de origem não encontrado: $Source"
    }

    if (!(Test-Path $Destination)) {
        New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    }

    robocopy $Source $Destination /E /R:2 /W:2 /NFL /NDL /NJH /NJS /NP

    $RobocopyCode = $LASTEXITCODE

    if ($RobocopyCode -ge 8) {
        Stop-Build "Falha ao sincronizar: $Source"
    }
}

function Convert-IconToCompatiblePng {
    param(
        [string]$IconPath
    )

    if (!(Test-Path $IconPath)) {
        Stop-Build "Ícone não encontrado: $IconPath"
    }

    Add-Type -AssemblyName System.Drawing

    $TempPath = "$IconPath.normalizado.png"
    $Imagem = $null
    $Bitmap = $null
    $Graphics = $null

    try {
        $Imagem = [System.Drawing.Image]::FromFile($IconPath)

        $Bitmap = New-Object System.Drawing.Bitmap(
            $Imagem.Width,
            $Imagem.Height,
            [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
        )

        $Graphics = [System.Drawing.Graphics]::FromImage($Bitmap)

        $Graphics.Clear([System.Drawing.Color]::Transparent)

        $Graphics.DrawImage(
            $Imagem,
            0,
            0,
            $Imagem.Width,
            $Imagem.Height
        )

        $Bitmap.Save(
            $TempPath,
            [System.Drawing.Imaging.ImageFormat]::Png
        )
    }
    catch {
        Stop-Build "Falha ao normalizar o ícone: $($_.Exception.Message)"
    }
    finally {
        if ($Graphics) {
            $Graphics.Dispose()
        }

        if ($Bitmap) {
            $Bitmap.Dispose()
        }

        if ($Imagem) {
            $Imagem.Dispose()
        }
    }

    if (!(Test-Path $TempPath)) {
        Stop-Build "Arquivo PNG normalizado não foi gerado."
    }

    Move-Item -LiteralPath $TempPath -Destination $IconPath -Force

    Write-Host "Ícone convertido para PNG RGBA com sucesso." -ForegroundColor Green
}

# ------------------------------------------------------------
# 1. VERIFICAR ESTRUTURA
# ------------------------------------------------------------

Write-Step "ETAPA 1 - Verificando estrutura do projeto"

if (!(Test-Path $SourcePath)) {
    Stop-Build "Projeto original não encontrado."
}

if (!(Test-Path $BuildPath)) {
    Stop-Build "Diretório de compilação não encontrado."
}

if (!(Test-Path $AndroidPath)) {
    Stop-Build "Diretório Android não encontrado."
}

if (!(Test-Path (Join-Path $AndroidPath "gradlew.bat"))) {
    Stop-Build "Gradle Wrapper não encontrado."
}

Write-Host "Estrutura dos projetos validada." -ForegroundColor Green

# ------------------------------------------------------------
# 2. VERIFICAR ASSINATURA
# ------------------------------------------------------------

Write-Step "ETAPA 2 - Verificando configuração de assinatura"

if (!(Test-Path $KeystorePath)) {
    Stop-Build "Keystore de assinatura não encontrado."
}

if (!(Test-Path $GradleProperties)) {
    Stop-Build "Arquivo de propriedades do Gradle não encontrado."
}

Write-Host "Keystore e propriedades encontrados." -ForegroundColor Green

# ------------------------------------------------------------
# 3. SINCRONIZAR CÓDIGO
# ------------------------------------------------------------

Write-Step "ETAPA 3 - Sincronizando código atualizado"

Sync-Directory `
    -Source (Join-Path $SourcePath "app") `
    -Destination (Join-Path $BuildPath "app")

Sync-Directory `
    -Source (Join-Path $SourcePath "src") `
    -Destination (Join-Path $BuildPath "src")

Sync-Directory `
    -Source (Join-Path $SourcePath "assets") `
    -Destination (Join-Path $BuildPath "assets")

$AppJsonSource = Join-Path $SourcePath "app.json"

if (!(Test-Path $AppJsonSource)) {
    Stop-Build "Arquivo app.json não encontrado."
}

Copy-Item $AppJsonSource (Join-Path $BuildPath "app.json") -Force

Write-Host ""
Write-Host "Sincronizando recursos nativos dos ícones..." -ForegroundColor Cyan

$SourceAndroidRes = Join-Path $SourcePath "android\app\src\main\res"
$BuildAndroidRes = Join-Path $BuildPath "android\app\src\main\res"

if (!(Test-Path $SourceAndroidRes)) {
    Stop-Build "Recursos Android do projeto original não encontrados."
}

if (!(Test-Path $BuildAndroidRes)) {
    Stop-Build "Recursos Android da pasta de build não encontrados."
}

$LauncherIcons = Get-ChildItem $SourceAndroidRes -Recurse -File |
    Where-Object { $_.Name -like "ic_launcher*" }

if (@($LauncherIcons).Count -eq 0) {
    Stop-Build "Nenhum recurso de ícone encontrado para sincronização."
}

foreach ($Arquivo in $LauncherIcons) {
    $Relativo = $Arquivo.FullName.Substring($SourceAndroidRes.Length + 1)
    $Destino = Join-Path $BuildAndroidRes $Relativo

    $PastaDestino = Split-Path $Destino -Parent
    New-Item -ItemType Directory -Path $PastaDestino -Force | Out-Null

    Copy-Item $Arquivo.FullName $Destino -Force
}

Write-Host "$($LauncherIcons.Count) recursos de ícones sincronizados." -ForegroundColor Green

Write-Host "Código e assets sincronizados." -ForegroundColor Green

# Normalizar ícone para compatibilidade com AAPT2

Write-Host ""
Write-Host "Normalizando ícone do aplicativo..." -ForegroundColor Cyan

$IconPath = Join-Path $BuildPath "assets\icon.png"

Convert-IconToCompatiblePng -IconPath $IconPath

Write-Host "Ícone preparado para compilação Android." -ForegroundColor Green

# ------------------------------------------------------------
# 4. VERIFICAR CORREÇÃO NATIVA
# ------------------------------------------------------------

Write-Step "ETAPA 4 - Verificando correção nativa do Worklets"

$WorkletsFile = Join-Path $BuildPath "node_modules\expo-modules-core\android\cmake\worklets.cmake"

if (!(Test-Path $WorkletsFile)) {
    Stop-Build "Arquivo worklets.cmake não encontrado. Verifique as dependências."
}

$WorkletsPatch = Select-String `
    -Path $WorkletsFile `
    -Pattern "WORKLETS_STABLE_API_TARGET" `
    -SimpleMatch

if (!$WorkletsPatch) {
    Stop-Build "Correção nativa do Worklets ausente. Build interrompido."
}

Write-Host "Correção nativa encontrada." -ForegroundColor Green

# ------------------------------------------------------------
# 5. LIMPAR BUILD ANTERIOR
# ------------------------------------------------------------

Write-Step "ETAPA 5 - Limpando compilação anterior"

Set-Location $AndroidPath

& .\gradlew.bat clean

if ($LASTEXITCODE -ne 0) {
    Stop-Build "Falha durante a limpeza do Gradle."
}

Write-Host "Limpeza concluída." -ForegroundColor Green

# ------------------------------------------------------------
# 6. GERAR APK RELEASE
# ------------------------------------------------------------

Write-Step "ETAPA 6 - Gerando APK Release"

& .\gradlew.bat assembleRelease --stacktrace

if ($LASTEXITCODE -ne 0) {
    Stop-Build "Falha na geração do APK Release."
}

Write-Host "Compilação concluída." -ForegroundColor Green

# ------------------------------------------------------------
# 7. VALIDAR APK
# ------------------------------------------------------------

Write-Step "ETAPA 7 - Validando arquivo APK"

if (!(Test-Path $ApkPath)) {
    Stop-Build "APK não foi encontrado no diretório esperado."
}

$Apk = Get-Item $ApkPath

if ($Apk.Length -le 0) {
    Stop-Build "APK gerado está vazio."
}

Write-Host "APK encontrado:" -ForegroundColor Green
Write-Host $Apk.FullName

# ------------------------------------------------------------
# 8. VALIDAR ASSINATURA DIGITAL
# ------------------------------------------------------------

Write-Step "ETAPA 8 - Validando assinatura digital"

$BuildToolsPath = Join-Path $SdkPath "build-tools"

if (!(Test-Path $BuildToolsPath)) {
    Stop-Build "Android SDK Build Tools não encontrado."
}

$BuildTools = Get-ChildItem $BuildToolsPath -Directory |
    Where-Object {
        $_.Name -match '^\d+(\.\d+)*$'
    } |
    Sort-Object {
        [version]$_.Name
    } -Descending |
    Select-Object -First 1

if (!$BuildTools) {
    Stop-Build "Nenhuma versão do Android Build Tools encontrada."
}

$ApkSigner = Join-Path $BuildTools.FullName "apksigner.bat"

if (!(Test-Path $ApkSigner)) {
    Stop-Build "apksigner.bat não encontrado."
}

& $ApkSigner verify --verbose --print-certs $ApkPath

if ($LASTEXITCODE -ne 0) {
    Stop-Build "Assinatura digital do APK inválida."
}

# ------------------------------------------------------------
# 9. RESULTADO FINAL
# ------------------------------------------------------------

Write-Step "BUILD FINALIZADO COM SUCESSO"

$Apk = Get-Item $ApkPath

Write-Host ""
Write-Host "APK GERADO E ASSINATURA VALIDADA" -ForegroundColor Green
Write-Host ""
Write-Host "Arquivo: $($Apk.FullName)"
Write-Host ("Tamanho: {0:N2} MB" -f ($Apk.Length / 1MB))
Write-Host "Data: $($Apk.LastWriteTime)"
Write-Host ""

Write-Host "Processo concluído com sucesso." -ForegroundColor Green

Set-Location $SourcePath