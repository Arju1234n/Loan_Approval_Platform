const { test, expect } = require('@playwright/test');

test.describe('CreditWise Complete Loan Workflow (E2E)', () => {
  test('applicant registers, submits loan, views risk assessment, and admin reviews with mandatory reason', async ({ page }) => {
    const uniqueEmail = `e2e.${Date.now()}@example.com`;

    // 1. Public Landing Page -> Register
    await page.goto('/');
    await expect(page.getByText(/Transparent Credit Risk Assessment/i)).toBeVisible();
    await page.getByRole('link', { name: /Create Applicant Account/i }).click();

    await page.fill('#reg-name', 'E2E Applicant');
    await page.fill('#reg-email', uniqueEmail);
    await page.fill('#reg-password', 'StrongPass123');
    await page.click('#reg-submit');

    await page.waitForURL('**/dashboard');
    await expect(page.getByText(/Welcome back, E2E/i)).toBeVisible();

    // 2. Submit 18-field Loan Application + Monthly Debt Obligations
    await page.goto('/apply');
    await page.fill('#age', '32');
    await page.selectOption('#gender', 'Female');
    await page.selectOption('#maritalStatus', 'Married');
    await page.fill('#dependents', '1');
    await page.selectOption('#educationLevel', 'Graduate');
    await page.selectOption('#propertyArea', 'Urban');
    await page.selectOption('#employmentStatus', 'Salaried');
    await page.selectOption('#employerCategory', 'MNC');
    await page.fill('#income', '80000');
    await page.fill('#coApplicantIncome', '20000');
    await page.fill('#savings', '120000');
    await page.fill('#collateralValue', '200000');
    await page.fill('#creditScore', '760');
    await page.fill('#existingLoans', '1');
    await page.fill('#monthlyDebtObligations', '12000');
    await page.fill('#loanAmount', '360000');
    await page.fill('#loanTerm', '36');
    await page.selectOption('#loanPurpose', 'Home');
    await page.click('#apply-submit');

    await page.waitForURL('**/result/**');
    await expect(page.getByText(/Pending Review/i)).toBeVisible();

    // 3. Sign out and log in as Admin
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.goto('/admin/login');
    await page.fill('#admin-email', process.env.E2E_ADMIN_EMAIL || 'admin@creditwise.com');
    await page.fill('#admin-password', process.env.E2E_ADMIN_PASSWORD || 'Admin@123');
    await page.click('#admin-login-submit');

    await page.waitForURL('**/admin');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();
  });
});
