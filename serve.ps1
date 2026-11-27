# Minimalist Local Static Web Server using PowerShell's built-in .NET HttpListener
$port = 8080
$prefix = "http://localhost:$port/"
$folder = $PSScriptRoot

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
    Write-Host "SmartCart Server running at: $prefix"
    Write-Host "Serving files from: $folder"
    
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $urlPath = $request.Url.LocalPath.TrimStart('/')
        if ([string]::IsNullOrEmpty($urlPath)) {
            $urlPath = "index.html"
        }
        
        $filePath = Join-Path $folder $urlPath
        
        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $mime = switch ($ext) {
                ".html" { "text/html; charset=utf-8" }
                ".css"  { "text/css; charset=utf-8" }
                ".js"   { "application/javascript; charset=utf-8" }
                ".json" { "application/json; charset=utf-8" }
                default { "application/octet-stream" }
            }
            
            $response.ContentType = $mime
            try {
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            } catch {
                Write-Warning $_
            }
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            try {
                $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
            } catch {}
        }
        
        try {
            $response.Close()
        } catch {}
    }
} catch {
    Write-Error $_
} finally {
    try { $listener.Stop() } catch {}
}
