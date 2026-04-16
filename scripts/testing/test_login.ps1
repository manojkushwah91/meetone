# Test login API
$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/login" -Method POST -Headers $headers -Body $body -ErrorAction Stop
    Write-Host "Login Success: Token generated successfully"
    Write-Host "Token: $($response.token)"
    Write-Host "User ID: $($response.userId)"
    Write-Host "Email: $($response.email)"
    Write-Host "Full Name: $($response.fullName)"
    Write-Host "Role: $($response.role)"
    
    # Save token for further tests
    $response.token | Out-File -FilePath "jwt_token.txt" -Encoding UTF8
    Write-Host "Token saved to jwt_token.txt"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Error Status: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
