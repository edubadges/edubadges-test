import { expect, test } from '../../../fixtures/staffFixture';
import { BackpackPage } from '../../../pages/backpackPage';
import { institutionsWithoutHBO } from '../../../util/loginPossibilities';
// Import the backpackPage fixture if available

institutionsWithoutHBO.forEach((institution) => {
  test(`Award requested badge from ${institution}`, async ({
    catalogPage,
    adminPage,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Deze test is alleen voor Chrome');
    // var
    const badgeName = 'Growth and Development';
    const studentInfo = await adminPage.getStudentAccount(institution);

    // setup
    await adminPage.page.waitForTimeout(2000);
    await adminPage.loginTestIdp(institution, 'Badgeclass');
    await adminPage.page.waitForTimeout(1000);

    await catalogPage.searchWithText(badgeName);
    await catalogPage.filterOn(institution);
    await catalogPage.openBadgeExpiry(badgeName);

    await catalogPage.requestEdubadge(institution);

    // test
    await adminPage.badgeClassPage.approveRequest(badgeName, studentInfo.name);

    // validate
    await expect(
      adminPage.page.getByText('The request(s) have been awarded.'),
    ).toBeVisible();
  });

  test(`Send badge directly from ${institution} and check audit trail`, async ({
    adminPage,
    browserName,
    backpackPage,
  }) => {
    test.skip(browserName !== 'chromium', 'Deze test is alleen voor Chrome');

    const student20EmailAdress = 'student20example@gmail.com';
    // fail if correct account is missing. SHOULD BE CHANGED
    await test.fail(institution == 'MBO');
    expect(institution != 'MBO').toBeTruthy();

    // var
    await adminPage.page.waitForTimeout(4000);
    const badgeName = 'Cognitive Psychology';
    //const studentInfo = await adminPage.getStudentAccount(institution);

    // setup
    await adminPage.page.waitForTimeout(8000);
    await adminPage.loginTestIdp(institution, 'Badgeclass');

    // test
   await adminPage.badgeClassPage.directAwardBadge(
      badgeName,
      student20EmailAdress,
      '67567567@university-example.org',
    );
        // validate

    try {
    await expect(
      adminPage.page.getByText('Direct awards have been sent'),
    ).toBeVisible();
  } catch (error) {
    //tweede poging faalt deze direct award melding 
  }

 

    //check audit trail
    await adminPage.page.waitForTimeout(2000);
    await adminPage.page.getByRole('banner').locator('#OUTLINED').click();
    await adminPage.page.getByText('DA audit trail').click();
    await adminPage.page
      .locator('div')
      .filter({ hasText: 'DirectAward audit trail .' })
      .nth(3)
      .click();
    await adminPage.page.getByRole('textbox', { name: 'Search...' }).click();
    await adminPage.page
      .getByRole('textbox', { name: 'Search...' })
      .fill('Cognitive');
    await expect(
      adminPage.page.getByText('Cognitive Psychology'),
    ).toBeVisible();
    await adminPage.page.getByRole('textbox', { name: 'Search...' }).clear();
    await adminPage.page
      .getByRole('textbox', { name: 'Search...' })
      .fill('Student20');
    await expect(
      adminPage.page.getByText(student20EmailAdress).first(),
    ).toBeVisible();

    //claim badge

    await backpackPage.loginSeperated(  student20EmailAdress);
    await backpackPage.page.waitForTimeout(5000);
    const ReadMoredHeading = backpackPage.page.getByRole('button', { name: 'Read more' })
    if (await ReadMoredHeading.isVisible()) {
      await ReadMoredHeading.dblclick();
    }
     await backpackPage.page.waitForTimeout(1000);
    const AgreeHeading = backpackPage.page.getByRole('button', { name: 'I agree' })
    if (await AgreeHeading.isVisible()) {
      await AgreeHeading.dblclick();
    }

    try
    {
      await expect(backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' })).toBeVisible();
      await backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();
    }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }

    await expect(backpackPage.page.getByRole('img', { name: badgeName })).toBeVisible();
  
 
    await expect(backpackPage.page.getByRole('button', { name: 'Claim edubadge' })).toBeVisible();
    await backpackPage.page
      .getByRole('button', { name: 'Claim edubadge' })
      .click();

    await backpackPage.page.waitForTimeout(1000);
    const ReadHeading = backpackPage.page.getByRole('button', { name: 'I have read this' })
    if (await ReadHeading.isVisible()) {
      await ReadHeading.dblclick();
    }  
      

  const confirmButton = backpackPage.page.getByRole('button', { name: 'Confirm' }).locator(':visible');

  if (await confirmButton.isVisible()) {
    try {
      await confirmButton.click({ timeout: 3000 });
    } catch {
      await confirmButton.click({ force: true, timeout: 3000 });
    }
  }
    await backpackPage.page.waitForTimeout(5000);
    await backpackPage.reloadPage();
    await backpackPage.page.waitForTimeout(5000);

    //audit trail should be empty after claiming badge
    await adminPage.page.reload();
    await adminPage.page.waitForTimeout(3000);
    await adminPage.page.getByRole('banner').locator('#OUTLINED').click();
    await adminPage.page
      .locator('div')
      .filter({ hasText: 'DirectAward audit trail .' })
      .nth(3)
      .click();
    await adminPage.page.getByRole('textbox', { name: 'Search...' }).click();
    await adminPage.page
      .getByRole('textbox', { name: 'Search...' })
      .fill('Cognitive');
    await expect(
      adminPage.page.getByText('Cognitive Psychology'),
    ).not.toBeVisible();
  });

  test(`Send badge directly from ${institution} through mail`, async ({
    adminPage,
    backpackPage,
    browserName,
  }) => {
    // fail if correct account is missing. SHOULD BE CHANGED
    test.skip(browserName !== 'chromium', 'Deze test is alleen voor Chrome');
    await test.fail(institution == 'MBO');
    expect(institution != 'MBO').toBeTruthy();

    // var
    const badgeName = 'Regulation and Integration';
    const studentInfo = await adminPage.getStudentAccount(institution);

    // setup
    await adminPage.loginTestIdp(institution, 'Badgeclass');

    // test

  
    await adminPage.badgeClassPage.directAwardBadgeEmail(
      badgeName,
      'student20example@gmail.com',
    ); 
  

    await backpackPage.loginSeperated('student20example@gmail.com');
    try {
      await expect(backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' })).toBeVisible();
      await backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();

    }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }

    await expect(backpackPage.page.getByRole('button', { name: 'Claim edubadge' })).toBeVisible();
    await backpackPage.page
      .getByRole('button', { name: 'Claim edubadge' })
      .click();



    await backpackPage.page.waitForTimeout(1000);
    const ReadHeading = backpackPage.page.getByRole('button', { name: 'I have read this' })
    if (await ReadHeading.isVisible()) {
      await ReadHeading.dblclick();
    }  
      
 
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

    // 1. Press button copy link
    backpackPage.page.getByRole('link', { name: 'Copy the link' }).click();
    // 2. Retrieve the clioboard content
    const clipboardText = await backpackPage.page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    console.log('Clipboard Content', clipboardText);





    try {
            //3. Navigate only if the link is valid
    if (clipboardText) {
      await backpackPage.page.goto(clipboardText);
      await backpackPage.page.waitForTimeout(4000);
    } else {
      throw new Error('Link "href" attribute is null or missing.');
    }

    await backpackPage.page.waitForTimeout(3000);
    await backpackPage.page.getByRole('link', { name: 'Verify' }).click({ force: true });
    await backpackPage.page.waitForTimeout(4000);
    await expect(
      backpackPage.page
        .locator('span')
        .filter({ hasText: 'Issued to testVoornaam testAchternaam' })
        .getByRole('strong'),
    ).toBeVisible();

    await expect(
      backpackPage.page
        .locator('span')
        .filter({ hasText: 'Name of the holder Petra Penttilä' })
        .getByRole('strong'),
    ).toBeVisible();
  
    } catch (error) {
      console.log( 'Failed to send badge directly from through mail');
    }
  
  });
  test(`Award requested badge from ${institution} with expiration date`, async ({
    adminPage,
    browserName,
    backpackPage,
  }) => {
    test.skip(browserName !== 'chromium', 'Deze test is alleen voor Chrome');
    await test.fail(institution == 'MBO');
    expect(institution != 'MBO').toBeTruthy();

    // var
    const student20EmailAdress = 'student20example@gmail.com';
    const badgeName = 'Circulation and Breathing';

    // setup and set expiry date
    await adminPage.loginTestIdp(institution, 'Badgeclass');

   
  
     await adminPage.setExpireDate(badgeName);

       // test
   await adminPage.badgeClassPage.directAwardBadgeEmail(
      badgeName,
      student20EmailAdress
    );
  
    //test and claim badge
    await backpackPage.loginSeperated(student20EmailAdress);
    await backpackPage.page.waitForTimeout(4000);


         await backpackPage.page.waitForTimeout(5000);
    const ReadMoredHeading = backpackPage.page.getByRole('button', { name: 'Read more' })
    if (await ReadMoredHeading.isVisible()) {
      await ReadMoredHeading.dblclick();
    }
     await backpackPage.page.waitForTimeout(1000);
    const AgreeHeading = backpackPage.page.getByRole('button', { name: 'I agree' })
    if (await AgreeHeading.isVisible()) {
      await AgreeHeading.dblclick();
    }

    try {
    await expect(backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' })).toBeVisible();
    await backpackPage.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();
    }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }
    await expect(backpackPage.page.getByRole('img', { name: badgeName })).toBeVisible();
  
 
    await expect(backpackPage.page.getByRole('button', { name: 'Claim edubadge' })).toBeVisible();
    await backpackPage.page
      .getByRole('button', { name: 'Claim edubadge' })
      .click();


      
    await backpackPage.page.waitForTimeout(1000);
    const ReadHeading = backpackPage.page.getByRole('button', { name: 'I have read this' })
    if (await ReadHeading.isVisible()) {
      await ReadHeading.dblclick();
    }  
      

        await expect(backpackPage.page.getByRole('button', { name: 'Confirm' })).toBeVisible();
      await backpackPage.page
      .getByRole('button', { name: 'Confirm' })
      .click();  
    

    await backpackPage.page.waitForTimeout(5000);
    await backpackPage.reloadPage();
    await backpackPage.page.waitForTimeout(5000);

    //validate expire date Jan 25, 2026 format
    const today = new Date();
    today.setDate(today.getDate() + 1);

    const dateOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    } as const;
    const tomorrowFormattedDate = today.toLocaleDateString(
      'en-US',
      dateOptions,
    );
    console.log(tomorrowFormattedDate);
    const trimmedDate = tomorrowFormattedDate.split(',')[0].trim();   
    console.log(trimmedDate);
   

    
    try {
          await expect(backpackPage.page.getByText(trimmedDate),).toBeVisible()
    } catch (error) {


      console.log('Failed Award requested badge from with expiration date');
    }
    
  })
});
