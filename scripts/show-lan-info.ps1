$port = 3000
$addresses = Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object {
    $_.IPAddress -notlike "127.*" -and
    $_.IPAddress -notlike "169.254.*" -and
    $_.PrefixOrigin -ne "WellKnown"
  } |
  Select-Object -ExpandProperty IPAddress -Unique

Write-Host "Senim Flow LAN access URLs:" -ForegroundColor Cyan

if (-not $addresses) {
  Write-Host "  No active LAN IPv4 addresses found." -ForegroundColor Yellow
  exit 0
}

foreach ($address in $addresses) {
  Write-Host ("  http://{0}:{1}" -f $address, $port) -ForegroundColor Green
}
