import { expect, test } from "@playwright/test";

test("an edited config is still there after selecting another node and coming back", async ({
  page,
}) => {
  await page.goto("/workflows/any-id");
  await page.getByRole("button", { name: "Add LLM call" }).click();
  await page.getByRole("button", { name: "Add Transform" }).click();
  const llm = page.getByRole("group", { name: "LLM call" });
  const panel = page.getByRole("region", { name: "Node config" });

  await llm.click();
  const prompt = panel.getByLabel("Prompt");
  await prompt.pressSequentially("Summarise thiss");
  // Backspace deletes the selected node on the canvas, but must only edit text in a field.
  await prompt.press("Backspace");
  await expect(llm).toBeVisible();

  await page.getByRole("group", { name: "Transform" }).click();
  await expect(panel.getByLabel("Prompt")).toHaveCount(0);
  await panel.getByLabel("Expression").fill("input.upper()");

  await llm.click();
  await expect(panel.getByLabel("Prompt")).toHaveValue("Summarise this");

  await expect(page.getByRole("group", { name: "Transform" })).toContainText(
    "input.upper()",
  );
});

test("MCP arguments must be a JSON object", async ({ page }) => {
  await page.goto("/workflows/any-id");
  await page.getByRole("button", { name: "Add MCP tool" }).click();
  await page.getByRole("group", { name: "MCP tool" }).click();
  const args = page
    .getByRole("region", { name: "Node config" })
    .getByLabel("Arguments (JSON)");

  await args.fill("[1, 2]");
  await args.blur();
  await expect(args).toHaveAccessibleDescription(/JSON object/);

  await args.fill('{"query": "cats"}');
  await expect(args).not.toHaveAttribute("aria-invalid", "true");
});
