import { expect, test } from '../../../fixtures/studentFixture';
import { institutionsWithoutHBO } from '../../../util/loginPossibilities';

institutionsWithoutHBO.forEach((institution) => {
  test(`Make ${institution} edubadge public`, async ({
    catalogPage,
    backpackPage,
    adminPage,
  }) => {

        const badgeName = 'Need extra badge name';
    await test.fail(badgeName == 'Need extra badge name');
    expect(badgeName != 'Need extra badge name').toBeTruthy();
    //var
    //const badgeName = 'Introduction to Political Science';
    const studentInfo = await adminPage.getStudentAccount(institution);

    // setup
    
    await adminPage.loginTestIdp(institution, 'Institution');

    await catalogPage.searchWithText(badgeName);
    await catalogPage.filterOn(institution);
    await catalogPage.openBadge(badgeName);
    await catalogPage.requestEdubadge(institution);

    await adminPage.badgeClassPage.approveRequest(badgeName, studentInfo.name);

    await backpackPage.reloadPage();
    //await backpackPage.openBackpack();
    //await backpackPage.openBadge(badgeName);

    try{
      await expect(backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' })).toBeVisible();
      await backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();
     }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }
    await expect(backpackPage.page.getByRole('img', { name: 'Regulation and Integration 4' })).toBeVisible();
    await expect(backpackPage.page.getByRole('button', { name: 'Claim edubadge' })).toBeVisible();
    await backpackPage.page
      .getByRole('button', { name: 'Claim edubadge' })
      .click();
     await expect(backpackPage.page.getByRole('button', { name: 'I have read this' })).toBeVisible();
      await backpackPage.page
      .getByRole('button', { name: 'I have read this' })
      .click();  
 
    await expect(backpackPage.page.getByRole('button', { name: 'Confirm' })).toBeVisible();
    await backpackPage.page.getByRole('button', { name: 'Confirm' }).click();
    await backpackPage.page.waitForTimeout(5000);
    await backpackPage.reloadPage();
    

    await(expect(backpackPage.page.getByRole('button', { name: 'Regulation and Integration' })).toBeVisible());
    await backpackPage.page.getByRole('button', { name: 'Regulation and Integration' }).click(); 
    await backpackPage.page.waitForTimeout(4000);
    await backpackPage.page.getByRole('switch', { name: 'Badge is private. Tap to' }).click();
    await backpackPage.page.waitForTimeout(4000);
    await backpackPage.page.getByRole('button', { name: 'Make public' }).click();
     await backpackPage.page.waitForTimeout(4000);
  });

  test(`Share public ${institution} edubadge`, async ({
    catalogPage,
    backpackPage,
    adminPage,
  }) => {
    // fail if correct account is missing. SHOULD BE CHANGED
    await test.fail(institution == 'WO' || institution == 'MBO');
    await expect(institution != 'WO' && institution != 'MBO').toBeTruthy();

    //var
    const badgeName = 'History of Political Thought';
    const studentInfo = await backpackPage.getStudentAccount(institution);

    // setup
    await backpackPage.login(institution);
    await adminPage.loginTestIdp(institution, 'Institution');

    await catalogPage.searchWithText(badgeName);
    await catalogPage.filterOn(institution);
    await catalogPage.openBadge(badgeName);
    await catalogPage.requestEdubadge(institution);

    await adminPage.badgeClassPage.approveRequest(badgeName, studentInfo.name);

    await backpackPage.openBackpack();
    await backpackPage.reloadPage();
    await backpackPage.makeEdubadgePublic(badgeName);

    await backpackPage.page.getByRole('link', { name: 'Share' }).waitFor();
    await expect(backpackPage.page.locator('.slider')).not.toBeChecked();

    // test
    const url = await backpackPage.getShareLink();
    await backpackPage.validateBadge(url);
  });
});
