/**
 * Workspace IAM Bulk Remediation Tool
 * * Audits and remediates access control lists (ACLs) across enterprise Google Groups.
 * Enforces the Principle of Least Privilege (PoLP) by restricting group visibility,
 * locking join permissions, and disabling external organizational access.
 * * Dependencies: Google Admin Groups Settings API (AdminGroupsSettings)
 */

function remediateGroupIAM() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  const ui = SpreadsheetApp.getUi();
  
  // Configuration for output columns (Zero-indexed array, so Column B = 2, Column C = 3)
  const STATUS_COL = 2; 
  const TIMESTAMP_COL = 3;

  console.log("--- INITIALIZING IAM BULK REMEDIATION ---");
  
  // Start loop from row 1 to skip the header row
  for (let i = 1; i < data.length; i++) {
    let groupEmail = data[i][0].toString().trim();
    if (!groupEmail) continue;

    console.log(`Processing Group [${i}]: ${groupEmail}`);

    // Strict IAM Security Baseline
    let securityBaseline = {
      "whoCanViewGroup": "ALL_MEMBERS_CAN_VIEW",
      "whoCanJoin": "INVITED_CAN_JOIN",
      "allowExternalMembers": "false"
    };

    try {
      // Execute the API Patch request
      AdminGroupsSettings.Groups.patch(securityBaseline, groupEmail);
      
      // Log successful remediation to the sheet
      sheet.getRange(i + 1, STATUS_COL).setValue("REMEDIATED - SECURED");
      sheet.getRange(i + 1, TIMESTAMP_COL).setValue(new Date().toLocaleString());
      console.log(`SUCCESS: Enforced security baseline for ${groupEmail}`);

    } catch (error) {
      let errorMsg = error.message;
      let timestamp = new Date().toLocaleString();
      
      // Exception handling for Google Apps Script multi-session API conflicts
      if (errorMsg.indexOf("<!DOCTYPE html>") > -1) {
        sheet.getRange(i + 1, STATUS_COL).setValue("ERROR: API Session Conflict (Multi-Account Login)");
        console.error(`CRITICAL: Authentication failure for ${groupEmail}. API returned raw HTML. Verify session state.`);
      } else {
        sheet.getRange(i + 1, STATUS_COL).setValue(`ERROR: ${errorMsg}`);
        console.error(`FAILED: ${groupEmail} | Exception: ${errorMsg}`);
      }
      
      sheet.getRange(i + 1, TIMESTAMP_COL).setValue(timestamp);
    }
  }
  
  console.log("--- IAM BULK REMEDIATION COMPLETE ---");
  ui.alert("IAM Remediation Complete. Please review the output columns for any API failures.");
}