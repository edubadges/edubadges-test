import { expect, test } from '../../../fixtures/studentFixture';
import { institutionsWithoutHBO } from '../../../util/loginPossibilities';

institutionsWithoutHBO.forEach((institution) => {
test.skip(`Reject accepted ${institution} badge`, async ({
backpackPage,
adminPage,
}) => {
//cant change rejected after accepted
// var
const badgeName = 'Need extra badge name';
await test.fail(badgeName == 'Need extra badge name');
expect(badgeName != 'Need extra badge name').toBeTruthy();
const studentAccount = await backpackPage.getStudentAccount(institution);

//setup
await backpackPage.login(institution);
await adminPage.loginTestIdp(institution, 'Institution');

// test
await adminPage.badgeClassPage.directAwardBadge(
badgeName,
studentAccount.email,
studentAccount.EPPN,
);
// validate
await expect(adminPage.page.getByText('Direct awards have been sent'),).toBeVisible();

await backpackPage.page.waitForTimeout(2000);
await backpackPage.reloadPage();
await backpackPage.page.waitForTimeout(2000);
await backpackPage.page.getByRole('tab', { name: 'Requested' }).click();
// await backpackPage.openBackpack();
await backpackPage.reloadPage();
await backpackPage.EditBageclaimReceivedBadge(badgeName);
await backpackPage.page.waitForTimeout(2000);
// test
await backpackPage.rejectReceivedBadge(badgeName);
// validate
await expect(backpackPage.page.getByText('Rejected')).toBeVisible();
});
});
