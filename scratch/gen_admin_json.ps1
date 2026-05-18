$basePath = "C:\Users\infoh\Downloads\Admin.dashboard.wbesite\"
$files = Get-ChildItem -Path "src/app/admin" -Recurse -File
$output = New-Object System.Collections.Generic.List[PSCustomObject]
foreach ($file in $files) {
    $relativePath = $file.FullName.Replace($basePath, "").Replace("\", "/")
    $content = [System.IO.File]::ReadAllText($file.FullName)
    $obj = [PSCustomObject]@{
        path = $relativePath
        content = $content
    }
    $output.Add($obj)
}
$json = $output | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText("C:\Users\infoh\Downloads\Admin.dashboard.wbesite\scratch\admin_files_v2.json", $json)
