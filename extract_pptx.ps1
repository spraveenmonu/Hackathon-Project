Add-Type -AssemblyName System.IO.Compression.FileSystem
$pptxPath = "C:\Users\Praveen\OneDrive\Desktop\AI-Powered Campus Shuttle System.pptx"
$extractPath = Join-Path $env:TEMP "pptx_extract"

if (Test-Path $extractPath) {
    Remove-Item $extractPath -Recurse -Force
}

[System.IO.Compression.ZipFile]::ExtractToDirectory($pptxPath, $extractPath)

$slidesDir = Join-Path $extractPath "ppt\slides"
if (Test-Path $slidesDir) {
    $slides = Get-ChildItem "$slidesDir\slide*.xml" | Sort-Object { [int]($_.BaseName -replace 'slide', '') }
    foreach ($slide in $slides) {
        $xml = [xml](Get-Content $slide.FullName)
        $text = $xml.InnerXml -replace '<[^>]+>', ' ' -replace '\s+', ' '
        Write-Output "--- Slide $($slide.BaseName) ---"
        Write-Output $text.Trim()
        Write-Output ""
    }
} else {
    Write-Error "Slides directory not found in $extractPath"
}
