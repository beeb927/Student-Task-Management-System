import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("task completion through subtasks survives a browser refresh", async ({ page }) => {
  const email = `planner-${randomUUID()}@example.com`;
  const password = randomUUID();
  const title = "Prepare database assignment";
  const steps = ["Draft the queries", "Review the results"];

  await page.goto("/register");
  await page.getByPlaceholder("Name", { exact: true }).fill("Browser test student");
  await page.getByPlaceholder("Email", { exact: true }).fill(email);
  await page.getByPlaceholder("Password (min 6 characters)", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByPlaceholder("Email", { exact: true }).fill(email);
  await page.getByPlaceholder("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "+ New task", exact: true }).click();
  await page.getByLabel("Task Title", { exact: true }).fill(title);
  await page.getByRole("button", { name: "Create Task", exact: true }).click();
  const task = page.getByRole("listitem").filter({ hasText: title });
  await task.getByRole("button", { name: "Checklist", exact: true }).click();
  const checklist = page.getByRole("heading", { name: `Subtasks: ${title}`, exact: true });
  await expect(checklist).toBeVisible();

  const addInput = page.getByPlaceholder("Add subtask or step...", { exact: true });
  for (const step of steps) {
    await addInput.fill(step);
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("checkbox", { name: step, exact: true })).toBeVisible();
  }

  const first = page.getByRole("checkbox", { name: steps[0], exact: true });
  const second = page.getByRole("checkbox", { name: steps[1], exact: true });
  const completed = page.getByText("Task completed", { exact: true });
  await expect(page.getByText("Subtasks: 0/2 (0%)", { exact: true })).toBeVisible();
  await first.click();
  await expect(first).toBeChecked();
  await expect(page.getByText("Subtasks: 1/2 (50%)", { exact: true })).toBeVisible();
  await expect(completed).toHaveCount(0);
  await second.click();
  await expect(second).toBeChecked();
  await expect(completed).toBeVisible();

  await page.reload();
  await expect(checklist).toBeVisible();
  await expect(first).toBeChecked();
  await expect(second).toBeChecked();
  await expect(completed).toBeVisible();
  await expect(page.getByText("Subtasks: 2/2 (100%)", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /Back to Dashboard/ }).click();
  await expect(page.getByRole("heading", { name: "Completed (1)", exact: true })).toBeVisible();
  await expect(task.getByRole("checkbox", { name: `Mark "${title}" as incomplete` })).toBeChecked();
  await expect(task.getByText("Subtasks: 2/2 (100%)", { exact: true })).toBeVisible();
});
