# Test registering a user as companion
$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "Testing companion registration..."

# Register a new user as companion
$companionUserBody = @{
    fullName = "Companion Jane"
    email = "companion@example.com"
    password = "password123"
    phoneNumber = "9876543210"
    role = "COMPANION"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/register" -Method POST -Headers $headers -Body $companionUserBody -ErrorAction Stop
    Write-Host "Companion user registration successful"
    Write-Host "User ID: $($response.userId)"
    Write-Host "Email: $($response.email)"
    Write-Host "Role: $($response.role)"
    
    # Save companion token
    $response.token | Out-File -FilePath "companion_token.txt" -Encoding UTF8
    Write-Host "Companion token saved"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Companion registration error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Now test companions list again
Write-Host "`nTesting companions list after registration..."
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/companions" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "Companion listing successful"
    Write-Host "Number of companions: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "First companion: $($response[0] | ConvertTo-Json -Depth 3)"
    }
} catch {
    Write-Host "Companion listing error: $($_.Exception.Response.StatusCode)"
}
