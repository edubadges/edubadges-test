import { expect, test } from '../../../fixtures/studentFixture';
import { institutionsWithoutHBO } from '../../../util/loginPossibilities';

institutionsWithoutHBO.forEach((institution) => {


  test.only(`Login at ${institution}`, async ({ backpackPage , }) => {

    // test
    await backpackPage.loginBackPack(institution);

    // validate
    await backpackPage.page.waitForTimeout(1000);
    await expect(backpackPage.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).toBeVisible();;
  });
});

test('Logout', async ({ backpackPage }) => {
  // var
  const loggedInMenu = backpackPage.page.locator('.expand-menu');

  // setup
  await backpackPage.loginBackPack('WO', 3);

  // test
  await expect(backpackPage.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).toBeVisible();;
  await backpackPage.page.getByRole('button', { name: 'Account Tab 4 of' }).dblclick();
  await backpackPage.page.waitForTimeout(3000);
  await backpackPage.page.getByRole('button', { name: 'Log out' }).click();


  // validate
  await expect(backpackPage.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).not.toBeVisible();;
});

test('See subcategories', async ({ backpackPage }) => {
  // var
  const maskedLocators = [backpackPage.page.locator('.content')];

  // setup
  await backpackPage.loginBackPack('WO', 3);

  // test & validate
  await expect(backpackPage.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).toBeVisible();;

  
  await expect(backpackPage.page).toHaveScreenshot('RequestsBackpack.png', {
    mask: maskedLocators, maxDiffPixelRatio: 0.01,
  });

  await backpackPage.openCollections();
  await expect(backpackPage.page).toHaveScreenshot('CollectionsBackpack.png', {
    mask: maskedLocators, maxDiffPixelRatio: 0.01,
  });

  await backpackPage.openArchive();
  await expect(backpackPage.page).toHaveScreenshot('ArchiveBackpack.png', {
    mask: maskedLocators, maxDiffPixelRatio: 0.01,
  });

  await backpackPage.openAccount();
  await expect(backpackPage.page).toHaveScreenshot('AccountBackpack.png', {
    mask: maskedLocators, maxDiffPixelRatio: 0.01,
  });
});
