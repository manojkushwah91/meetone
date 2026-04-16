# Test session management functionality
$token = Get-Content "jwt_token.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Write-Host "Testing session management..."

# Test creating a session (will need a companion ID first)
$sessionBody = @{
    companionId = 1  # This will likely fail since we don't have companions yet
    startTime = "2026-04-17T10:00:00"
    endTime = "2026-04-17T12:00:00"
    location = "Central Park, New York"
    notes = "Meet for coffee and walk"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/sessions" -Method POST -Headers $headers -Body $sessionBody -ErrorAction Stop
    Write-Host "Session creation successful"
    Write-Host "Session: $($response | ConvertTo-Json -Depth 3)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Session creation error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test getting user sessions
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/sessions/user" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "User sessions retrieval successful"
    Write-Host "Number of sessions: $($response.Count)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "User sessions error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
