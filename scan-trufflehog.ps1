$ErrorActionPreference = "Stop"
$tool = Join-Path $env:LOCALAPPDATA "Programs\trufflehog\trufflehog.exe"
$exclude = Join-Path $PSScriptRoot "trufflehog-exclude-paths.txt"

if (-not (Test-Path $tool)) {
  throw "TruffleHog was not found at $tool. Install it or update this script's tool path."
}
if (-not (Test-Path $exclude)) {
  throw "Missing exclusion file: $exclude"
}

Write-Host "Scanning all LIBRA project files. Only node_modules is excluded."
Write-Host "A real credential in any .env file must be reported; do not bypass that result."
& $tool filesystem $PSScriptRoot --exclude-paths $exclude --fail
$scanExit = $LASTEXITCODE
if ($scanExit -eq 183) {
  Write-Host "TruffleHog found one or more secret candidates. Review and remove/rotate real credentials."
}
elseif ($scanExit -ne 0) {
  Write-Host "TruffleHog scan did not complete successfully (exit code $scanExit)."
}
else {
  Write-Host "TruffleHog completed: no findings in the scanned files."
}
exit $scanExit
