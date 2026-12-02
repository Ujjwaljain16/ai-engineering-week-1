<#
  Writes a .env into all six assignment folders.
  - Asks for the Gemini key or keys (comma-separated; the apps rotate them) and optionally the Tavily key, without echoing them.
  - Checks every Gemini key, then asks Google which models the first key can use and picks the newest stable Flash model
    (an exact "gemini-<version>-flash" id: previews, -lite and -image variants are skipped).
  - Keys are sent only to Google in a request header, never in a URL, and are never printed.

  Usage:  powershell -ExecutionPolicy Bypass -File .\setup-env.ps1
          powershell -ExecutionPolicy Bypass -File .\setup-env.ps1 -Model gemini-3.8-flash   # pin a model yourself
#>
param([string]$Model = "")

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$folders = [ordered]@{
  "01-customer-support"    = @{ Port = 3001; Tavily = $false }
  "02-interview-evaluator" = @{ Port = 3002; Tavily = $false }
  "03-career-research"     = @{ Port = 3003; Tavily = $true }
  "04-university-helpdesk" = @{ Port = 3004; Tavily = $false }
  "05-expense-assistant"   = @{ Port = 3005; Tavily = $false }
  "06-shopping-advisor"    = @{ Port = 3006; Tavily = $true }
}

function Read-Secret([string]$prompt) {
  $secure = Read-Host -Prompt $prompt -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { return ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)).Trim() }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

$geminiKey = Read-Secret "Gemini API key, or several separated by commas (input hidden)"
$geminiKeys = @($geminiKey -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ } | Select-Object -Unique)
if (-not $geminiKeys.Count) { throw "No Gemini key entered." }
$geminiKey = $geminiKeys -join ','
$tavilyKey = Read-Secret "Tavily API key for 03 and 06 (input hidden, Enter to skip)"

Write-Host "Checking $($geminiKeys.Count) Gemini key(s) and listing models..."
$list = $null
for ($i = 0; $i -lt $geminiKeys.Count; $i++) {
  try {
    $keyList = Invoke-RestMethod -Uri "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000" `
      -Headers @{ "x-goog-api-key" = $geminiKeys[$i] }
  } catch {
    throw "Google rejected key $($i + 1) (bad key, or the Generative Language API is not enabled for it). $($_.Exception.Message)"
  }
  if (-not $list) { $list = $keyList }
}

$stableFlash = @(
  $list.models |
    Where-Object { $_.name -match '^models/gemini-(\d+)(?:\.(\d+))?-flash$' -and $_.supportedGenerationMethods -contains "generateContent" } |
    ForEach-Object {
      $null = $_.name -match '^models/gemini-(\d+)(?:\.(\d+))?-flash$'
      $minor = 0
      if ($Matches[2]) { $minor = [int]$Matches[2] }
      [pscustomobject]@{ Id = $_.name -replace '^models/', ''; Major = [int]$Matches[1]; Minor = $minor }
    } |
    Sort-Object Major, Minor -Descending
)

if ($Model) {
  $available = @($list.models | ForEach-Object { $_.name -replace '^models/', '' })
  if ($available -notcontains $Model) { throw "This key cannot use '$Model'. Stable Flash models it can use: $($stableFlash.Id -join ', ')" }
} elseif ($stableFlash.Count -gt 0) {
  $Model = $stableFlash[0].Id
} else {
  throw "No stable gemini-<version>-flash model found for this key. Re-run with -Model <id>."
}
Write-Host "Stable Flash models for this key: $($stableFlash.Id -join ', ')"
Write-Host "Using: $Model" -ForegroundColor Green

$utf8NoBom = New-Object System.Text.UTF8Encoding $false   # a BOM would corrupt the first variable name for dotenv
foreach ($name in $folders.Keys) {
  $cfg = $folders[$name]
  $envPath = Join-Path $root "$name\.env"
  $lines = @("GEMINI_API_KEY=$geminiKey", "GEMINI_MODEL=$Model", "PORT=$($cfg.Port)")
  if ($cfg.Tavily) {
    $tv = $tavilyKey
    if (-not $tv -and (Test-Path $envPath)) {
      # Keep a Tavily key from an earlier run when none was typed this time.
      $old = Get-Content $envPath | Where-Object { $_ -match '^TAVILY_API_KEY=(.+)$' } | Select-Object -First 1
      if ($old) { $tv = $old.Substring("TAVILY_API_KEY=".Length) }
    }
    $lines += "TAVILY_API_KEY=$tv"
    if (-not $tv) { Write-Host "  $name`: no Tavily key yet; this one will not start until you add it." -ForegroundColor Yellow }
  }
  [IO.File]::WriteAllText($envPath, ($lines -join "`n") + "`n", $utf8NoBom)
  Write-Host "  wrote $name\.env"
}
Write-Host "Done. .env files are git-ignored; keys were not printed."
