import { expect, test } from '../../../fixtures/studentFixture';
import { institutionsWithoutHBO } from '../../../util/loginPossibilities';

institutionsWithoutHBO.forEach((institution) => {
  test(`Reject received ${institution} badge`, async ({
    backpackPage,
    adminPage,
  }) => {

     await test.fail(institution == 'MBO');
      expect(institution != 'MBO').toBeTruthy();
    // var
    const badgeName = 'Law and Politics';
    const studentAccount = await backpackPage.getStudentAccount(institution);

    // setup
    await backpackPage.login(institution);
    await adminPage.loginTestIdp(institution, 'Institution');
     await adminPage.badgeClassPage.directAwardBadge(
      badgeName,
      studentAccount.email,
      studentAccount.EPPN,
    );
  

    // test
    await backpackPage.rejectReceivedBadge(badgeName);

    // validate
    await expect(
      backpackPage.page.getByRole('tab', { name: 'Earned' }),
    ).toBeVisible();
  });

  test(`Accept received ${institution} badge`, async ({
    backpackPage,
    adminPage,
  }) => {
    // var
    const badgeName = 'Need extra badge name';
    await test.fail(badgeName == 'Need extra badge name');
    expect(badgeName != 'Need extra badge name').toBeTruthy();

    const unclaimedBadgeLocator = backpackPage.page
      .getByText(badgeName)
      .locator('../../..')
      .getByText('View details to claim this edubadge');
    const claimText = backpackPage.page.getByRole('link', {
      name: 'Claim & Add to your backpack',
    });
    const succBar = backpackPage.page.getByText(
      'Successfully claimed edubadge',
    );
    const confirmButton = backpackPage.page.getByRole('link', {
      name: 'Confirm',
    });
    const studentAccount = await backpackPage.getStudentAccount(institution);

    // setup
    await backpackPage.login(institution);
    await adminPage.loginTestIdp(institution, 'Institution');
    //await adminPage.badgeClassPage.directAwardBadge(
     // badgeName,
     // studentAccount.email,
      //studentAccount.EPPN,
    //);

    // test
    await backpackPage.reloadPage();
    await backpackPage.page.waitForTimeout(5000);
    try{
          const proceedButton = backpackPage.page.getByRole('button', {
        name: 'Proceed to Edubadges [',
      });

      await proceedButton.waitFor();
      if (await proceedButton.isVisible()) {
        await proceedButton.click();
      }
    }
    catch (error) {
      console.log('Proceed button not found, continuing...');
    }
    await backpackPage.page.waitForTimeout(5000);
    await expect(backpackPage.page.getByRole('button', { name: 'There ' })).toBeVisible();

    try {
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

    // validate
    await expect(
      backpackPage.page.getByRole('tab', { name: 'Earned' }),
    ).toBeVisible();
  });

  test(`Have received ${institution} badge revoked`, async ({
    catalogPage,
    backpackPage,
    adminPage,
  }) => {
    // var
    const badgeName = 'Need extra badge name';
    await test.fail(badgeName == 'Need extra badge name');
    expect(badgeName != 'Need extra badge name').toBeTruthy();

    const reason = 'A valid reason for revocation';
    const studentInfo = await adminPage.getStudentAccount(institution);
    const badgeLocator = backpackPage.page
      .getByText(badgeName)
      .locator('../../..')
      .getByText('View details to claim this edubadge');

    // setup
    await catalogPage.searchWithText(badgeName);
    await catalogPage.filterOn(institution);
    await catalogPage.openBadge(badgeName);
    await catalogPage.requestEdubadge(institution);

    await adminPage.loginTestIdp(institution, 'Institution');
    await adminPage.badgeClassPage.approveRequest(badgeName, studentInfo.name);

    // test
    await adminPage.goToBadgeClasses();
    await adminPage.badgeClassPage.revokeAwardedBadge(
      badgeName,
      studentInfo.name,
      reason,
    );

    // validate
    await backpackPage.reloadPage();
    await backpackPage.openArchive();
    await expect(
      badgeLocator.locator('.status-indicator.revoked'),
    ).toBeVisible();
  });
});
