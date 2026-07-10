import { expect, test } from '@playwright/test';

const customers = [
    {
        id: 1,
        firstName: 'Sameer',
        lastName: 'Seth',
        email: 'sameer@example.com',
        annualCtc: 1700000,
        tds: 145600,
        annualIncome: 1554400,
        monthlyIncome: 129533.33,
        notes: 'Uploaded for sameer'
    },
    {
        id: 2,
        firstName: 'Ajay',
        lastName: 'JaDEGA',
        email: 'ajay@example.com',
        annualCtc: 1900000,
        tds: 187200,
        annualIncome: 1712800,
        monthlyIncome: 142733.33,
        notes: ''
    }
];

test.describe('notes flow', () => {
    test.beforeEach(async ({ page }) => {
        await page.route('**/api/CustomerTax/GetAll', async (route) => {
            await route.fulfill({
                contentType: 'application/json',
                body: JSON.stringify(customers)
            });
        });

        await page.route('**/api/CustomerTax/1/notes', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({
                    contentType: 'application/json',
                    body: JSON.stringify('Uploaded for sameer')
                });
                return;
            }

            if (route.request().method() === 'POST') {
                const body = route.request().postDataJSON() as { notes: string };
                customers[0].notes = body.notes;
                await route.fulfill({
                    contentType: 'application/json',
                    body: JSON.stringify({ ok: true })
                });
                return;
            }

            await route.fallback();
        });

        await page.route('**/api/CustomerTax/2/notes', async (route) => {
            if (route.request().method() === 'GET') {
                await route.fulfill({
                    contentType: 'application/json',
                    body: JSON.stringify('')
                });
                return;
            }

            if (route.request().method() === 'POST') {
                const body = route.request().postDataJSON() as { notes: string };
                customers[1].notes = body.notes;
                await route.fulfill({
                    contentType: 'application/json',
                    body: JSON.stringify({ ok: true })
                });
                return;
            }

            await route.fallback();
        });
    });

    test('shows notes on hover and saves edits', async ({ page }) => {
        await page.goto('/');

        const sameerRow = page.getByRole('row', { name: /sameer/i }).first();
        await sameerRow.hover();

        await expect(page.getByRole('tooltip')).toContainText('Uploaded for sameer');

        await page.getByRole('button', { name: 'Close note preview' }).click();
        await expect(page.getByRole('tooltip')).toHaveCount(0);

        const actionButtons = page.locator('.customer-action-trigger');
        await actionButtons.nth(0).click();

        await expect(page.getByRole('dialog')).toBeVisible();
        await expect(page.getByLabel('Your note')).toHaveValue('Uploaded for sameer');

        await page.getByLabel('Your note').fill('Updated note from Playwright');
        await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();

        await expect(page.getByRole('dialog')).toHaveCount(0);

        await page.getByRole('row', { name: /sameer/i }).first().hover();
        await expect(page.getByRole('tooltip')).toContainText('Updated note from Playwright');
    });
});
