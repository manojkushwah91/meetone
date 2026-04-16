# Complete end-to-end system test
Write-Host "=== MEETONE COMPLETE SYSTEM TEST ===" -ForegroundColor Green

# Test 1: User Registration
Write-Host "`n1. Testing User Registration..." -ForegroundColor Yellow
$headers = @{
    "Content-Type" = "application/json"
}

$userBody = @{
    fullName = "Mike Wilson"
    email = "mike.wilson@example.com"
    password = "password123"
    phoneNumber = "5559876543"
    role = "USER"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/register" -Method POST -Headers $headers -Body $userBody -ErrorAction Stop
    Write-Host "  User Registration: SUCCESS"
    Write-Host "  User ID: $($response.userId)"
    $response.token | Out-File -FilePath "mike_token.txt" -Encoding UTF8
} catch {
    Write-Host "  User Registration: FAILED"
}

# Test 2: User Login
Write-Host "`n2. Testing User Login..." -ForegroundColor Yellow
$loginBody = @{
    email = "mike.wilson@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/auth/login" -Method POST -Headers $headers -Body $loginBody -ErrorAction Stop
    Write-Host "  User Login: SUCCESS"
    Write-Host "  Token Generated: YES"
} catch {
    Write-Host "  User Login: FAILED"
}

# Test 3: Wallet Operations
Write-Host "`n3. Testing Wallet Operations..." -ForegroundColor Yellow
$token = Get-Content "mike_token.txt" -Raw
$authHeaders = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

$addBalanceBody = @{
    amount = 150.00
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/wallet/add" -Method POST -Headers $authHeaders -Body $addBalanceBody -ErrorAction Stop
    Write-Host "  Add Balance: SUCCESS"
    Write-Host "  New Balance: $($response.balance)"
} catch {
    Write-Host "  Add Balance: FAILED"
}

# Test 4: Companion Listing
Write-Host "`n4. Testing Companion Listing..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/companions" -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "  Companion Listing: SUCCESS"
    Write-Host "  Available Companions: $($response.Count)"
    if ($response.Count -gt 0) {
        Write-Host "  First Companion: $($response[0].name) - Rate: $($response[0].rate)"
    }
} catch {
    Write-Host "  Companion Listing: FAILED"
}

# Test 5: Session Booking
Write-Host "`n5. Testing Session Booking..." -ForegroundColor Yellow
$sessionBody = @{
    companionId = 9  # Sarah Johnson
    startTime = "2026-04-18T14:00:00"
    endTime = "2026-04-18T16:00:00"
    location = "Times Square, New York"
    venueName = "Starbucks Reserve"
    venueAddress = "1465 Broadway, New York, NY 10036"
    notes = "Coffee and chat about travel experiences"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/sessions" -Method POST -Headers $authHeaders -Body $sessionBody -ErrorAction Stop
    Write-Host "  Session Booking: SUCCESS"
    Write-Host "  Session ID: $($response.id)"
    Write-Host "  Total Cost: $($response.totalCost)"
} catch {
    Write-Host "  Session Booking: FAILED"
}

# Test 6: Frontend Integration
Write-Host "`n6. Testing Frontend Integration..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:5175/api/companions" -Method GET -ErrorAction Stop
    Write-Host "  Frontend API Proxy: SUCCESS"
    Write-Host "  Companions via Frontend: $($response.Count)"
} catch {
    Write-Host "  Frontend API Proxy: FAILED"
}

Write-Host "`n=== SYSTEM TEST COMPLETE ===" -ForegroundColor Green
Write-Host "Backend: http://localhost:8081" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5175" -ForegroundColor Cyan
Write-Host "Database: MySQL meetone" -ForegroundColor Cyan
