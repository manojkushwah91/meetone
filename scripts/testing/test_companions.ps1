# Test companion functionality
$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "Testing companion listing (public endpoint)..."

# Test getting companions list (public endpoint)
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/companions" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "Companion listing successful"
    Write-Host "Number of companions: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "First companion: $($response[0] | ConvertTo-Json -Depth 3)"
    }
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Companion listing error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Test creating a companion (requires authentication)
Write-Host "`nTesting companion creation (requires authentication)..."
$token = Get-Content "jwt_token.txt" -Raw
$authHeaders = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

$companionBody = @{
    name = "Test Companion"
    age = 25
    gender = "FEMALE"
    description = "Professional companion for social events"
    hourlyRate = 50.00
    location = "New York"
    languages = @("English", "Spanish")
    services = @("Social Companion", "Event Companion")
    availability = "WEEKENDS"
} | ConvertTo-Json -Depth 10

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/companions" -Method POST -Headers $authHeaders -Body $companionBody -ErrorAction Stop
    Write-Host "Companion creation successful"
    Write-Host "Created companion: $($response | ConvertTo-Json -Depth 3)"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Companion creation error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}
