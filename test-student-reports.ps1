# Test Student Reports API
$loginBody = @{
    email = "student1@eduguide.com"
    password = "password"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

Write-Host "Login successful!"
Write-Host "Token obtained: $($token.Substring(0, 20))..."

# Get student reports
$headers = @{
    Authorization = "Bearer $token"
}

$studentReports = Invoke-RestMethod -Uri "http://localhost:5000/api/admin/reports/student" -Method Get -Headers $headers

Write-Host "Student Reports Count: $($studentReports.reports.Count)"

if ($studentReports.reports.Count -gt 0) {
    Write-Host "Reports:"
    $studentReports.reports | ForEach-Object {
        Write-Host "  - Title: $($_.title), Status: $($_.status)"
    }
}

Write-Host "=== Test Complete! ==="
