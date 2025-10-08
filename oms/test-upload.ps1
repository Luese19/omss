# Quick Upload Test Script
# Tests if file upload is working

Write-Host "=== File Upload Test ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Backend Health
Write-Host "Test 1: Checking backend health..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3005/api/health" -Method GET
    if ($health.status -eq "OK") {
        Write-Host "✅ Backend is running" -ForegroundColor Green
    } else {
        Write-Host "❌ Backend returned unexpected response" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Backend is not accessible. Please start it with: cd D:\OMS\backend && npm start" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 2: Create a test file
Write-Host "Test 2: Creating test file..." -ForegroundColor Yellow
$testDir = "D:\OMS\test-uploads"
if (!(Test-Path $testDir)) {
    New-Item -ItemType Directory -Path $testDir | Out-Null
}

$testFile = Join-Path $testDir "test-upload.txt"
"This is a test file for upload verification" | Out-File -FilePath $testFile -Encoding UTF8
Write-Host "✅ Test file created: $testFile" -ForegroundColor Green

Write-Host ""

# Test 3: Upload test file
Write-Host "Test 3: Uploading test file to backend..." -ForegroundColor Yellow
try {
    $uri = "http://localhost:3005/api/upload"
    
    # Create multipart form data manually
    $boundary = [System.Guid]::NewGuid().ToString()
    $fileName = Split-Path $testFile -Leaf
    $fileBytes = [System.IO.File]::ReadAllBytes($testFile)
    
    $bodyLines = @(
        "--$boundary",
        "Content-Disposition: form-data; name=`"file`"; filename=`"$fileName`"",
        "Content-Type: text/plain",
        "",
        [System.Text.Encoding]::UTF8.GetString($fileBytes),
        "--$boundary",
        "Content-Disposition: form-data; name=`"userId`"",
        "",
        "test-user",
        "--$boundary--"
    )
    
    $body = $bodyLines -join "`r`n"
    
    $response = Invoke-RestMethod -Uri $uri -Method Post -Body $body -ContentType "multipart/form-data; boundary=$boundary"
    
    if ($response.success) {
        Write-Host "✅ Upload successful!" -ForegroundColor Green
        Write-Host "   File URL: $($response.file.url)" -ForegroundColor Gray
        Write-Host "   File Path: $($response.file.path)" -ForegroundColor Gray
        Write-Host "   File Name: $($response.file.name)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Upload failed" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Upload error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Check backend logs for details" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test 4: Verify file exists
Write-Host "Test 4: Verifying file was saved..." -ForegroundColor Yellow
$uploadedFiles = Get-ChildItem "D:\OMS\backend\uploads\documents" -Filter "*test-upload.txt"
if ($uploadedFiles.Count -gt 0) {
    Write-Host "✅ File found in uploads folder" -ForegroundColor Green
    Write-Host "   Files: $($uploadedFiles.Count)" -ForegroundColor Gray
    foreach ($file in $uploadedFiles) {
        Write-Host "   - $($file.Name)" -ForegroundColor Gray
    }
} else {
    Write-Host "❌ File not found in uploads folder" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "If all tests passed, try uploading through the web interface." -ForegroundColor Yellow
Write-Host "If upload still fails:" -ForegroundColor Yellow
Write-Host "  1. Open browser DevTools (F12)" -ForegroundColor Cyan
Write-Host "  2. Go to Console tab" -ForegroundColor Cyan
Write-Host "  3. Try uploading a file" -ForegroundColor Cyan
Write-Host "  4. Share the error message" -ForegroundColor Cyan
