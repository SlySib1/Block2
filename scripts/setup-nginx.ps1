$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$runtime = Join-Path $root 'tools\runtime'
$nginx = Join-Path $runtime 'nginx-1.28.0\nginx.exe'
if (Test-Path -LiteralPath $nginx) {
    Write-Output 'Nginx 1.28.0 da san sang.'
    exit 0
}
New-Item -ItemType Directory -Force -Path $runtime | Out-Null
$archive = Join-Path $runtime 'nginx-1.28.0.zip'
Invoke-WebRequest -Uri 'https://nginx.org/download/nginx-1.28.0.zip' -OutFile $archive
$hash = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash
$checksums = (Invoke-WebRequest -Uri 'https://nginx.org/download/nginx-1.28.0.zip.sha256' -UseBasicParsing).Content.ToString()
if (-not $checksums.StartsWith($hash, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'SHA256 khong khop voi nginx.org.'
}
Expand-Archive -LiteralPath $archive -DestinationPath $runtime -Force
Write-Output 'Da cai Nginx 1.28.0; SHA256 khop voi nginx.org.'
