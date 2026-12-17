# Banquet Management System — Local Demo

A pure React + JavaScript demo application. It runs locally in your browser and stores demo data in that browser's LocalStorage.

## Requirements
- Node.js (LTS)
- VS Code or another editor

## Run on Windows
1. Extract this ZIP.
2. Open the extracted `Banquet-Management-System` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL shown in the terminal (usually `http://localhost:5173`).

## Important demo-data rules
- No sample phone numbers, prices, capacities, GST rates, dates, or customer records are prefilled.
- Numeric business fields start blank. Enter your own values.
- New booking references are generated as unique text IDs, not fabricated business numbers.
- The app saves changes in this browser's LocalStorage.
- Use Settings → Backup & Restore to export/import JSON.
- Use Settings → Reset Demo Data to clear this browser's saved demo data.

## Notes
- This is a frontend-only local demo. It does not include cloud sync, real WhatsApp/SMS, online payments, or secure production authentication.
- The demo login is local-only and intended for presentation, not production security.
