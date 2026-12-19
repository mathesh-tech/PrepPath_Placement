# PrepPath

Extract the ZIP and open the folder containing package.json in Antigravity.
With Node.js installed, run `npm start` in the integrated terminal.
No package installation or API keys are needed.
Open http://127.0.0.1:8080 and keep the terminal running. Press Ctrl+C to stop.
For a quick preview without Node.js, open index.html directly. Browser storage for local files may vary.

## Move your progress

Use Settings → Export progress on the original site in the browser where you practised.
On the local site, use Settings → Restore backup and select the JSON file.
Restoring replaces local progress. Back up existing work first.
Keep using the same browser profile and local URL. Changes do not sync with the hosted site.

## Edit

- index.html contains the layout and CSS.
- app.js handles navigation, question dialogs, checklists, notes and storage.
- data.js contains the questions, Java templates, SQL examples and 90-day schedule.
- hills.svg is the dashboard illustration.
- server.cjs and package.json provide the optional local server.

Questions use numeric positions as IDs. Preserve their order to keep old backups compatible.
The editor saves drafts. Run Java and SQL in an external compiler or database.
This standalone export excludes hosting configuration, account credentials and personal records.
