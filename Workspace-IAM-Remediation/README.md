### Workspace IAM Remediation Tool (`iam_bulk_remediation.gs`)

An automated incident response script built to audit and bulk-remediate insecure Access Control Lists (ACLs) across enterprise Google Workspace instances. 

**The Problem:** Vendor platform updates or inherited legacy misconfigurations can occasionally alter default access controls, creating an insecure Direct Object Reference (IDOR) or internal data exposure risk across enterprise email groups.
**The Solution:** This Google Apps Script utilizes the Admin Groups Settings API to rapidly iterate through exposed mailing lists and instantly enforce a strict security baseline.

**Security Baseline Enforced:**
* `whoCanViewGroup`: Restricted to explicit members only.
* `whoCanJoin`: Restricted to invitation-only (prevents internal lateral movement/snooping).
* `allowExternalMembers`: Hardcoded to `false` (prevents external data exfiltration).

**Prerequisites & Usage:**
1. This script must be bound to a Google Sheet containing the target Group Email addresses in Column A.
2. The executing user must possess Google Workspace Super Admin or Group Admin privileges.
3. The `AdminGroupsSettings` API service must be explicitly added to the Apps Script project via the Services tab.
4. Execute `remediateGroupIAM()` from the Apps Script editor or bind it to a custom UI button in the sheet.