import { expect, test } from "@playwright/test";

test("build a graph: add two nodes, connect them, delete one", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add LLM call" }).click();
  await page.getByRole("button", { name: "Add Transform" }).click();

  const llm = page.getByRole("group", { name: "LLM call" });
  const transform = page.getByRole("group", { name: "Transform" });
  const edges = page.getByRole("group", { name: /^Edge from/ });

  // Handles have no ARIA role, so React Flow's class names are the only way to find them.
  await llm
    .locator(".react-flow__handle.source")
    .dragTo(transform.locator(".react-flow__handle.target"));
  await expect(edges).toHaveCount(1);

  await llm.click();
  await page.keyboard.press("Backspace");

  await expect(llm).toHaveCount(0);
  await expect(transform).toBeVisible();
  // Only checks the screen. Editor.test.tsx checks the edge also leaves the editor state.
  await expect(edges).toHaveCount(0);
});

test("a new node is brought into view, even past the edge of the canvas", async ({
  page,
}) => {
  await page.goto("/");
  const addBranch = page.getByRole("button", { name: "Add Branch" });
  // Each node goes 300px to the right of the last, so the ninth would start far off screen.
  for (let added = 0; added < 9; added++) {
    await addBranch.click();
  }

  await expect(
    page.getByRole("group", { name: "Branch" }).last(),
  ).toBeInViewport();
});
