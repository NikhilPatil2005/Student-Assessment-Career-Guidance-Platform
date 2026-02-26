# Test Student Reports API
$loginBody = @{
    email = "student@eduguide.com"
    password = "password"
} | ConvertTo-Json

Write-Host "Logging in as student..."

$loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

if (-not $token) {
    Write-Host "Login failed!"
    exit 1
}

Write-Host "Login successful!"
Write-Host "Token: $($token.Substring(0, 30))..."

# Get student reports
$headers = @{
    Authorization = "Bearer $token"
}

$studentReports = Invoke-RestMethod -Uri "http://localhost:5000/api/admin/reports/student" -Method Get -Headers $headers

Write-Host "Student Reports Count: $($studentReports.reports.Count)"

if ($studentReports.reports.Count -gt 0) {
    Write-Host "Reports:"
    $studentReports.reports | ForEach-Object {
        Write-Host "  - Title: $($_.title)"
        Write-Host "    Status: $($_.status)"
        Write-Host "    sentToStudentAt: $($_.sentToStudentAt)"
    }
}

# Also check all reports as admin to see what's in DB
Write-Host "`n=== Checking all reports as admin ==="

$adminLogin = @{
    email = "admin@eduguide.com"
    password = "password"
} | ConvertTo-Json

$adminResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $adminLogin -ContentType "application/json"
$adminToken = $adminResponse.token

$adminHeaders = @{
    Authorization = "Bearer $adminToken"
}

$allReports = Invoke-RestMethod -Uri "http://localhost:5000/api/admin/reports" -Method Get -Headers $adminHeaders

Write-Host "All Reports in DB: $($allReports.reports.Count)"
$allReports.reports | ForEach-Object {
    Write-Host "  - Title: $($_.title)"
    Write-Host "    Status: $($_.status)"
    Write-Host "    studentIds: $($_.studentIds)"
    Write-Host "    sentToStudentAt: $($_.sentToStudentAt)"
}

Write-Host "`n=== Test Complete! ==="
