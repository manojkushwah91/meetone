# Test complete session booking with all required fields
$token = Get-Content "jwt_token.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Write-Host "Testing complete session booking with Sarah Johnson..."

# Create a complete session booking with all required fields
$sessionBody = @{
    companionId = 9
    startTime = "2026-04-17T10:00:00"
    endTime = "2026-04-17T12:00:00"
    location = "Central Park, New York"
    venueName = "Central Park Cafe"
    venueAddress = "5th Avenue & 59th Street, New York, NY 10019"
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
    Write-Host "  Venue: $($response.venueName)"
    Write-Host "  Address: $($response.venueAddress)"
    Write-Host "  Status: $($response.status)"
    Write-Host "  Total Amount: $($response.totalAmount)"
    
    # Save session ID for messaging test
    $response.id | Out-File -FilePath "session_id.txt" -Encoding UTF8
    Write-Host "Session ID saved for messaging test"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Session booking error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test getting user sessions after booking
Write-Host "`nTesting user sessions after booking..."
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/sessions/user" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "User sessions retrieved successfully"
    Write-Host "Number of sessions: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "Booked session: $($response[0] | ConvertTo-Json -Depth 3)"
    }
} catch {
    Write-Host "User sessions error: $($_.Exception.Response.StatusCode)"
}
