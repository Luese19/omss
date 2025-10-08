# Script to apply CORS configuration to Firebase Storage
# Run this AFTER installing Google Cloud SDK and reopening terminal

Write-Host "=== Firebase Storage CORS Configuration Script ===" -ForegroundColor Cyan
Write-Host ""

# Check if gsutil is available
$gsutilExists = $false
try {
    $null = Get-Command gsutil -ErrorAction Stop
    $gsutilExists = $true
    Write-Host "Success: Google Cloud SDK detected" -ForegroundColor Green
}
catch {
    Write-Host "Error: Google Cloud SDK not found. Please:" -ForegroundColor Red
    Write-Host "  1. Install from: https://cloud.google.com/sdk/docs/install" -ForegroundColor Yellow
    Write-Host "  2. Close and reopen PowerShell" -ForegroundColor Yellow
    Write-Host "  3. Run this script again" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Step 1: Authenticating with Google Cloud..." -ForegroundColor Cyan
gcloud auth login

Write-Host ""
Write-Host "Step 2: Setting project..." -ForegroundColor Cyan
gcloud config set project oms-for-brgy

Write-Host ""
Write-Host "Step 3: Listing available buckets..." -ForegroundColor Cyan
$bucketsOutput = gsutil ls -p oms-for-brgy 2>&1
Write-Host $bucketsOutput

Write-Host ""
Write-Host "Step 4: Applying CORS configuration..." -ForegroundColor Cyan
$corsFile = Join-Path $PSScriptRoot "cors.json"

if (-not (Test-Path $corsFile)) {
    Write-Host "CORS file not found: $corsFile" -ForegroundColor Red
    exit 1
}

# Try different bucket name formats
$bucketFormats = @(
    "gs://oms-for-brgy.appspot.com",
    "gs://oms-for-brgy.firebasestorage.app"
)

$success = $false
foreach ($bucket in $bucketFormats) {
    Write-Host "Trying bucket: $bucket" -ForegroundColor Yellow
    gsutil cors set $corsFile $bucket 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "SUCCESS! CORS configuration applied to $bucket" -ForegroundColor Green
        $success = $true
        break
    }
}

if (-not $success) {
    Write-Host ""
    Write-Host "Failed to apply CORS configuration to any bucket" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please manually check your bucket name:" -ForegroundColor Yellow
    Write-Host "  1. Go to: https://console.firebase.google.com/" -ForegroundColor Cyan
    Write-Host "  2. Select project: oms-for-brgy" -ForegroundColor Cyan
    Write-Host "  3. Click Storage" -ForegroundColor Cyan
    Write-Host "  4. Note the exact bucket name" -ForegroundColor Cyan
    Write-Host "  5. Run: gsutil cors set cors.json gs://YOUR-EXACT-BUCKET-NAME" -ForegroundColor Cyan
}
else {
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Wait 1-2 minutes for changes to propagate" -ForegroundColor Yellow
    Write-Host "  2. Refresh your app at http://localhost:3002" -ForegroundColor Yellow
    Write-Host "  3. Try uploading a file again" -ForegroundColor Yellow
}
