import { expect, test } from '@playwright/test';

type Customer = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    annualCtc: number;
    tds: number;
    annualIncome: number;
    monthlyIncome: number;
    notes?: string | null;
};

test.describe('customer save', () => {
    test('creates a customer and refreshes the grid', async ({ page }) => {
        let customers: Customer[] = [];

        await page.route('**/api/CustomerTax/GetAll', async (route) => {
            await route.fulfill({
                contentType: 'application/json',
                body: JSON.stringify(customers)
            });
        });

        await page.route('**/api/CustomerTax', async (route) => {
            if (route.request().method() !== 'POST') {
                await route.fallback();
                return;
            }

            const body = route.request().postDataJSON() as {
                FirstName: string;
                LastName: string;
                Email: string;
                AnnualCtc: number;
            };

            const annualCtc = Number(body.AnnualCtc);
            const newCustomer: Customer = {
                id: customers.length + 1,
                firstName: body.FirstName,
                lastName: body.LastName,
                email: body.Email,
                annualCtc,
                tds: Math.round(annualCtc * 0.08),
                annualIncome: annualCtc - Math.round(annualCtc * 0.08),
                monthlyIncome: Number(((annualCtc - Math.round(annualCtc * 0.08)) / 12).toFixed(2)),
                notes: ''
            };

            customers = [...customers, newCustomer];

            await route.fulfill({
                contentType: 'application/json',
                body: JSON.stringify({ ok: true })
            });
        });

        await page.goto('/');

        await page.getByLabel('First Name:').fill('Ananya');
        await page.getByLabel('Last Name:').fill('Sharma');
        await page.getByLabel('Email:').fill('ananya@example.com');
        await page.getByLabel('Annual Ctc:').fill('2400000');

        const saveRequestPromise = page.waitForRequest(
            (request) => request.url().endsWith('/api/CustomerTax') && request.method() === 'POST'
        );

        await page.getByRole('button', { name: 'Save' }).first().click();

        const saveRequest = await saveRequestPromise;
        expect(saveRequest.postDataJSON()).toMatchObject({
            FirstName: 'Ananya',
            LastName: 'Sharma',
            Email: 'ananya@example.com',
            AnnualCtc: 2400000
        });

        await expect(page.getByRole('grid')).toContainText('Ananya');
        await expect(page.getByRole('grid')).toContainText('Sharma');
        await expect(page.getByRole('grid')).toContainText('ananya@example.com');
    });
});
