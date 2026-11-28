Write-Host "=========================================================="
Write-Host "   VOYAGECRAFT LOAD BALANCING VERIFICATION TEST           "
Write-Host "=========================================================="

Write-Host "`n[1] Checking Eureka Service Registry (http://localhost:8761)..."
try {
    $eureka = Invoke-RestMethod -Uri "http://localhost:8761/eureka/apps" -Headers @{ "Accept" = "application/json" } -TimeoutSec 5
    foreach ($app in $eureka.applications.application) {
        $instCount = @($app.instance).Count
        Write-Host "  Service: $($app.name) ($instCount instance(s))" -ForegroundColor Cyan
        foreach ($inst in @($app.instance)) {
            Write-Host "     -> Instance: $($inst.instanceId) (Port: $($inst.port.'$') | Status: $($inst.status))" -ForegroundColor Green
        }
    }
} catch {
    Write-Host "  Could not reach Eureka on :8761. Please ensure START-WINDOWS.bat is running." -ForegroundColor Yellow
}

Write-Host "`n[2] Testing API Gateway Round-Robin Load Balancing on Package Service..."
for ($i = 1; $i -le 6; $i++) {
    try {
        $res = Invoke-WebRequest -Uri "http://localhost:8080/api/packages" -Method Get -UseBasicParsing -TimeoutSec 5
        $port = $res.Headers["X-Service-Port"]
        $inst = $res.Headers["X-Instance-Id"]
        Write-Host "  Request #$i -> Routed to: $inst (Port: $port)" -ForegroundColor Green
    } catch {
        Write-Host "  Request #$i failed: $($_.Exception.Message)" -ForegroundColor Red
    }
    Start-Sleep -Milliseconds 400
}

Write-Host "`n=========================================================="
Write-Host "   TEST COMPLETE                                          "
Write-Host "=========================================================="
