# Push ScamGuard workspace to GitHub
# Usage: run this in PowerShell from the project root (e:\ScamGuard)

# Check git installation
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Error "Git is not installed or not in PATH. Install Git from https://git-scm.com/download/win and retry.";
  exit 1
}

# Ensure we're in the repo root
Write-Host "Current directory: $(Get-Location)"

# Initialize repo if needed
if (-not (git rev-parse --is-inside-work-tree 2>$null)) {
  git init
  Write-Host "Initialized new git repository"
}

git add .
if (-not (git diff --cached --quiet)) {
  git commit -m "Initial commit from ScamGuard workspace" -q
  Write-Host "Committed changes"
} else {
  Write-Host "No changes to commit"
}

# Add remote if missing
$remoteUrl = 'https://github.com/Suyaa04/ScamGuard.git'
try {
  $existing = git remote get-url origin 2>$null
  if ($LASTEXITCODE -eq 0) {
    Write-Host "Remote 'origin' exists at: $existing"
  } else {
    git remote add origin $remoteUrl
    Write-Host "Added remote origin -> $remoteUrl"
  }
} catch {
  git remote add origin $remoteUrl
  Write-Host "Added remote origin -> $remoteUrl"
}

# Ensure branch name is main
git branch -M main

# Push (may ask for credentials or use credential manager)
git push -u origin main

Write-Host "Push complete (check remote repo to confirm)."
