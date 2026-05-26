param (
    [Parameter(Mandatory=$false)]
    [string]$TargetFileName = "malicious_payload.exe",

    [Parameter(Mandatory=$false)]
    [string]$TargetHash = ""
)

# --- CONFIGURATION ---
$LogPath = "C:\Windows\Temp\Endpoint_Threat_Scan.log"
$TargetFolders = @("Downloads", "Desktop", "AppData\Local\Temp")
# ---------------------

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$foundAny = $false
$logEntries = @()
$logEntries += "--- Scan Started: $timestamp ---"
$logEntries += "Target File: $TargetFileName"
if ($TargetHash) { $logEntries += "Target Hash: $TargetHash" }

# Get all user folders, skipping system default accounts to optimize execution time
$allUserFolders = Get-ChildItem -Path "C:\Users" -Directory | Where-Object { $_.Name -notin @("Public", "Default", "Default User") }

foreach ($UserFolder in $allUserFolders) {
    foreach ($folder in $TargetFolders) {
        $searchPath = Join-Path $UserFolder.FullName $folder
        
        if (Test-Path $searchPath) {
            $foundFiles = Get-ChildItem -Path $searchPath -Filter $TargetFileName -File -Recurse -ErrorAction SilentlyContinue
            
            foreach ($file in $foundFiles) {
                $match = $true
                
                # Calculate hash for forensic validation
                $fileHash = (Get-FileHash -Path $file.FullName -Algorithm SHA256).Hash

                # If a hash was provided, verify it matches the found file
                if ($TargetHash -and ($fileHash -ne $TargetHash)) {
                    $match = $false
                }

                if ($match) {
                    $msg = "FOUND: $($file.FullName) | Size: $($file.Length) bytes | SHA256: $fileHash"
                    Write-Host $msg  # Output captured by EDR/RMM live response console
                    $logEntries += $msg
                    $foundAny = $true
                }
            }
        }
    }
}

if (-not $foundAny) {
    $msg = "NOT FOUND: No matching IOCs detected on endpoint."
    Write-Host $msg # Output captured by EDR/RMM live response console
    $logEntries += $msg
}

$logEntries += "--- Scan Completed: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ---"

# Write the log file to the local disk for forensic record
$logEntries | Out-File -FilePath $LogPath -Append -Encoding UTF8