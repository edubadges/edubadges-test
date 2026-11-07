import { expect, test } from '../../../../fixtures/staffFixture';
import { institutions } from '../../../../util/loginPossibilities';

institutions.forEach((institution) => {
  test(`See badge in ${institution} staff page`,{annotation: [{type: 'title documenatation', description: 'short description of the test'}]}, async ({ adminPage }) => {
    // var
    const badgeName = 'Growth and Development';

    // setup
    await adminPage.loginTestIdp(institution, 'Issuer');
    await adminPage.badgeClassPage.searchWithText(badgeName);
    await adminPage.badgeClassPage.openBadge(badgeName);

    // validate
    const groupTitle = adminPage.page.locator('div.info').locator('h2');
    const breadcrumbs = adminPage.page.locator('.bread-crumb');

    await expect(groupTitle).toHaveText(badgeName);
    await expect(breadcrumbs.getByText(badgeName)).toBeVisible();
  });
});
