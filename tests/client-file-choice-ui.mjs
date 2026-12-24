import assert from "node:assert/strict";

export async function checkFileChoices(page, mode) {
  const question = {
    id: "first", item: "cosmetics mod", instance: "Matcha 26.3 Performance",
    current: [{ name: "bloom-cosmetics-26.3.jar", detail: "In this instance · 6f147f9e53" }],
    incoming: { name: "bloom-cosmetics-26.3.jar", detail: "Delight · Minecraft 26.3 · 623e556246" },
    note: "Keep your copy or use Delight’s version. Replacing saves your original in Delight Backups in this instance.",
  };
  const open = async items => page.evaluate(values => {
    window.reviewQueue = values;
    const events = window.pageEvents;
    const cb = events.callbacks.get(events.listeners.get("instance-file-choices-changed"));
    if (!cb) throw Error("Missing file choice listener");
    cb({ event: "instance-file-choices-changed", payload: null });
  }, items);
  const dialog = page.locator("dialog.file-choice[open]");
  const action = name => dialog.getByRole("button", {name, exact:true});
  const long = { ...question, id: "second", item:"mod",
    current:[question.current[0], {name: "very-long-".repeat(19) + ".jar", detail: "Fabric · 2.0"}] };
  await open([question, long]);
  await dialog.waitFor();
  await action("Keep current").waitFor();
  assert.ok(await action("Keep current").evaluate(node => node === document.activeElement));
  assert.ok(await dialog.evaluate(node => node.matches(":modal") && node.scrollWidth <= node.clientWidth + 1));
  // A focus refresh with a missing native response must keep the unresolved question.
  await open(null);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.ok(await action("Keep current").evaluate(node => node === document.activeElement));
  await open([question, long]);
  if (process.env.CLIENT_CHOICE_CAPTURE) {
    await dialog.screenshot({path: process.env.CLIENT_CHOICE_CAPTURE + "/" + mode + ".png", animations:"disabled"});
  }
  await action("Keep current").click();
  await action("Keep selected").waitFor();
  assert.ok(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
  await dialog.getByRole("radio").last().check();
  await action("Keep selected").click();
  await dialog.waitFor({state:"hidden"});
  await open([{...question,id:"third"}]);
  await action("Replace").click();
  await dialog.waitFor({state:"hidden"});
  await open([{...question,id:"fourth"}]);
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({state:"hidden"});
  await open([{...question,id:"fifth"}]);
  await dialog.waitFor();
  await open([]);
  await dialog.waitFor({state:"hidden"});
  assert.deepEqual(await page.evaluate(() => window.reviewReplies.splice(0)), [
    {id:"first",choice:{action:"keep",index:0}}, {id:"second",choice:{action:"keep",index:1}},
    {id:"third",choice:{action:"replace"}}, {id:"fourth",choice:{action:"cancel"}},
  ]);
  console.log("PASS",mode,"choice modal, focus, queue, long names, keep, select, replace, Esc, external cancellation");
}
