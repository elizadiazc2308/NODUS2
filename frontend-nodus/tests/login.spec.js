import { test, expect } from '@playwright/test';

test('Login UI -> redirects to dashboard', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await page.getByLabel('Correo electrónico').fill('usuario1@test.com');
  await page.getByLabel('Contraseña').fill('Password123!');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});
