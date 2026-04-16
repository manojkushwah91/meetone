# Test complete messaging system with real session
$token = Get-Content "jwt_token.txt" -Raw
$sessionId = Get-Content "session_id.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Write-Host "Testing messaging system with Session ID: $sessionId"

# Send a message to Sarah (companion) about the booked session
$messageBody = @{
    sessionId = [int]$sessionId
    content = "Hi Sarah! I'm looking forward to our meeting at Central Park Cafe on Thursday. Should I bring anything specific?"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/messages" -Method POST -Headers $headers -Body $messageBody -ErrorAction Stop
    Write-Host "Message sent successfully!"
    Write-Host "Message details:"
    Write-Host "  ID: $($response.id)"
    Write-Host "  Session ID: $($response.sessionId)"
    Write-Host "  Content: $($response.content)"
    Write-Host "  Timestamp: $($response.timestamp)"
    Write-Host "  Sender ID: $($response.senderId)"
    Write-Host "  Receiver ID: $($response.receiverId)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Message sending error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test getting user messages
Write-Host "`nTesting user messages retrieval..."
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/messages" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "User messages retrieved successfully"
    Write-Host "Number of messages: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "Recent messages:"
        for ($i = 0; $i -lt $response.Count; $i++) {
            Write-Host "  Message $($i+1):"
            Write-Host "    Content: $($response[$i].content)"
            Write-Host "    Session ID: $($response[$i].sessionId)"
            Write-Host "    Timestamp: $($response[$i].timestamp)"
            Write-Host "    Sender: $($response[$i].senderId)"
            Write-Host "    Receiver: $($response[$i].receiverId)"
            Write-Host ""
        }
    }
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "User messages error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
