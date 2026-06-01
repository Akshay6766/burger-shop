# Run from project root after Git is installed.
# Usage: .\scripts\git-push.ps1 -RemoteUrl "https://github.com/YOU/burger-shop.git"

param(
  [Parameter(Mandatory = $true)]
  [string]$RemoteUrl,
  [string]$Branch = "main"
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Error "Git is not installed. Install from https://git-scm.com/download/win then re-run this script."
}

if (-not (Test-Path .git)) {
  git init -b $Branch
}

git add -A
$status = git status --porcelain
if ($status) {
  git commit -m "Burger Shop POS: React frontend, Go API, admin sales dashboard"
}

$remotes = git remote
if ($remotes -notcontains "origin") {
  git remote add origin $RemoteUrl
} else {
  git remote set-url origin $RemoteUrl
}

git push -u origin $Branch
Write-Host "Pushed to $RemoteUrl ($Branch)"
