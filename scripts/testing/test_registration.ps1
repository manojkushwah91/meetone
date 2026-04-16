# Test registration API
$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    fullName = "Test User"
    email = "test@example.com"
    password = "password123"
    phoneNumber = "1234567890"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/register" -Method POST -Headers $headers -Body $body -ErrorAction Stop
    Write-Host "Success: $response"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Error Status: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
