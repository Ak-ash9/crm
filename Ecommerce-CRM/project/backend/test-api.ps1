$baseUrl = "http://localhost:5000"
$apiUrl = "$baseUrl/api"

Write-Host "🧪 Testing API endpoints..." -ForegroundColor Green

# Test 1: Server connection
Write-Host "`n1. Testing server connection..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri $baseUrl -Method GET
    Write-Host "✅ Server: $($response.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Server connection failed: $_" -ForegroundColor Red
    exit 1
}

# Test 2: User signup
Write-Host "`n2. Testing user signup..." -ForegroundColor Yellow
$signupData = @{
    name = "Test Admin"
    email = "admin@test.com"
    password = "password123"
    role = "admin"
} | ConvertTo-Json

try {
    $signupResponse = Invoke-RestMethod -Uri "$apiUrl/auth/signup" -Method POST -Body $signupData -ContentType "application/json"
    Write-Host "✅ Signup successful: $($signupResponse.message)" -ForegroundColor Green
    $token = $signupResponse.token
    Write-Host "🔑 Token received: $(if($token) {'Yes'} else {'No'})" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Signup failed: $_" -ForegroundColor Red
    
    # Try to login with existing user
    Write-Host "`n   Trying to login with existing user..." -ForegroundColor Yellow
    $loginData = @{
        email = "admin@test.com"
        password = "password123"
    } | ConvertTo-Json
    
    try {
        $loginResponse = Invoke-RestMethod -Uri "$apiUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
        Write-Host "✅ Login successful: $($loginResponse.message)" -ForegroundColor Green
        $token = $loginResponse.token
        Write-Host "🔑 Token received: $(if($token) {'Yes'} else {'No'})" -ForegroundColor Cyan
    } catch {
        Write-Host "❌ Login also failed: $_" -ForegroundColor Red
        exit 1
    }
}

if (-not $token) {
    Write-Host "❌ No authentication token available" -ForegroundColor Red
    exit 1
}

# Test 3: Get users (authenticated)
Write-Host "`n3. Testing authenticated request (get users)..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $usersResponse = Invoke-RestMethod -Uri "$apiUrl/users" -Method GET -Headers $headers
    Write-Host "✅ Users retrieved: $($usersResponse.data.users.Count) users" -ForegroundColor Green
} catch {
    Write-Host "❌ Users request failed: $_" -ForegroundColor Red
}

# Test 4: Get customers
Write-Host "`n4. Testing get customers..." -ForegroundColor Yellow
try {
    $customersResponse = Invoke-RestMethod -Uri "$apiUrl/customers" -Method GET -Headers $headers
    Write-Host "✅ Customers retrieved: $($customersResponse.data.customers.Count) customers" -ForegroundColor Green
} catch {
    Write-Host "❌ Customers request failed: $_" -ForegroundColor Red
}

# Test 5: Get orders
Write-Host "`n5. Testing get orders..." -ForegroundColor Yellow
try {
    $ordersResponse = Invoke-RestMethod -Uri "$apiUrl/orders" -Method GET -Headers $headers
    Write-Host "✅ Orders retrieved: $($ordersResponse.data.orders.Count) orders" -ForegroundColor Green
} catch {
    Write-Host "❌ Orders request failed: $_" -ForegroundColor Red
}

# Test 6: Get campaigns
Write-Host "`n6. Testing get campaigns..." -ForegroundColor Yellow
try {
    $campaignsResponse = Invoke-RestMethod -Uri "$apiUrl/campaigns" -Method GET -Headers $headers
    Write-Host "✅ Campaigns retrieved: $($campaignsResponse.data.Count) campaigns" -ForegroundColor Green
} catch {
    Write-Host "❌ Campaigns request failed: $_" -ForegroundColor Red
}

# Test 7: Dashboard stats
Write-Host "`n7. Testing dashboard stats..." -ForegroundColor Yellow
try {
    $statsResponse = Invoke-RestMethod -Uri "$apiUrl/dashboard/stats" -Method GET -Headers $headers
    Write-Host "✅ Dashboard stats retrieved successfully" -ForegroundColor Green
    Write-Host "   - Total customers: $($statsResponse.data.customers.totalCustomers)" -ForegroundColor Cyan
    Write-Host "   - Total orders: $($statsResponse.data.orders.totalOrders)" -ForegroundColor Cyan
    Write-Host "   - Total campaigns: $($statsResponse.data.campaigns.totalCampaigns)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Dashboard stats failed: $_" -ForegroundColor Red
}

Write-Host "`n🎉 API testing completed!" -ForegroundColor Green
