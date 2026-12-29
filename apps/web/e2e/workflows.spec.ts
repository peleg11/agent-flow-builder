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
  await page.goto("/");
  await createWorkflow(page, first);
  await createWorkflow(page, second);

  await page.getByRole("link", { name: first }).click();
  await page.getByRole("button", { name: "Add LLM call" }).click();
  await expect(page.getByRole("group", { name: "LLM call" })).toBeVisible();

  await page.getByRole("link", { name: "Agent Flow Builder" }).click();
  await page.getByRole("link", { name: second }).click();
  await expect(
    page.getByRole("heading", { name: "What happens first?" }),
  ).toBeVisible();

  await page.goto("/");
  await deleteWorkflow(page, first);
  await deleteWorkflow(page, second);
});

// What the dev proxy answers while the API is down: a 502 with an empty body.
const apiDown = { status: 502, body: "" };
// TanStack Query retries a failed load for about 7 seconds before the error shows.
const afterRetries = { timeout: 15_000 };

test("a failed load can be retried", async ({ page }) => {
  await page.route("**/api/workflows", (route) => route.fulfill(apiDown));
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(
    "couldn't load your workflows",
    afterRetries,
  );

  await page.unroute("**/api/workflows");
  await page.route("**/api/workflows", (route) => route.fulfill({ json: [] }));
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByText("No workflows yet")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("a failed refresh keeps the list on screen", async ({ page }) => {
  const workflow = {
    id: randomUUID(),
    name: "Weekly report",
    updated_at: "2026-12-29T10:00:00Z",
  };
  let isDown = false;
  await page.route("**/api/workflows", (route) => {
    if (route.request().method() === "POST") {
      isDown = true;
      return route.fulfill({ status: 201, json: {} });
    }
    return route.fulfill(isDown ? apiDown : { json: [workflow] });
  });
  await page.goto("/");
  await page.getByLabel("Workflow name").fill("Another one");
  await page.getByRole("button", { name: "Create workflow" }).click();

  await expect(page.getByRole("alert")).toContainText(
    "may be out of date",
    afterRetries,
  );
  await expect(page.getByRole("link", { name: workflow.name })).toBeVisible();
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
