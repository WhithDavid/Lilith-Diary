# Optional regeneration of the included WAVs. Requires Windows .NET Framework and Microsoft Yaoyao.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$runtime=(Get-ChildItem "$env:windir\Microsoft.Net\assembly\GAC_MSIL\System.Runtime.WindowsRuntime\*\System.Runtime.WindowsRuntime.dll" |Select-Object -First 1).FullName
$meta=Join-Path $env:windir 'System32\WinMetadata'
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo "/r:$env:windir\Microsoft.NET\Framework64\v4.0.30319\System.Runtime.dll" /out:checks\VoiceMaker.exe "/r:$runtime" /r:System.Web.Extensions.dll "/r:$meta\Windows.Foundation.winmd" "/r:$meta\Windows.Storage.winmd" "/r:$meta\Windows.Media.winmd" VoiceMaker.cs
if ($LASTEXITCODE -eq 0){& .\checks\VoiceMaker.exe}
