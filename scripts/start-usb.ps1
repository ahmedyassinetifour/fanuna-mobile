$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
& adb reverse tcp:3000 tcp:3000
if ($LASTEXITCODE -ne 0) { throw 'Connect and authorize your Android phone with USB debugging enabled.' }
& adb reverse tcp:8081 tcp:8081
if ($LASTEXITCODE -ne 0) { throw 'Could not forward the Expo development port.' }
& npx.cmd expo start --localhost --android
