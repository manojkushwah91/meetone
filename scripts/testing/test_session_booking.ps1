# Test complete session booking workflow with real companion
$token = Get-Content "jwt_token.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Write-Host "Testing session booking with Sarah Johnson (Companion ID: 9)..."

# First, let's add more balance to the user's wallet to pay for the session
Write-Host "`nAdding balance to user wallet..."
$addBalanceBody = @{
    amount = 200.00
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/wallet/add" -Method POST -Headers $headers -Body $addBalanceBody -ErrorAction Stop
    Write-Host "Balance added successfully. New balance: $($response.balance)"
} catch {
    Write-Host "Add balance error: $($_.Exception.Response.StatusCode)"
}

# Now create a session booking with Sarah
$sessionBody = @{
    companionId = 9
    startTime = "2026-04-17T10:00:00"
    endTime = "2026-04-17T12:00:00"
    location = "Central Park, New York"
    venueName = "Central Park Cafe"
    notes = "Meet for coffee and conversation"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/sessions" -Method POST -Headers $headers -Body $sessionBody -ErrorAction Stop
    Write-Host "Session booking successful!"
    Write-Host "Session details:"
    Write-Host "  ID: $($response.id)"
    Write-Host "  Companion ID: $($response.companionId)"
    Write-Host "  Start Time: $($response.startTime)"
    Write-Host "  End Time: $($response.endTime)"
    Write-Host "  Location: $($response.location)"
    Write-Host "  Status: $($response.status)"
    Write-Host "  Total Amount: $($response.totalAmount)"
    
    # Save session ID for messaging test
    $response.id | Out-File -FilePath "session_id.txt" -Encoding UTF8
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Session booking error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test getting user sessions
Write-Host "`nTesting user sessions retrieval..."
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/sessions/user" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "User sessions retrieved successfully"
    Write-Host "Number of sessions: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "First session: $($response[0] | ConvertTo-Json -Depth 3)"
    }
} catch {
    Write-Host "User sessions error: $($_.Exception.Response.StatusCode)"
}
