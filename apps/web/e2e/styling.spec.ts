import { expect, type Locator, test } from "@playwright/test";

// --color-focus and --line-state in tokens.css. The style alone would pass for an invisible ring.
const expectFocusRing = (locator: Locator) =>
  expect(locator).toHaveCSS("outline", "3px solid rgb(18, 71, 184)");

test("an empty canvas asks for the first node, then gets out of the way", async ({
  page,
}) => {
  await page.goto("/workflows/any-id");
  const question = page.getByRole("heading", { name: "What happens first?" });
  const panel = page.getByRole("region", { name: "Node config" });
  await expect(question).toBeVisible();
  await expect(panel).toHaveCount(0);

  await page.getByRole("button", { name: "Add LLM call" }).click();
  await expect(question).toBeHidden();

  await page.getByRole("group", { name: "LLM call" }).click();
  await expect(panel).toBeVisible();
});

test("keyboard focus is visible on the palette and on a node", async ({
  page,
}) => {
  await page.goto("/workflows/any-id");
  const addLlm = page.getByRole("button", { name: "Add LLM call" });

  // The title comes first: it links back to the workflow list.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(addLlm).toBeFocused();
  await expectFocusRing(addLlm);

  await page.keyboard.press("Enter");
  const node = page.getByRole("group", { name: "LLM call" });
  // React Flow hides a node, which also makes it unfocusable, until it has measured it.
  await expect(node).toBeVisible();
  // The palette changed its layout, but must not have dropped the focus.
  await expect(addLlm).toBeFocused();
  // Past the three other palette buttons, to the new node.
  for (let pressed = 0; pressed < 4; pressed++) {
    await page.keyboard.press("Tab");
  }
  await expect(node).toBeFocused();
  // React Flow turns this outline off; global.css has to win.
  await expectFocusRing(node);
});

test("the canvas jumps instead of sliding when reduced motion is on", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Narrow enough that the second node only fits if the canvas moves.
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto("/workflows/any-id");
  const addBranch = page.getByRole("button", { name: "Add Branch" });
  await addBranch.click();
  await expect(page.getByRole("group", { name: "Branch" })).toBeVisible();

  // Records every position the canvas is drawn at, for longer than the slide takes.
  const positions = page.locator(".react-flow__viewport").evaluate(
    (viewport) =>
      new Promise<string[]>((resolve) => {
        const seen = new Set<string>();
        const start = performance.now();
        const record = () => {
          seen.add(getComputedStyle(viewport).transform);
          if (performance.now() - start < 1000) {
            requestAnimationFrame(record);
          } else {
            resolve([...seen]);
          }
        };
        record();
      }),
  );
  await addBranch.click();

  // Only where it was and where it ends up.
  expect(await positions).toHaveLength(2);
});
