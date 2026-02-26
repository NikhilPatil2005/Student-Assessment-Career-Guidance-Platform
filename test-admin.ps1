# Test Admin Login and Reports API
$body = @{
    email = "admin@eduguide.com"
    password = "password"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
    $token = $loginResponse.token
    
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Token obtained: $($token.Substring(0, 20))..."
    
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    
    Write-Host "`nFetching stats..." -ForegroundColor Cyan
    $statsResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/reports/stats" -Method Get -Headers $headers
    Write-Host "Stats:" -ForegroundColor Yellow
    Write-Host "  Total Students: $($statsResponse.stats.totalStudents)"
    Write-Host "  Total Teachers: $($statsResponse.stats.totalTeachers)"
    Write-Host "  Pending Reports: $($statsResponse.stats.pendingReports)"
    Write-Host "  Approved Reports: $($statsResponse.stats.approvedReports)"
    Write-Host "  Rejected Reports: $($statsResponse.stats.rejectedReports)"
    
    Write-Host "`nFetching pending reports..." -ForegroundColor Cyan
    $pendingResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/reports/by-status/SENT_TO_TEACHER" -Method Get -Headers $headers
    Write-Host "Pending Reports: $($pendingResponse.reports.Count)"
    
    Write-Host "Fetching approved reports..." -ForegroundColor Cyan
    $approvedResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/reports/by-status/APPROVED" -Method Get -Headers $headers
    Write-Host "Approved Reports: $($approvedResponse.reports.Count)"
    
    Write-Host "Fetching rejected reports..." -ForegroundColor Cyan
    $rejectedResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/reports/by-status/REJECTED" -Method Get -Headers $headers
    Write-Host "Rejected Reports: $($rejectedResponse.reports.Count)"
    
    Write-Host "`n=== API Test Complete! ===" -ForegroundColor Green
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}
