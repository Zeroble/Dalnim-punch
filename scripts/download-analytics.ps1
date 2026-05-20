param(
  [string]$HostName = "168.107.61.208",
  [string]$User = "ubuntu",
  [string]$KeyPath = "$env:USERPROFILE\.ssh\ssh-key-2026-04-28.key",
  [string]$RemotePath = "/var/lib/dalnim-game/analytics-events.ndjson",
  [string]$OutputDir = "logs",
  [string]$OutputFile = "",
  [int]$TailLines = 0
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$remote = "$User@$HostName"
$sshOptions = @(
  "-i", $KeyPath,
  "-o", "BatchMode=yes",
  "-o", "StrictHostKeyChecking=accept-new",
  "-o", "ConnectTimeout=30",
  "-o", "ConnectionAttempts=1",
  "-o", "ServerAliveInterval=30",
  "-o", "ServerAliveCountMax=4"
)

function Write-Step {
  param([string]$Message)
  Write-Host "==> $Message"
}

function Invoke-CheckedSsh {
  param([string]$Command)

  ssh @sshOptions $remote $Command
  if ($LASTEXITCODE -ne 0) {
    throw "Remote SSH command failed with exit code ${LASTEXITCODE}: $Command"
  }
}

function Get-Timestamp {
  return (Get-Date).ToString("yyyyMMdd-HHmmss")
}

Push-Location $root
try {
  $resolvedOutputDir = Resolve-Path -LiteralPath $OutputDir -ErrorAction SilentlyContinue
  if (-not $resolvedOutputDir) {
    New-Item -ItemType Directory -Path $OutputDir | Out-Null
    $resolvedOutputDir = Resolve-Path -LiteralPath $OutputDir
  }

  if ([string]::IsNullOrWhiteSpace($OutputFile)) {
    $suffix = if ($TailLines -gt 0) { "tail-${TailLines}" } else { "full" }
    $OutputFile = "analytics-events-$(Get-Timestamp)-${suffix}.ndjson"
  }

  $outputPath = Join-Path $resolvedOutputDir.Path $OutputFile

  Write-Step "Checking SSH access to $remote"
  Invoke-CheckedSsh "echo ssh-ok >/dev/null"

  Write-Step "Checking remote analytics log at $RemotePath"
  Invoke-CheckedSsh "test -f '$RemotePath'"

  if ($TailLines -gt 0) {
    Write-Step "Downloading last $TailLines lines to $outputPath"
    $content = ssh @sshOptions $remote "tail -n $TailLines '$RemotePath'"
    if ($LASTEXITCODE -ne 0) {
      throw "Remote tail failed with exit code ${LASTEXITCODE}."
    }

    $content | Set-Content -LiteralPath $outputPath -Encoding utf8
  } else {
    Write-Step "Downloading full analytics log to $outputPath"
    scp @sshOptions "${remote}:${RemotePath}" $outputPath
    if ($LASTEXITCODE -ne 0) {
      throw "SCP download failed with exit code ${LASTEXITCODE}."
    }
  }

  Write-Host "Downloaded analytics log to $outputPath"
}
finally {
  Pop-Location
}
