# Test complete companion registration and profile creation workflow
$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "Testing complete companion registration workflow..."

# Register a new user as companion with full details
$companionUserBody = @{
    fullName = "Sarah Johnson"
    email = "sarah.johnson@example.com"
    password = "password123"
    phoneNumber = "5551234567"
    role = "COMPANION"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/register" -Method POST -Headers $headers -Body $companionUserBody -ErrorAction Stop
    Write-Host "Companion user registration successful"
    Write-Host "User ID: $($response.userId)"
    Write-Host "Email: $($response.email)"
    Write-Host "Role: $($response.role)"
    
    # Save companion token
    $response.token | Out-File -FilePath "sarah_token.txt" -Encoding UTF8
    Write-Host "Companion token saved"
} catch {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $reader.BaseStream.Position = 0
    $errorBody = $reader.ReadToEnd()
    Write-Host "Companion registration error: $($_.Exception.Response.StatusCode)"
    Write-Host "Error Body: $errorBody"
}

# Now test companions list to see if the companion profile was created
Write-Host "`nTesting companions list after Sarah's registration..."
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/companions" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "Companion listing successful"
    Write-Host "Number of companions: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "Companion details:"
        for ($i = 0; $i -lt $response.Count; $i++) {
            Write-Host "  Companion $($i+1):"
            Write-Host "    ID: $($response[$i].id)"
            Write-Host "    Name: $($response[$i].name)"
            Write-Host "    Bio: $($response[$i].bio)"
            Write-Host "    Age: $($response[$i].age)"
            Write-Host "    Rate: $($response[$i].rate)"
            Write-Host "    Tags: $($response[$i].tags -join ', ')"
            Write-Host "    Available: $($response[$i].isAvailable)"
            Write-Host "    Rating: $($response[$i].rating)"
            Write-Host ""
        }
    }
} catch {
    Write-Host "Companion listing error: $($_.Exception.Response.StatusCode)"
}
