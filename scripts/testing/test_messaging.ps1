# Test messaging functionality
$token = Get-Content "jwt_token.txt" -Raw

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Write-Host "Testing messaging functionality..."

# Test sending a message
$messageBody = @{
    receiverId = 8  # Send to the companion user we created
    content = "Hello! I'm interested in booking a session."
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/messages" -Method POST -Headers $headers -Body $messageBody -ErrorAction Stop
    Write-Host "Message sending successful"
    Write-Host "Message: $($response | ConvertTo-Json -Depth 3)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Message sending error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test getting user messages
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/messages" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "User messages retrieval successful"
    Write-Host "Number of messages: $($response.Count)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "User messages error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
