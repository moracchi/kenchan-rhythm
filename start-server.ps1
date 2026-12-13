param(
    [int]$Port = 8765
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".htm"  = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".mjs"  = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".mp3"  = "audio/mpeg"
    ".wav"  = "audio/wav"
    ".ogg"  = "audio/ogg"
    ".m4a"  = "audio/mp4"
    ".woff2"= "font/woff2"
}

function Get-LanIP {
    try {
        $addrs = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
            Where-Object {
                $_.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
                -not $_.IPAddressToString.StartsWith("127.") -and
                -not $_.IPAddressToString.StartsWith("169.254.")
            }
        if ($addrs) { return $addrs[0].IPAddressToString }
    } catch {}
    return $null
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
$listener.Start()

$lanIp = Get-LanIP
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  けんちゃんミュージック Server Running!" -ForegroundColor Magenta
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  PC Browser : http://localhost:$Port/" -ForegroundColor Green
if ($lanIp) {
    Write-Host "  iPad/Phone : http://${lanIp}:$Port/  (same Wi-Fi)" -ForegroundColor Yellow
}
Write-Host "  Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host ""

try {
    while ($true) {
        if (-not $listener.Pending()) {
            Start-Sleep -Milliseconds 15
            continue
        }
        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 5000
            $client.SendTimeout = 15000
            $stream = $client.GetStream()
            $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)

            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                $client.Close()
                continue
            }

            $parts = $requestLine.Split(" ")
            $method = $parts[0]
            $rawUrl = if ($parts.Length -ge 2) { $parts[1] } else { "/" }

            $rangeHeader = $null
            while ($true) {
                $line = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($line)) { break }
                if ($line -match "^Range:\s*(.+)$") {
                    $rangeHeader = $Matches[1].Trim()
                }
            }

            $pathOnly = ($rawUrl -split "\?")[0]
            $pathOnly = [System.Uri]::UnescapeDataString($pathOnly)
            if ($pathOnly -eq "/" -or $pathOnly -eq "") { $pathOnly = "/index.html" }

            $relPath = $pathOnly.TrimStart("/").Replace("/", "\")
            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $relPath))

            if (-not $fullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $fullPath -PathType Leaf)) {
                $body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
                $hBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
                $stream.Write($hBytes, 0, $hBytes.Length)
                $stream.Write($body, 0, $body.Length)
                $stream.Flush()
                $client.Close()
                continue
            }

            $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
            $contentType = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
            $fileInfo = New-Object System.IO.FileInfo($fullPath)
            $totalLen = $fileInfo.Length

            $start = [int64]0
            $end = $totalLen - 1
            $status = "200 OK"
            $extraHeaders = "Accept-Ranges: bytes`r`n"

            if ($rangeHeader -and $rangeHeader -match "^bytes=(\d*)-(\d*)$") {
                $rStart = $Matches[1]
                $rEnd = $Matches[2]
                if ($rStart -ne "") { $start = [int64]$rStart }
                if ($rEnd -ne "") { $end = [int64]$rEnd }
                if ($end -ge $totalLen) { $end = $totalLen - 1 }
                if ($start -gt $end -or $start -lt 0) {
                    $header = "HTTP/1.1 416 Range Not Satisfiable`r`nContent-Range: bytes */$totalLen`r`nConnection: close`r`n`r`n"
                    $hBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
                    $stream.Write($hBytes, 0, $hBytes.Length)
                    $stream.Flush()
                    $client.Close()
                    continue
                }
                $status = "206 Partial Content"
                $extraHeaders += "Content-Range: bytes $start-$end/$totalLen`r`n"
            }

            $sendLen = $end - $start + 1
            $header = "HTTP/1.1 $status`r`nContent-Type: $contentType`r`nContent-Length: $sendLen`r`nCache-Control: no-cache`r`n${extraHeaders}Connection: close`r`n`r`n"
            $hBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
            $stream.Write($hBytes, 0, $hBytes.Length)

            if ($method -ne "HEAD") {
                $fs = [System.IO.File]::OpenRead($fullPath)
                try {
                    if ($start -gt 0) { [void]$fs.Seek($start, [System.IO.SeekOrigin]::Begin) }
                    $buf = New-Object byte[] 65536
                    $remaining = $sendLen
                    while ($remaining -gt 0) {
                        $toRead = [int][Math]::Min($buf.Length, $remaining)
                        $read = $fs.Read($buf, 0, $toRead)
                        if ($read -le 0) { break }
                        $stream.Write($buf, 0, $read)
                        $remaining -= $read
                    }
                } finally {
                    $fs.Close()
                }
            }
            $stream.Flush()
        } catch {
            # Ignore client disconnects
        } finally {
            try { $client.Close() } catch {}
        }
    }
} finally {
    $listener.Stop()
}
