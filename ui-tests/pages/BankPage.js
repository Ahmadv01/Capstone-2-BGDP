class BankPage {
  constructor(page) {
    this.page = page;
    this.username = page.locator('#username');
    this.password = page.locator('#password');
    this.loginButton = page.locator('#login-btn');
    this.balance = page.locator('#balance');
    this.recipient = page.locator('#to');
    this.amount = page.locator('#amount');
    this.transferButton = page.locator('#transfer-btn');
    this.logoutButton = page.locator('#logout-btn');
    this.message = page.locator('#message');
  }
  async open() {
    await this.page.goto('/');
    await this.loginButton.waitFor({ state: 'visible' });
  }
  async login(user, password) {
    await this.username.fill(user);
    await this.password.fill(password);
    await this.loginButton.click();
  }
  async transfer(to, amount) {
    await this.recipient.fill(to);
    await this.amount.fill(String(amount));
    await this.transferButton.click();
  }
}
module.exports = { BankPage };
