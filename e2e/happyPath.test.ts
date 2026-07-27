import { device, element, by, expect } from "detox";

describe("Happy Path Flow: Login -> Create Task -> Logout", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });

  it("should complete the happy path flow successfully", async () => {
    // 1. Fill Login Credentials
    await element(by.id("email-input")).typeText("user@example.com");
    await element(by.id("password-input")).typeText("Password123!");
    await element(by.id("login-submit-button")).tap();

    // 2. Verify navigation to TaskList & tap Create Task FAB
    await expect(element(by.id("create-task-fab"))).toBeVisible();
    await element(by.id("create-task-fab")).tap();

    // 3. Fill Create Task Form
    await element(by.id("task-title-input")).typeText("Tarea de Prueba E2E");
    await element(by.id("task-desc-input")).typeText(
      "Descripción de la tarea automatizada Detox",
    );
    await element(by.id("save-task-button")).tap();

    // 4. Verify Task is visible on screen
    await expect(element(by.text("Tarea de Prueba E2E"))).toBeVisible();

    // 5. Navigate to Profile tab & Sign Out
    await element(by.id("tab-profile")).tap();
    await expect(element(by.id("logout-button"))).toBeVisible();
    await element(by.id("logout-button")).tap();

    // 6. Verify clean return to Login screen
    await expect(element(by.id("login-submit-button"))).toBeVisible();
  });
});
