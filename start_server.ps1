# 🎵 BeatZone Local Web Server (Pure PowerShell)
# Double-click or run this script to host the BeatZone PWA locally on http://localhost:8000
# Serving over http://localhost solves YouTube's referrer block (Error 153) and unblocks playback!

$port = 8000
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

# Dynamically resolve host LAN Wi-Fi IP to allow seamless mobile connections
$lanIp = $null
try {
    $lanIp = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } | Select-Object -First 1).IPAddress
    if ($lanIp) {
        $listener.Prefixes.Add("http://${lanIp}:${port}/")
    }
} catch {}

$Cwd = Get-Location

Clear-Host
Write-Host "==========================================================" -ForegroundColor Red
Write-Host "      🎵 BEATZONE LOCAL PREMIUM WEB SERVER 🎵" -ForegroundColor Red
Write-Host "==========================================================" -ForegroundColor Red
Write-Host "  -> Hosting from: $Cwd" -ForegroundColor Gray
Write-Host "  -> Local PC Address: http://localhost:${port}/" -ForegroundColor Green
if ($lanIp) {
    Write-Host "  -> Mobile Phone Link: http://${lanIp}:${port}/ (Connect phone to same Wi-Fi)" -ForegroundColor Green
} else {
    Write-Host "  -> Network Address: http://127.0.0.1:${port}/" -ForegroundColor Green
}
Write-Host "==========================================================" -ForegroundColor Red
Write-Host "  [Press Ctrl+C inside this terminal window to stop server]" -ForegroundColor Yellow
Write-Host ""

try {
    try {
        $listener.Start()
    } catch {
        # Non-admin fallback to localhost only
        Write-Host "  [Running in Standard Mode: Localhost active. For mobile play, run this launcher as Administrator]" -ForegroundColor Yellow
        $listener.Close()
        $listener = New-Object System.Net.HttpListener
        $listener.Prefixes.Add("http://localhost:${port}/")
        $listener.Prefixes.Add("http://127.0.0.1:${port}/")
        $listener.Start()
    }
    # Auto-open browser
    Start-Process "http://localhost:$port/"
    
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $url = $request.Url.LocalPath
        if ($url -eq "/") { $url = "/index.html" }
        $filePath = Join-Path $Cwd $url
        
        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            
            # Content type detection
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = "text/html; charset=utf-8"
            if ($ext -eq ".js") { $contentType = "application/javascript; charset=utf-8" }
            elseif ($ext -eq ".css") { $contentType = "text/css; charset=utf-8" }
            elseif ($ext -eq ".json") { $contentType = "application/json; charset=utf-8" }
            elseif ($ext -eq ".png") { $contentType = "image/png" }
            elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $contentType = "image/jpeg" }
            elseif ($ext -eq ".svg") { $contentType = "image/svg+xml" }
            elseif ($ext -eq ".ico") { $contentType = "image/x-icon" }
            
            # Satisfy CORS & YouTube embedding security
            $response.Headers.Add("Access-Control-Allow-Origin", "*")
            $response.Headers.Add("Referrer-Policy", "strict-origin-when-cross-origin")
            $response.Headers.Add("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 - File Not Found")
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    }
} catch {
    Write-Host "Server Error: $_" -ForegroundColor Red
} finally {
    $listener.Stop()
    Write-Host "Server Stopped Safely." -ForegroundColor Yellow
}
