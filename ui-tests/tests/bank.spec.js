const { test, expect } = require('@playwright/test');
const { BankPage } = require('../pages/BankPage');
const PASSWORD = process.env.APP_PASSWORD;
let bank;
test.beforeEach(async ({ page }) => { bank = new BankPage(page); await bank.open(); });

async function loginAs(user) {
  await bank.login(user, PASSWORD);
  await expect(bank.balance).toBeVisible();
}

test('valid login shows the balance', async () => {
  await loginAs('C001');
  await expect(bank.balance).toHaveText('10100.00');
});
for (const [title, user, pass] of [['wrong password', 'C002', 'wrong'], ['unknown user', 'C999', PASSWORD], ['empty fields', '', '']]) {
  test(`login rejects ${title}`, async () => {
    await bank.login(user, pass);
    await expect(bank.message).toHaveText('Invalid credentials');
    await expect(bank.balance).toBeHidden();
  });
}
test('transfer updates the balance', async () => {
  await loginAs('C003');
  await bank.transfer('C004', 25.5);
  await expect(bank.message).toHaveText('Transfer completed');
  await expect(bank.balance).toHaveText('10274.50');
});
for (const [title, to, amount, error] of [
  ['zero amount', 'C006', 0, 'Invalid amount'],
  ['negative amount', 'C006', -1, 'Invalid amount'],
  ['own account', 'C005', 1, 'Cannot transfer to own account'],
  ['unknown recipient', 'C999', 1, 'Recipient not found'],
  ['insufficient funds', 'C006', 999999, 'Insufficient funds']]) {
  test(`transfer rejects ${title}`, async () => {
    await loginAs('C005');
    await bank.transfer(to, amount);
    await expect(bank.message).toHaveText(error);
    await expect(bank.balance).toHaveText('10500.00');
  });
}
test('logout returns to the login form', async () => {
  await loginAs('C007');
  await bank.logoutButton.click();
  await expect(bank.loginButton).toBeVisible();
  await expect(bank.balance).toBeHidden();
});
test('password field is masked', async () => {
  await expect(bank.password).toHaveAttribute('type', 'password');
});
test('deliberate gate failure', () => { expect(true).toBe(false); });
