$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$nginx = Join-Path $root 'tools\runtime\nginx-1.28.0\nginx.exe'
$config = 'server/nginx.conf'

if (-not (Test-Path -LiteralPath $nginx)) {
    Write-Output 'Chua co nginx.exe. Chay scripts\setup-nginx.ps1 (can Internet).'
    exit 1
}

New-Item -ItemType Directory -Force -Path 'logs','server\logs','.work','.work/nginx-temp' | Out-Null

# An already-running instance does not need to be started twice.
$running = Get-CimInstance Win32_Process -Filter "Name = 'nginx.exe'" |
    Where-Object { $_.ExecutablePath -eq $nginx -and $_.CommandLine -match 'server[\\/]+nginx\.conf' }
if ($running) {
    Write-Output 'Nginx Block2 da chay. Mo http://127.0.0.1:8080/ hoac chay scripts\stop-nginx.ps1 de dung.'
    exit 0
}

# Validate the configuration before creating a process.
& $nginx -p "$root/" -c $config -t
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Use the normal Nginx binary; -g daemon off prevents the PowerShell launcher from waiting.
Start-Process -FilePath $nginx -ArgumentList @('-p', "`"$root/`"", '-g', '"daemon off;"', '-c', $config) -WorkingDirectory $root -WindowStyle Hidden -PassThru | Out-Null

Start-Sleep -Milliseconds 900
$health = $null
try { $health = Invoke-WebRequest -Uri 'http://127.0.0.1:8080/' -UseBasicParsing } catch { Write-Output 'Chua ket noi duoc. Kiem tra logs\block2-error.log.'; exit 1 }
if ($health.StatusCode -eq 200) {
    Write-Output 'Nginx Block2 dang chay tai http://127.0.0.1:8080/'
    Write-Output 'Document root: site/. Config: server/nginx.conf. Stop: scripts\stop-nginx.ps1'
} else {
    Write-Output 'Nginx da duoc khoi dong nhung trang chua tra ve 200. Xem logs\block2-error.log.'
    exit 1
}
