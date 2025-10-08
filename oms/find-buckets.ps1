# Find Google Cloud SDK and list buckets
Write-Host "Locating Google Cloud SDK..." -ForegroundColor Cyan

# Common installation paths
$possiblePaths = @(
    "$env:LOCALAPPDATA\Google\Cloud SDK\google-cloud-sdk\bin",
    "$env:ProgramFiles\Google\Cloud SDK\google-cloud-sdk\bin",
    "$env:ProgramFiles(x86)\Google\Cloud SDK\google-cloud-sdk\bin",
    "$env:USERPROFILE\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin"
)

$gsutilPath = $null
foreach ($path in $possiblePaths) {
    if (Test-Path (Join-Path $path "gsutil.cmd")) {
        $gsutilPath = $path
        break
    }
}

if ($gsutilPath) {
    Write-Host "Found Google Cloud SDK at: $gsutilPath" -ForegroundColor Green
    $env:PATH = "$gsutilPath;$env:PATH"
    
    Write-Host ""
    Write-Host "Listing buckets for project oms-for-brgy..." -ForegroundColor Cyan
    & "$gsutilPath\gsutil.cmd" ls -p oms-for-brgy
    
    Write-Host ""
    Write-Host "Copy the exact bucket name from above (including gs://) and run:" -ForegroundColor Yellow
    Write-Host "  gsutil cors set cors.json gs://YOUR-EXACT-BUCKET-NAME" -ForegroundColor Cyan
} else {
    Write-Host "Google Cloud SDK not found in common locations" -ForegroundColor Red
    Write-Host "Please ensure it's installed and run this in a fresh PowerShell window" -ForegroundColor Yellow
}
