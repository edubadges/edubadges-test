import { test as base } from '@playwright/test';
import { HomePage } from '../pages/homePage';
import { StaffMainPage } from '../pages/staffPages/staffMainPage';
import { Testdata } from '../util/testdata';
import { CatalogPage } from '../pages/catalogPage';
import { BackpackPage } from '../pages/backpackPage';

type EdubadgeFixture = {
  adminPage: StaffMainPage;
  catalogPage: CatalogPage;
  testdata: Testdata;
  extraStaffLoginPage: StaffMainPage;
  backpackPage: BackpackPage;
};

export const test = base.extend<EdubadgeFixture>({
  /** The main page, should login first */
  adminPage: async ({ page, testdata, browser }, use) => {

      var adminContext = await browser.newContext({
      baseURL: process.env.BASE_URL,
    });
    var page = await adminContext.newPage();

    // Set up the fixture.
    const homePage = new HomePage(page, testdata);
    await homePage.navigateToHomePage();
    await homePage.openIssuerPortal();
    const woPage = new StaffMainPage(page, testdata);

    // Use the fixture value in the test.
    await use(woPage);

    // Clean up the fixture.
  },
  catalogPage: async ({ browser, testdata }, use) => {
    // Set up the fixture.
    var catalogContext = await browser.newContext({
      baseURL: process.env.BASE_URL,
    });
    var page = await catalogContext.newPage();

    const homePage = new HomePage(page, testdata);
    await homePage.navigateToHomePage();
    await homePage.openCatalog();
    const catalogPage = new CatalogPage(page, testdata);

    // Use the fixture value in the test.
    await use(catalogPage);

    // Clean up the fixture.
  },
  backpackPage: async ({ browser, testdata }, use, testInfo) => {
    // Set up the fixture.
    testdata.testCaseName = testInfo.title;

    var backpackContext = await browser.newContext({
      baseURL: process.env.BASE_URL_BACKPACK,
    });
    var page = await backpackContext.newPage();

    const homePage = new HomePage(page, testdata);
    await homePage.navigateToHomePage();
    await homePage.page.getByRole('heading', { name: 'Login with eduID (NL) test' }).click();
    //await homePage.openBackpack();
    const backpackPage = new BackpackPage(page, testdata);

    // Use the fixture value in the test.
    await use(backpackPage);

    // Clean up the fixture.
  },
  testdata: async ({}, use, testInfo) => {
    var testdata = new Testdata();
    testdata.testCaseName = testInfo.title;
    testdata.retryCount = testInfo.retry;
    testdata.browserName = testInfo.project.name;

    // Use the fixture value in the test.
    await use(testdata);

    // Clean up the fixture.
  },
  /** Additional staff page to use for testing */
  extraStaffLoginPage: async ({ browser, testdata }, use) => {
    // Set up the fixture.
    const newStaffContext = await browser.newContext({ 
      baseURL: process.env.BASE_URL
   });
    const page = await newStaffContext.newPage();
    const homePage = new HomePage(page, testdata);
    await homePage.navigateToHomePage();
    await homePage.openIssuerPortal();
    const newStaffPage = new StaffMainPage(page, testdata);

    // Use the fixture value in the test.
    await use(newStaffPage);

    // Clean up the fixture.
  },







});
export { expect, BrowserContext } from '@playwright/test';
