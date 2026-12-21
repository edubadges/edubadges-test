import test, { expect, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import { CopyPastePage } from './copyPastePage';
import { institution } from '../util/loginPossibilities';


test.use({ baseURL: process.env.BASE_URL_BACKPACK });

export class BackpackPage extends BasePage {
  // Navigation locators
  private readonly backpackLink = this.page.getByRole('link', {
    name: 'My backpack',
  });
  private readonly requestsLink = this.page.getByRole('link', {
    name: 'Edubadge requests',
  });
  private readonly collectionsLink = this.page.getByRole('button', {
    name: 'Collections Tab 2 of',
  });
  private readonly archiveLink = this.page.getByRole('link', {
    name: 'Archive',
  });
  private readonly accountLink = this.page.getByRole('button', {
    name: 'Account Tab 4 of 4',
  });
  private readonly claimLink = this.page.getByRole('link', {
    name: 'Claim & Add to your backpack',
  });
  private readonly reacceptLink = this.page.getByRole('link', {
    name: 'Accept this edubadge',
  });
  private readonly rejectLink = this.page.getByRole('link', { name: 'Reject' });

  private readonly usernameField = this.page.getByPlaceholder(
    'e.g. user@gmail.com',
  );
  private readonly passwordField = this.page.getByPlaceholder('Password');
  private readonly nextButton = this.page.locator('[href*="/next"]');
  private readonly loggedInMenu = this.page.locator('.expand-menu');

  // misc
  private readonly confirmButton = this.page.getByRole('link', {
    name: 'Confirm',
  });



  public async login(
    institution: institution = 'WO',
    accountNr: number = this.testdata.retryCount,
  ) {
    const account = await this.getStudentAccount(institution, accountNr);

    const NLEduHeading = this.page.getByRole('heading', { name: 'Login with eduID (NL) test' });
    if (await NLEduHeading.isVisible()) {
      await NLEduHeading.click();

    }
    await this.usernameField.fill(account.email);
    await this.nextButton.click();

    await this.passwordField.waitFor();
    await this.passwordField.fill(account.password);
    await this.nextButton.click();

     await this.page.waitForTimeout(5000);
    const ReadMoredHeading = this.page.getByRole('button', { name: 'Read more' })
    if (await ReadMoredHeading.isVisible()) {
      await ReadMoredHeading.dblclick();
    }
     await this.page.waitForTimeout(1000);
    const AgreeHeading = this.page.getByRole('button', { name: 'I agree' })
    if (await AgreeHeading.isVisible()) {
      await AgreeHeading.dblclick();
    }
     await expect(this.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).toBeVisible();;
  }


  public async loginBackPack(
    institution: institution = 'WO',
    accountNr: number = this.testdata.retryCount,
  ) {

    const account = await this.getStudentAccount(institution, accountNr);

  const eduIdHeading = this.page.getByRole('heading', { name: 'Login with eduID (NL) test' });

  if (await eduIdHeading.isVisible()) {
  await eduIdHeading.click();
  }


    await this.usernameField.fill(account.email);
    await this.nextButton.click();

    await this.passwordField.waitFor();
    await this.passwordField.fill(account.password);
    await this.nextButton.click();

   await this.page.waitForTimeout(5000);
    const ReadMoredHeading = this.page.getByRole('button', { name: 'Read more' })
    if (await ReadMoredHeading.isVisible()) {
      await ReadMoredHeading.dblclick();
    }
     await this.page.waitForTimeout(1000);
    const AgreeHeading = this.page.getByRole('button', { name: 'I agree' })
    if (await AgreeHeading.isVisible()) {
      await AgreeHeading.dblclick();
    }
     await expect(this.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).toBeVisible();;
  }




    public async loginSeperated(name: string) {

    const eduIdHeading = this.page.getByRole('heading', { name: 'Login with eduID (NL) test' });

    if (await eduIdHeading.isVisible()) {
    await eduIdHeading.click();
    }
  
    const SurfConextdHeading = this.page.getByRole('heading', { name: 'Login with SURFconext Test IdP' });

    if (await SurfConextdHeading.isVisible()) {
    await SurfConextdHeading.click();
    }
  


    await this.usernameField.fill(name);
    await this.nextButton.click();

    await this.passwordField.waitFor();
    await this.passwordField.fill('Password1!');
    await this.nextButton.click();

    await this.page.waitForTimeout(5000);


      const ProceedToEdubadgesHeading = this.page.getByRole('button', { name: 'Proceed to Edubadges [' })
    if (await ProceedToEdubadgesHeading.isVisible()) {
      await ProceedToEdubadgesHeading.dblclick();
    }
     await this.page.waitForTimeout(2000);
   
    const ReadMoredHeading = this.page.getByRole('button', { name: 'Read more' })
    if (await ReadMoredHeading.isVisible()) {
      await ReadMoredHeading.dblclick();
    }
     await this.page.waitForTimeout(2000);
    const AgreeHeading = this.page.getByRole('button', { name: 'I agree' })
    if (await AgreeHeading.isVisible()) {
      await AgreeHeading.dblclick();
    }
     await expect(this.page.getByRole('button', { name: 'Edubadges Tab 1 of' })).toBeVisible();;
     
    //await this.handleTermsAndConditions(this.loggedInMenu);
  }

  public async getBadgeLocator(badgeName: string): Promise<Locator> {
    return this.page
      .locator('.card.badge')
      .getByText(badgeName)
      .first()
      .locator('../../..');
  }

  public async claimReceivedBadge(badgeName: string) {
    const badgeLocator = this.page
      .locator('.name')
      .getByText(badgeName)
      .locator('../../..');

    await this.page.waitForTimeout(4000);
    try {
    await this.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();
    }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }


    await expect(this.page.getByRole('img', { name: badgeName })).toBeVisible();
  
 
    const claimEdubadgeButton = this.page.getByRole('button', { name: 'Claim edubadge' });
    const iHaveReadThisButton = this.page.getByRole('button', { name: 'I have read this' });

    if (await claimEdubadgeButton.isVisible()) {
      await claimEdubadgeButton.click();
    }

    if (await iHaveReadThisButton.isVisible()) {
      await iHaveReadThisButton.click();
    }
     await expect(this.page.getByRole('switch', { name: 'Badge is private. Tap to' })).toBeVisible();
      await this.page
      .getByRole('switch', { name: 'Badge is private. Tap to' })
      .click();  
    
    await expect(this.page.getByRole('button', { name: 'Confirm' })).toBeVisible();
    await this.page.getByRole('button', { name: 'Confirm' }).click();
    await this.page.waitForTimeout(5000);
    await this.reloadPage();
    await this.page.waitForTimeout(5000);

    await this.waitForLoadingToStop();
  }

  public async EditBageclaimReceivedBadge(badgeName: string) {
    const badgeLocator = this.page
      .locator('.name')
      .getByText(badgeName)
      .locator('../../..');

    await this.page.waitForTimeout(4000);
    try {
    await this.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();
 }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }

    await expect(this.page.getByRole('img', { name: badgeName })).toBeVisible();
  
 
    await this.page.getByRole('img', { name: badgeName })
      .click();
   await expect(this.page.getByRole('button', { name: 'Claim edubadge' })).toBeVisible();
    await this.page.getByRole('button', { name: 'Claim edubadge' })
      .click();
     await expect(this.page.getByRole('button', { name: 'I have read this' })).toBeVisible();
      await this.page
      .getByRole('button', { name: 'I have read this' })
      .click();  
     await expect(this.page.getByRole('switch', { name: 'Badge is private. Tap to' })).toBeVisible();
      await this.page
      .getByRole('switch', { name: 'Badge is private. Tap to' })
      .click();  
    await this.page.getByRole('button', { name: 'Make public' }).click();
    await expect(this.page.getByRole('button', { name: 'Confirm' })).toBeVisible();
    await this.page.getByRole('button', { name: 'Confirm' }).click();
    await this.page.waitForTimeout(5000);
    await this.reloadPage();
    await this.page.waitForTimeout(5000);

    await this.waitForLoadingToStop();
  }

  public async rejectReceivedBadge(badgeName: string) {
    const badgeLocator = await this.getBadgeLocator(badgeName);

    await this.page.reload();
    await this.page.waitForTimeout(2000);
   
    
    try {
      await this.page.getByRole('button', { name: 'There is 1 new edubadge ready' }).click();
     }
    catch (error) {
      console.log('There is 1 new edubadge ready button not found, continuing...');
    }
    await expect(this.page.getByRole('img', { name: badgeName })).toBeVisible();
       await this.page.getByRole('img', { name: badgeName })
      .click();
  
 
    await expect(this.page.getByRole('button', { name: 'Decline' })).toBeVisible();
    await this.page
      .getByRole('button', { name: 'Decline' })
      .click();

 
    await expect(this.page.getByRole('button', { name: 'Decline' })).toBeVisible();
    await this.page
      .getByRole('button', { name: 'Decline' })
      .click();


  
  }

  public async reacceptRejectedBadge(badgeName: string) {
    const badgeLocator = await this.getBadgeLocator(badgeName);
    await badgeLocator.getByText('Rejected').waitFor();
    await badgeLocator.click();
    await this.confirmButton.click();

    await this.page
      .getByText(
        'This edubadge has been accepted. You can share this edubadge now',
      )
      .waitFor();
  }

  //#region navigation
  async openBackpack() {
    await this.backpackLink.click();
    await this.waitForLoadingToStop();
  }

  async openBadgeRequests() {
    await this.requestsLink.click();
    await this.waitForLoadingToStop();
  }

  async openCollections() {
    await this.collectionsLink.click();
    await this.waitForLoadingToStop();
  }

  async openArchive() {
    await this.archiveLink.click();
    await this.waitForLoadingToStop();
  }

  async openAccount() {
    await this.accountLink.click();
    await this.waitForLoadingToStop();
  }

  async openBadge(badgeName: string) {
    await this.page.locator('.card.badge').getByText(badgeName).first().click();
    await this.waitForLoadingToStop();
  }

  async clickBadgeBreadcrumb() {
    await this.page
      .locator('div.student-bread-crumb')
      .getByText('Your edubadges')
      .click();
    await this.waitForLoadingToStop();
  }
  //#endregion

  //#region share
  async makeEdubadgePublic(badgeName: string) {
    // navigate
    await this.page.goto('');
    await this.waitForLoadingToStop();
    await this.openBadge(badgeName);
    await this.waitForLoadingToStop();
    await this.page.waitForTimeout(250); // reduce flakyness

    // make public
    await this.page.locator('.slider').click({ force: true });
    await this.page.getByText('Confirm').click();
    await this.waitForLoadingToStop();

    // validate
    await this.page
      .getByText(
        'This edubadge has been made publicly visible. You can share this edubadge now',
      )
      .waitFor();
  }

  async getShareLink(): Promise<string> {
    const copyPastePage = new CopyPastePage(this.page, this.testdata);
    await this.page.getByRole('link', { name: 'Share' }).click();
    await this.page.getByRole('link', { name: 'Copy the link' }).click();

    return copyPastePage.retrieveValueFromClipboard();
  }

  async validateBadge(url: string) {
    await this.page.goto(url);
    await this.page.getByRole('link', { name: 'Verify' }).click();
    // If this test fails, it is because the verify functionality is not running correctly
    await expect
      .poll(async () => this.page.locator('.check').count())
      .toBeGreaterThanOrEqual(9);
  }
  //#endregion
}
