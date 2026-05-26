### Endpoint Threat Hunter (`threat_scanner.ps1`)
A lightweight, forensic PowerShell script designed to be executed via EDR (Endpoint Detection and Response) or RMM live terminals during active incident response. 

Instead of full-disk scans which impact endpoint performance, this script rapidly targets highly probable malware drop-zones (Downloads, Desktop, AppData\Local\Temp) across all active user profiles. It detects malicious files based on naming conventions and automatically calculates SHA256 hashes to validate Indicators of Compromise (IOCs).

**Features:**
* Parameterized inputs for rapid deployment without script modification.
* SHA256 cryptographic hash calculation for threat intelligence validation.
* Optimized directory traversal (bypasses default/public system profiles).
* Dual-logging (outputs to the live terminal for immediate analyst review, and writes to `C:\Windows\Temp` for forensic auditing).

**Usage:**
Execute remotely via EDR/RMM passing the suspected filename, and optionally, the known malicious hash:
```powershell
.\threat_scanner.ps1 -TargetFileName "invoice_scam.exe" -TargetHash "E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855"