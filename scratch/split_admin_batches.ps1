$json = Get-Content "C:\Users\infoh\Downloads\Admin.dashboard.wbesite\scratch\admin_files_v2.json" -Raw | ConvertFrom-Json
$batchSize = 6
for ($i = 0; $i -lt $json.Count; $i += $batchSize) {
    $batch = $json[$i..($i + $batchSize - 1)] | Where-Object { $_ -ne $null }
    $batchJson = $batch | ConvertTo-Json -Depth 10
    $batchNum = [math]::Floor($i / $batchSize) + 1
    [System.IO.File]::WriteAllText("C:\Users\infoh\Downloads\Admin.dashboard.wbesite\scratch\admin_batch_$batchNum.json", $batchJson)
}
