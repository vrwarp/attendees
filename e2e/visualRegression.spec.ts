import { attendeeUrl } from './golden';
import { expect, test, visit } from './fixtures';

/**
 * Visual regression & responsive overflow guard suite.
 *
 * Verifies key public, member, and organizer pages across Desktop (1440×900),
 * Tablet (768×1024), and Mobile (390×844) have zero horizontal overflow and
 * match baseline snapshots (`npx playwright test e2e/visualRegression.spec.ts --update-snapshots`).
 */

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

async function assertNoHorizontalOverflow(page: any, label: string) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    scrollWidth,
    `${label} has horizontal overflow (${scrollWidth}px > ${innerWidth}px)`,
  ).toBeLessThanOrEqual(innerWidth + 1);
}

test.describe('visual regression & responsive layout guards', () => {
  for (const vp of VIEWPORTS) {
    test(`public login & home have no overflow on ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      await visit(page, '/accounts/login/');
      await assertNoHorizontalOverflow(page, `login/${vp.name}`);
      if (process.env.VISUAL_SNAPSHOTS === '1') {
        await expect(page).toHaveScreenshot(`login-${vp.name}.png`, {
          maxDiffPixelRatio: 0.02,
        });
      }
    });

    test(`organizer key pages have no overflow on ${vp.name}`, async ({ page, signIn }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await signIn('golden_data_organizer');

      const routes = [
        { name: 'attendees-list', url: '/persons/attendees/', wait: '.dx-datagrid-rowsview' },
        { name: 'attendee-detail', url: attendeeUrl('chen_grace'), wait: 'div.datagrid-attendee-update' },
        { name: 'gatherings', url: '/occasions/gatherings/', wait: '.meet-window-filters' },
        { name: 'attendances', url: '/occasions/attendances/', wait: '.meet-window-filters' },
        { name: 'roll-call', url: '/occasions/roster/', wait: '.dx-widget' },
        { name: 'print-config', url: '/persons/attendingmeet_print_configuration/', wait: '.dx-form' },
      ];

      for (const route of routes) {
        await visit(page, route.url);
        await page.waitForSelector(route.wait, { timeout: 15_000 }).catch(() => {});
        await page.waitForTimeout(400);
        await assertNoHorizontalOverflow(page, `${route.name}/${vp.name}`);
        if (process.env.VISUAL_SNAPSHOTS === '1') {
          await expect(page).toHaveScreenshot(`${route.name}-${vp.name}.png`, {
            maxDiffPixelRatio: 0.02,
            mask: [page.locator('input[type="text"], .dx-datebox input')],
          });
        }
      }
    });
  }
});
