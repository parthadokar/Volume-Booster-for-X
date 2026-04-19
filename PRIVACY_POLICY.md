# Privacy Policy — Volume Booster for X

**Last updated:** April 19, 2026

## What this extension does

Volume Booster for X adds a 2× volume boost button to video players on X (Twitter). It works entirely inside your browser using the Web Audio API.

## Data collection

**This extension collects no data.**

- No personal information is collected, stored, or transmitted.
- No browsing history, video metadata, or usage statistics are recorded.
- No analytics, crash reporting, or telemetry of any kind is included.
- No third-party services are contacted.

## Permissions used

| Permission | Why it is needed |
|---|---|
| `storage` | Remembers whether the boost is on or off during your current browser session only. This data never leaves your device and is cleared when you close the browser. |
| Access to `x.com` and `twitter.com` | Required to inject the boost button into X's video player controls. The extension reads and modifies the page UI only — it does not read, transmit, or log any page content. |

## Local session storage

The extension stores a single boolean value (`xvb_boosted: true/false`) in Chrome's session storage to keep the button in sync as you scroll. This value:

- exists only for the duration of your browser session,
- is never sent anywhere,
- is automatically cleared when the browser is closed.

## Remote code

This extension does not load or execute any remote code. All code runs locally from the installed extension package.

## Changes to this policy

If the extension is updated in a way that affects data handling, this policy will be updated and the "Last updated" date above will change.

## Contact

For questions or concerns, contact: adokar.parth@gmail.com
