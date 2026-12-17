$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$nginx = Join-Path $root 'tools\runtime\nginx-1.28.0\nginx.exe'

if (-not (Test-Path -LiteralPath $nginx)) {
    Write-Output 'Khong tim thay nginx.exe.'
    exit 1
}

# Ask the Block2 master process to stop its worker(s) gracefully. Do not stop other local instances.
$running = Get-CimInstance Win32_Process -Filter "Name = 'nginx.exe'" |
    Where-Object { $_.ExecutablePath -eq $nginx -and $_.CommandLine -match 'server[\\/]+nginx\.conf' }
if ($running) {
    & $nginx -p "$root/" -c 'server/nginx.conf' -s quit
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Output 'Da gui lenh dung Nginx Block2.'
} else {
    Write-Output 'Nginx Block2 khong chay.'
}
