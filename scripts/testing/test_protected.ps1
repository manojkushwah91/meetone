# Test JWT authentication on protected endpoints
$token = Get-Content "jwt_token.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

# Test accessing a protected endpoint (we'll need to check what endpoints require authentication)
try {
    # Let's try to access user profile or similar protected endpoint
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/me" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "Protected endpoint access successful"
    Write-Host "User data: $response"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Error Status: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
    Write-Host "Note: This endpoint might not exist - let's test other endpoints"
}

# Test accessing wallet endpoint (should be protected)
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/wallet" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "Wallet endpoint access successful"
    Write-Host "Wallet data: $response"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Wallet endpoint error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
