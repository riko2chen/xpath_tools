# XPath Tools Extension Workspace

This project is a Chrome Manifest V3 extension built with Vite, React, and TypeScript.
It injects a right-side XPath inspection panel into the active tab, compresses the page left, supports `Shift + Hover` target inspection, editable best-match XPath input, theme persistence, and multilingual UI.

## Scripts

- `npm run dev` starts the CRXJS development server
- `npm run build` emits a production extension bundle under `dist/`
- `npm run test` runs the Vitest suite
- `npm run typecheck` runs TypeScript checks for app and node config

## Local Setup

1. Install dependencies with `npm install`
2. Build the extension with `npm run build`
3. Open `chrome://extensions`
4. Enable `Developer mode`
5. Click `Load unpacked`
6. Select this project's `dist/` directory

## How It Works

- The manifest lives in `src/manifest.ts`
- The extension uses `activeTab` and `scripting` permissions
- Clicking the extension action runs `src/background/service-worker.ts`, which injects `src/content/index.tsx` into the current tab
- The content entry mounts the panel in a Shadow DOM host, creates the right-side layout shell, and wires page highlight behavior

## Manual Verification Checklist

After loading the unpacked extension, verify the following in Chrome:

1. Click the extension action and confirm the right panel appears while the webpage compresses left
2. Hold `Shift` and hover page elements, then confirm the panel updates target info live
3. Edit the `Best Match` XPath and confirm page highlighting follows the new expression
4. Confirm the read-only matched text area is visually distinct from the editable XPath input
5. Confirm `More Options` appears only when alternate XPath candidates exist
6. Change theme and language, reload the page, and confirm both preferences persist
7. Enter an invalid XPath and confirm an inline error banner appears
8. Clear the active match and confirm stale highlight is removed from the page

## Automated Verification

The current implementation has been verified with:

- `npm run test`
- `npm run typecheck`
- `npm run build`
