$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

if (-not (Test-Path -LiteralPath '.venv\Scripts\python.exe')) {
    python -m venv .venv
}

& .\.venv\Scripts\python.exe -m pip install pyinstaller
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

& .\.venv\Scripts\python.exe -m PyInstaller `
    --noconfirm --clean --onefile --windowed `
    --name Shelfspace `
    --distpath release `
    --add-data "index.html;." `
    --add-data "app.js;." `
    --add-data "model.js;." `
    --add-data "style.css;." `
    launcher.py
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$exePath = Join-Path $PSScriptRoot 'release\Shelfspace.exe'
$check = Start-Process -FilePath $exePath -ArgumentList '--gui-test' -Wait -PassThru -WindowStyle Hidden
if ($check.ExitCode -ne 0) { throw "Executable self-test failed with exit code $($check.ExitCode)." }

Compress-Archive -LiteralPath @($exePath, (Join-Path $PSScriptRoot 'WINDOWS-README.txt')) `
    -DestinationPath (Join-Path $PSScriptRoot 'release\Shelfspace-Windows.zip') -Force

New-Item -ItemType Directory -Path (Join-Path $PSScriptRoot 'downloads') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'release\Shelfspace-Windows.zip') `
    -Destination (Join-Path $PSScriptRoot 'downloads\Shelfspace-Windows.zip') -Force

Write-Host 'Built release\Shelfspace.exe and downloads\Shelfspace-Windows.zip'
