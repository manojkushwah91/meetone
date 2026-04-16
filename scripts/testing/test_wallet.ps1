# Test wallet functionality with JWT authentication
$token = Get-Content "jwt_token.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Write-Host "Testing wallet endpoint with JWT authentication..."

# Test getting wallet
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/wallet" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "Wallet endpoint access successful"
    Write-Host "Wallet data:"
    Write-Host "  Balance: $($response.balance)"
    Write-Host "  User ID: $($response.userId)"
    Write-Host "  Wallet ID: $($response.id)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Wallet endpoint error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test adding balance to wallet
Write-Host "`nTesting adding balance to wallet..."
$addBalanceBody = @{
    amount = 100.00
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/wallet/add" -Method POST -Headers $headers -Body $addBalanceBody -ErrorAction Stop
    Write-Host "Balance added successfully"
    Write-Host "New balance: $($response.balance)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Add balance error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
