// =====================================================
// IAT Pilot Data Collection — Google Apps Script
// =====================================================
// SETUP:
// 1. Create a new Google Sheet
// 2. Rename the first tab to "summary" and create a second tab named "trials"
// 3. Go to Extensions > Apps Script
// 4. Paste this entire script and click Save
// 5. Click Deploy > New Deployment > Web App
//    - Execute as: Me
//    - Who has access: Anyone
// 6. Copy the deployment URL and paste it into index.html (SHEET_WEBHOOK_URL)
// 7. On first request you'll need to authorize the script
// =====================================================

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // --- Summary sheet ---
    var summary = ss.getSheetByName("summary");
    if (!summary) {
      summary = ss.insertSheet("summary");
    }
    // Add headers if empty
    if (summary.getLastRow() === 0) {
      summary.appendRow([
        "participant_id", "timestamp", "gender", "age", "city",
        "hh_members", "hh_rooms", "ethnicity", "email", "referral_email",
        "future_participate", "counterbalance", "d_score",
        "mean_compatible_ms", "mean_incompatible_ms", "sd_pooled",
        "total_trials", "test_trials", "total_errors"
      ]);
    }
    var d = data.demographics || {};
    var s = data.scores || {};
    summary.appendRow([
      data.participantId,
      data.timestamp,
      d.gender,
      d.age,
      d.city,
      d.hh_members,
      d.hh_rooms,
      d.ethnicity,
      d.email || "",
      d.referral_email || "",
      d.future_participate ? "YES" : "NO",
      data.counterBalance,
      s.d,
      s.meanC,
      s.meanI,
      s.sd,
      data.totalTrials,
      data.testTrials,
      data.totalErrors
    ]);

    // Send referral email if provided
    if (d.referral_email && d.referral_email.indexOf("@") > -1) {
      try {
        var testUrl = "YOUR_GITHUB_PAGES_URL_HERE"; // e.g. https://wernerhl.github.io/iat-pilot
        MailApp.sendEmail({
          to: d.referral_email,
          subject: "Te invitaron a un test de investigación",
          htmlBody: "<div style='font-family:sans-serif;max-width:500px;margin:0 auto;padding:20px'>"
            + "<h2 style='color:#333'>Test de Asociación Implícita</h2>"
            + "<p>Alguien te invitó a participar en un estudio piloto sobre asociaciones automáticas en América Latina.</p>"
            + "<p>El test dura ~5 minutos y es completamente anónimo.</p>"
            + "<p><a href='" + testUrl + "' style='display:inline-block;background:#2dd4bf;color:#0a0a0f;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold'>TOMAR EL TEST →</a></p>"
            + "<p style='color:#999;font-size:12px;margin-top:20px'>Este correo fue enviado porque un participante proporcionó tu dirección. No almacenamos tu correo más allá de este envío.</p>"
            + "</div>"
        });
      } catch (emailErr) {
        // Log but don't fail the whole request
        Logger.log("Referral email failed: " + emailErr.toString());
      }
    }

    // --- Trials sheet ---
    var trials = ss.getSheetByName("trials");
    if (!trials) {
      trials = ss.insertSheet("trials");
    }
    if (trials.getLastRow() === 0) {
      trials.appendRow([
        "participant_id", "block_id", "is_test", "test_block",
        "word", "category", "correct_side", "rt_ms", "errors_before_correct"
      ]);
    }
    var rows = [];
    (data.trials || []).forEach(function(t) {
      rows.push([
        data.participantId, t.b, t.t, t.tb, t.w, t.c, t.s, t.rt, t.e
      ]);
    });
    if (rows.length > 0) {
      trials.getRange(trials.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
    }

    return ContentService.createTextOutput(JSON.stringify({ status: "ok", id: data.participantId }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Optional: GET handler to check if script is alive
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ status: "alive", timestamp: new Date().toISOString() }))
    .setMimeType(ContentService.MimeType.JSON);
}
