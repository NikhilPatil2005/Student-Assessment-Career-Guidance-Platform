# Test Parent Reports API
$loginBody = @{
    email = "parent@eduguide.com"
    password = "password"
} | ConvertTo-Json

Write-Host "Logging in as parent..."

$loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token

if (-not $token) {
    Write-Host "Login failed!"
    exit 1
}

Write-Host "Login successful!"
Write-Host "Token: $($token.Substring(0, 30))..."

# Get parent reports
$headers = @{
    Authorization = "Bearer $token"
}

$parentReports = Invoke-RestMethod -Uri "http://localhost:5000/api/admin/reports/parent" -Method Get -Headers $headers

Write-Host "Parent Reports Count: $($parentReports.reports.Count)"

if ($parentReports.reports.Count -gt 0) {
    Write-Host "Reports:"
    $parentReports.reports | ForEach-Object {
        Write-Host "  - Title: $($_.title)"
        Write-Host "    Status: $($_.status)"
        Write-Host "    sentToParentAt: $($_.sentToParentAt)"
    }
}

Write-Host "`n=== Test Complete! ==="
