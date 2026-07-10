# Playwright Setup And Run Guide

This guide matches the current `my-app` setup and the error you hit in `test-results`.

## 1. Open the app folder

Run all Playwright commands from `my-app`:

```powershell
cd "D:\Swagat\Excel Upload\my-app"
```

## 2. Install project dependencies

If you have not already installed npm packages:

```powershell
npm install
```

## 3. Install Playwright browsers

Your error means the Chromium browser binary is missing.

Install the browsers with:

```powershell
npx playwright install
```

If you only want Chromium for this project:

```powershell
npx playwright install chromium
```

## 4. Start the app in test mode

This project is already configured to start Vite automatically during Playwright runs, but you can also verify the app manually:

```powershell
npm run dev
```

The Playwright config uses:

- `http://127.0.0.1:5173`
- `playwright/tests` as the test folder
- Chromium as the only project

## 5. Run the Playwright tests

Use the script defined in `package.json`:

```powershell
npm run test:e2e
```

If you want the Playwright UI runner:

```powershell
npm run test:e2e:ui
```

## 6. Open the HTML report

After a run, open the generated report:

```powershell
npx playwright show-report
```

## 7. If the browser error comes back

If you see this again:

```text
browserType.launch: Executable doesn't exist
```

run these commands in order:

```powershell
npx playwright install
npx playwright test
```

If that still fails, remove and reinstall the browsers:

```powershell
npx playwright uninstall
npx playwright install
```

## 8. Common checks

- Make sure you are running commands from `my-app`.
- Make sure `node_modules` exists after `npm install`.
- Make sure the app is reachable at `http://127.0.0.1:5173`.
- Make sure the test file lives under `playwright/tests`.

## 9. Useful project commands

```powershell
npm run build
npm run lint
npm run test:e2e
```

## 10. Quick recovery checklist

1. `cd` into `my-app`
2. Run `npm install`
3. Run `npx playwright install`
4. Run `npm run test:e2e`
5. Open the report with `npx playwright show-report`
