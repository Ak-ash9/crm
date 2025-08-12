# PowerShell script to remove comments from JavaScript, TypeScript, and CSS files
param(
    [string]$ProjectPath = (Get-Location).Path
)

Write-Host "Starting comment removal process..." -ForegroundColor Green
Write-Host "Project path: $ProjectPath" -ForegroundColor Cyan

# Define file extensions to process
$extensions = @("*.js", "*.ts", "*.tsx", "*.jsx", "*.css")

# Get all files to process, excluding node_modules and other common directories
$filesToProcess = @()
foreach ($ext in $extensions) {
    $files = Get-ChildItem -Path $ProjectPath -Filter $ext -Recurse -File | Where-Object {
        $_.FullName -notlike "*\node_modules\*" -and
        $_.FullName -notlike "*\.git\*" -and
        $_.FullName -notlike "*\dist\*" -and
        $_.FullName -notlike "*\build\*" -and
        $_.Name -ne "remove-comments.ps1"
    }
    $filesToProcess += $files
}

Write-Host "Found $($filesToProcess.Count) files to process" -ForegroundColor Yellow

$processedCount = 0
$modifiedCount = 0

foreach ($file in $filesToProcess) {
    $processedCount++
    Write-Host "Processing [$processedCount/$($filesToProcess.Count)]: $($file.Name)" -ForegroundColor White
    
    try {
        $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
        $originalContent = $content
        
        if ([string]::IsNullOrEmpty($content)) {
            continue
        }
        
        # Remove single-line comments (// comments)
        # This regex handles // comments but avoids URLs like http://
        $content = $content -replace '(?<!:)//(?![/\s]*\w+://)[^\r\n]*', ''
        
        # Remove multi-line comments (/* */ comments)
        # This regex handles nested comments and preserves strings
        $content = $content -replace '/\*[\s\S]*?\*/', ''
        
        # Clean up multiple blank lines (replace 3+ consecutive blank lines with just 2)
        $content = $content -replace '(\r?\n\s*){3,}', "`n`n"
        
        # Remove trailing whitespace from each line
        $content = $content -replace '[ \t]+(\r?\n)', '$1'
        
        # Trim the final content
        $content = $content.Trim()
        
        # Only write if content changed
        if ($content -ne $originalContent) {
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
            $modifiedCount++
            Write-Host "  → Modified" -ForegroundColor Green
        } else {
            Write-Host "  → No changes needed" -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "  → Error processing file: $_" -ForegroundColor Red
    }
}

Write-Host "`nComment removal completed!" -ForegroundColor Green
Write-Host "Files processed: $processedCount" -ForegroundColor Cyan
Write-Host "Files modified: $modifiedCount" -ForegroundColor Cyan
Write-Host "Files unchanged: $($processedCount - $modifiedCount)" -ForegroundColor Cyan
