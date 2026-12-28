# ============================================================
# Abastecí - Instalação do APK via USB
# Compatível com Windows PowerShell 5.1
# ============================================================

$ErrorActionPreference = "Stop"

$ApkPath = "C:\AbasteciBuild\android\app\build\outputs\apk\release\app-release.apk"

$SdkPath = $env:ANDROID_HOME

if ([string]::IsNullOrWhiteSpace($SdkPath)) {
    $SdkPath = Join-Path $env:LOCALAPPDATA "Android\Sdk"
}

$AdbPath = Join-Path $SdkPath "platform-tools\adb.exe"

Write-Host ""
Write-Host "============================================================" -ForegroundColor DarkCyan
Write-Host "ABASTECÍ - INSTALAÇÃO VIA USB" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor DarkCyan

# 1. Verificar APK

if (!(Test-Path $ApkPath)) {
    throw "APK não encontrado: $ApkPath"
}

# 2. Verificar ADB

if (!(Test-Path $AdbPath)) {
    throw "ADB não encontrado: $AdbPath"
}

# 3. Verificar dispositivo

Write-Host ""
Write-Host "Verificando dispositivo Android..." -ForegroundColor Cyan

& $AdbPath devices

if ($LASTEXITCODE -ne 0) {
    throw "Falha ao executar ADB."
}

$Devices = & $AdbPath devices

$ConnectedDevices = @(
    $Devices | Where-Object {
        $_ -match "^\S+\s+device$"
    }
)

if ($ConnectedDevices.Count -eq 0) {
    throw "Nenhum dispositivo autorizado encontrado. Verifique o cabo e a depuração USB."
}

if ($ConnectedDevices.Count -gt 1) {
    throw "Mais de um dispositivo conectado. Deixe apenas um conectado."
}

# 4. Instalar APK

Write-Host ""
Write-Host "Instalando Abastecí..." -ForegroundColor Cyan

& $AdbPath install -r $ApkPath

if ($LASTEXITCODE -ne 0) {
    throw "Falha durante a instalação do APK."
}

# 5. Resultado

Write-Host ""
Write-Host "============================================================" -ForegroundColor DarkCyan
Write-Host "INSTALAÇÃO CONCLUÍDA COM SUCESSO" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor DarkCyan

Write-Host "Abastecí instalado no dispositivo Android." -ForegroundColor Green