import { expect, test } from "@playwright/test";

test("build a graph: add two nodes, connect them, delete one", async ({
  page,
}) => {
  await page.goto("/workflows/any-id");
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
  await page.goto("/workflows/any-id");
  const addBranch = page.getByRole("button", { name: "Add Branch" });
  // Each node goes 300px to the right of the last, so the ninth would start far off screen.
  for (let added = 0; added < 9; added++) {
    await addBranch.click();
  }

  await expect(
    page.getByRole("group", { name: "Branch" }).last(),
  ).toBeInViewport();
});

test("adding nodes quickly doesn't change the zoom", async ({ page }) => {
  await page.goto("/workflows/any-id");
  const addBranch = page.getByRole("button", { name: "Add Branch" });
  // Faster than the canvas slides, so most clicks land in the middle of a slide.
  for (let added = 0; added < 9; added++) {
    await addBranch.click();
  }

  // Once the last slide is over.
  await expect(
    page.getByRole("group", { name: "Branch" }).last(),
  ).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() =>
      page
        .locator(".react-flow__viewport")
        .evaluate(
          (viewport) => new DOMMatrix(getComputedStyle(viewport).transform).a,
        ),
    )
    .toBe(1);
});

test("a node that gets keyboard focus is brought out from under the palette", async ({
  page,
}) => {
  await page.goto("/workflows/any-id");
  const addTransform = page.getByRole("button", { name: "Add Transform" });
  for (let added = 0; added < 4; added++) {
    await addTransform.click();
  }
  const nodes = page.getByRole("group", { name: "Transform" });
  await expect(nodes.last()).toBeInViewport({ ratio: 1 });
  const palette = await page
    .getByRole("region", { name: "Node palette" })
    .boundingBox();
  const paletteEnd = (palette?.x ?? 0) + (palette?.width ?? 0);

  // "Add Transform" is the last palette button, so the next stops are the first two nodes.
  for (const node of [nodes.nth(0), nodes.nth(1)]) {
    await page.keyboard.press("Tab");
    await expect(node).toBeFocused();
    await expect
      .poll(async () => (await node.boundingBox())?.x)
      .toBeGreaterThanOrEqual(paletteEnd);
  }
});
