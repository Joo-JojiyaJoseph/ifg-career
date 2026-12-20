import { expect, test } from '@playwright/test'
import { expectNoHorizontalScroll } from './helpers'

test.describe('Company pages', () => {
  for (const [path, heading] of [
    ['/', /Technology, data and care/],
    ['/about-us', /./],
    ['/our-culture', /A workplace where people come first/],
    ['/contact-us', /We would love to hear from you/],
  ]) {
    test(`${path} loads with a heading and no sideways scroll`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expectNoHorizontalScroll(page)
    })
  }

  test('the old contact path forwards to Contact us', async ({ page }) => {
    await page.goto('/ctwus')
    await expect(page).toHaveURL(/\/contact-us$/)
  })

  test('the contact form shows what is missing and sends a valid message', async ({ page }) => {
    await page.route('**/api/v1/public/contact', (route) => route.fulfill({ json: { message: 'Thanks, your message is on its way.' } }))
    await page.goto('/contact-us')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Tell us your name.')).toBeVisible()
    await page.getByLabel('Your name').fill('Asha Menon')
    await page.getByLabel('Email', { exact: false }).first().fill('asha@example.com')
    await page.getByLabel('Message').fill('Do you have data annotation roles in Kochi?')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Message sent')).toBeVisible()
  })

  test('Google sign-in errors on / are carried to the careers page', async ({ page }) => {
    await page.goto('/?auth_error=google_failed')
    await expect(page).toHaveURL(/\/career\?auth_error=google_failed/)
  })
})
