import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";

// Unique, because the database keeps workflows from earlier runs and from local development.
const uniqueName = () => `e2e ${randomUUID()}`;

const createWorkflow = async (page: Page, name: string) => {
  await page.getByLabel("Workflow name").fill(name);
  await page.getByRole("button", { name: "Create workflow" }).click();
  await expect(page.getByRole("link", { name })).toBeVisible();
};

const deleteWorkflow = async (page: Page, name: string) => {
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: `Delete ${name}` }).click();
  await expect(page.getByRole("link", { name })).toHaveCount(0);
};

// Holds a request back until the test opens it.
const createGate = () => {
  const gate = new EventTarget();
  const opened = new Promise((resolve) => {
    gate.addEventListener("open", resolve);
  });
  return { opened, open: () => gate.dispatchEvent(new Event("open")) };
};

test("create a workflow, see it listed, delete it", async ({ page }) => {
  const name = uniqueName();
  await page.goto("/");

  await createWorkflow(page, name);
  // Still there after a reload, so it is in the database and not only on screen.
  await page.reload();
  await expect(page.getByRole("link", { name })).toBeVisible();

  await deleteWorkflow(page, name);
  await page.reload();
  await expect(
    page
      .getByRole("list", { name: "Workflows" })
      .or(page.getByText("No workflows yet")),
  ).toBeVisible();
  await expect(page.getByRole("link", { name })).toHaveCount(0);
});

test("each workflow opens with its own canvas", async ({ page }) => {
  const first = uniqueName();
  const second = uniqueName();
  const emptyCanvas = page.getByRole("heading", {
    name: "What happens first?",
  });
  const backToList = page.getByRole("link", { name: "Agent Flow Builder" });
  await page.goto("/");
  await createWorkflow(page, first);
  await createWorkflow(page, second);

  await page.getByRole("link", { name: first }).click();
  await expect(emptyCanvas).toBeVisible();
  // On the empty canvas on purpose: its start screen fills the page and must not cover the link.
  await backToList.click();
  await page.getByRole("link", { name: second }).click();
  await page.getByRole("button", { name: "Add LLM call" }).click();
  await expect(emptyCanvas).toBeHidden();

  // Straight from one editor to the other. Going through the list would unmount the editor, and
  // that empties the canvas anyway.
  await page.evaluate(() => {
    history.go(-2);
  });
  await expect(emptyCanvas).toBeVisible();

  await backToList.click();
  await deleteWorkflow(page, first);
  await deleteWorkflow(page, second);
});

// What the dev proxy answers while the API is down: a 502 with an empty body.
const apiDown = { status: 502, body: "" };
// TanStack Query retries a failed load for about 7 seconds before the error shows.
const afterRetries = { timeout: 15_000 };

test("a failed load can be retried", async ({ page }) => {
  const name = uniqueName();
  await page.goto("/");
  await createWorkflow(page, name);

  await page.route("**/api/workflows", (route) => route.fulfill(apiDown));
  await page.reload();
  await expect(page.getByRole("alert")).toContainText(
    "couldn't load your workflows",
    afterRetries,
  );

  await page.unroute("**/api/workflows");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("link", { name })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);

  await deleteWorkflow(page, name);
});

test("a failed delete says so, and the list recovers when the connection is back", async ({
  page,
  context,
}) => {
  const name = uniqueName();
  await page.goto("/");
  await createWorkflow(page, name);
  const deleteError = page.getByText("couldn't delete this workflow");
  const refreshError = page.getByText("may be out of date");

  await context.setOffline(true);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: `Delete ${name}` }).click();
  // Right away, not after the retries of the refresh that follows.
  await expect(deleteError).toBeVisible({ timeout: 3_000 });
  await expect(refreshError).toBeVisible(afterRetries);
  await expect(deleteError).toBeVisible();
  await expect(page.getByRole("link", { name })).toBeVisible();

  await context.setOffline(false);
  await expect(refreshError).toHaveCount(0);

  await deleteWorkflow(page, name);
});

test("a workflow created while the list is still loading shows up in it", async ({
  page,
}) => {
  const name = uniqueName();
  const firstLoad = createGate();
  // Holds back the first answer, which the API gave before the workflow existed.
  await page.route(
    "**/api/workflows",
    async (route) => {
      const response = await route.fetch();
      await firstLoad.opened;
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  const answered = page.waitForRequest("**/api/workflows");
  await page.goto("/");
  await answered;
  await expect(page.getByText("Loading workflows…")).toBeVisible();

  await page.getByLabel("Workflow name").fill(name);
  const created = page.waitForResponse(
    (response) => response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Create workflow" }).click();
  await created;
  firstLoad.open();
  await expect(page.getByRole("link", { name })).toBeVisible();

  await deleteWorkflow(page, name);
});

test("a name typed while another workflow is being created is kept", async ({
  page,
}) => {
  const first = uniqueName();
  const field = page.getByLabel("Workflow name");
  const request = createGate();
  await page.goto("/");
  await page.route("**/api/workflows", async (route) => {
    if (route.request().method() === "POST") {
      await request.opened;
    }
    await route.continue();
  });

  await field.fill(first);
  await page.getByRole("button", { name: "Create workflow" }).click();
  await field.fill("The next one");
  request.open();

  await expect(page.getByRole("link", { name: first })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Create workflow" }),
  ).toBeVisible();
  await expect(field).toHaveValue("The next one");

  await deleteWorkflow(page, first);
});

test("a failed create keeps the name, so it can be sent again", async ({
  page,
}) => {
  await page.route("**/api/workflows", (route) =>
    route.request().method() === "POST"
      ? route.fulfill(apiDown)
      : route.fulfill({ json: [] }),
  );
  await page.goto("/");
  await page.getByLabel("Workflow name").fill("Weekly report");
  await page.getByRole("button", { name: "Create workflow" }).click();

  await expect(page.getByRole("alert")).toContainText("couldn't create");
  await expect(page.getByLabel("Workflow name")).toHaveValue("Weekly report");
});

test("an unknown address leads back to the workflows", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Go to your workflows" }).click();
  await expect(page.getByLabel("Workflow name")).toBeVisible();
});
