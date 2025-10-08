# Quick CORS fix - Try this bucket format
Write-Host "Applying CORS to oms-for-brgy.appspot.com bucket..." -ForegroundColor Cyan
gsutil cors set cors.json gs://oms-for-brgy.appspot.com

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "SUCCESS!" -ForegroundColor Green
    Write-Host "Wait 1-2 minutes, then refresh your app and try uploading again." -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "Failed. Let's check available buckets:" -ForegroundColor Red
    gsutil ls -p oms-for-brgy
}
