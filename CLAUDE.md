# IAT Pilot — Deployment Guide

## Overview

Deploy an Implicit Association Test (IAT) measuring racial bias toward indigenous/Afrodescendant people in Latin America. Static HTML app hosted on GitHub Pages, data collection via Google Sheets backend.

## Repository Setup

1. Create repo `iat-pilot` under `wernerhl` GitHub account
2. Place `index.html` at repo root — this is the entire app (single file, no build step)
3. Place this `CLAUDE.md` at repo root for reference
4. Enable GitHub Pages:
   - Settings → Pages → Source: "Deploy from a branch"
   - Branch: `main`, folder: `/ (root)`
   - Site will be live at `https://wernerhl.github.io/iat-pilot`

## Google Sheets Backend Setup

These steps must be done manually in browser:

### Step 1: Create the Sheet
- Go to `sheets.google.com` → New spreadsheet
- Rename it to `IAT Pilot Data`
- Rename the first tab to `summary`
- Create a second tab named `trials`

### Step 2: Deploy the Apps Script
- In the Sheet: Extensions → Apps Script
- Delete any default code
- Paste the entire contents of `google-apps-script.js`
- **IMPORTANT:** On line with `YOUR_GITHUB_PAGES_URL_HERE`, replace with `https://wernerhl.github.io/iat-pilot`
- Click Save (Ctrl+S)
- Click Deploy → New Deployment
  - Type: Web App
  - Execute as: **Me** (your Google account)
  - Who has access: **Anyone**
- Click Deploy → Authorize when prompted → Copy the deployment URL
- URL format: `https://script.google.com/macros/s/AKfycb.../exec`

### Step 3: Wire the URL into the app
- Open `index.html` in the repo
- Find the line (near top): `const SHEET_WEBHOOK_URL = "";`
- Paste the deployment URL between the quotes
- Commit and push

## File Inventory

```
iat-pilot/
├── index.html              # Complete IAT app (React via CDN, single file)
├── google-apps-script.js   # Paste into Google Apps Script (NOT served by GitHub)
├── CLAUDE.md               # This file
└── README.md               # Public-facing description
```

## Architecture

- **Frontend:** Vanilla React 18 via CDN + Babel standalone. No build tools, no npm.
- **Data flow:** On test completion, app POSTs JSON to Google Apps Script webhook → writes to Sheet.
- **Fallback:** If webhook is unconfigured or fails, participant can download CSV locally.
- **Referral:** If participant enters a referral email, Apps Script sends an HTML invitation via `MailApp.sendEmail()`.
- **Counterbalancing:** Randomized within-subject (compatible-first vs incompatible-first).

## Data Schema

### `summary` tab (one row per participant)
participant_id, timestamp, gender, age, city, hh_members, hh_rooms, ethnicity, email, referral_email, future_participate, counterbalance, d_score, mean_compatible_ms, mean_incompatible_ms, sd_pooled, total_trials, test_trials, total_errors

### `trials` tab (one row per trial per participant)
participant_id, block_id, is_test, test_block, word, category, correct_side, rt_ms, errors_before_correct

## Constraints

- Requires physical keyboard (E and I keys) — does not work on mobile
- Google free account: 100 referral emails/day limit
- Google Sheets: handles ~100 concurrent writes fine for pilot scale
- No authentication on the app — anyone with the URL can take the test
- No duplicate prevention — same person can retake

## Testing Checklist

After deployment, verify:
- [ ] Page loads at `wernerhl.github.io/iat-pilot`
- [ ] Consent screen appears
- [ ] Demographics form validates required fields
- [ ] Email field becomes required when "future games" checkbox is checked
- [ ] All 7 blocks run (E/I keys respond, error X appears on wrong key)
- [ ] Results screen shows D-score and save status
- [ ] Data appears in Google Sheet `summary` and `trials` tabs
- [ ] Referral email is received (if configured)
- [ ] CSV download works as fallback
