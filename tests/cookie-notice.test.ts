import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement, StrictMode, type ReactNode } from "react";
import ReactDOM from "react-dom";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { CookieChoices, CookieNotice } from "../components/cookie-choices";
import { choiceKey } from "../content/cookie-choice";
import { createNoticeCheck } from "../content/cookie-notice";

Object.assign(globalThis, { self: globalThis, IS_REACT_ACT_ENVIRONMENT: true });

function storage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

test("onward navigation hides the notice without consent and leaves settings available", async (t) => {
  const sessionStorage = storage();
  const localStorage = storage();
  const browser = Object.assign(new EventTarget(), {
    localStorage,
    sessionStorage,
    location: { hostname: "localhost" },
  });
  Object.assign(globalThis, {
    window: browser,
    document: new EventTarget(),
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
  });
  // Render the portal inline so we can exercise the actual footer and notice.
  t.mock.method(ReactDOM, "createPortal", (content: ReactNode) => content);
  const page = (value: string) =>
    createElement(
      StrictMode,
      null,
      createElement(
        PathnameContext.Provider,
        { value },
        createElement(CookieChoices),
      ),
    );
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(page("/"));
  });
  t.after(async () => {
    await act(async () => tree.unmount());
  });
  const settings = () =>
    tree.root.findByProps({ className: "cookie-settings" });
  function assertSettings(expanded: boolean) {
    assert.equal(settings().props["aria-expanded"], expanded);
    assert.equal(
      settings().props["aria-controls"],
      expanded ? "cookie-choices" : undefined,
    );
    assert.equal(tree.root.findAllByType("h2").length, expanded ? 1 : 0);
    if (expanded) {
      assert.equal(tree.root.findByType("aside").props.id, "cookie-choices");
    }
  }
  assertSettings(false);
  assert.match(tree.root.findByType("a").props.href, /^\/privacy\/?$/);
  assert.deepEqual(
    [...sessionStorage.values],
    [["jj-lowery-cookie-notice-seen", "1"]],
  );
  await act(async () => {
    browser.dispatchEvent(new Event("pageshow"));
  });
  assert.equal(tree.root.findAllByType("aside").length, 1);
  await act(async () => settings().props.onClick());
  assertSettings(true);
  await act(async () => tree.update(page("/privacy/")));
  assertSettings(false);
  assert.equal(tree.root.findAllByType("aside").length, 0);
  await act(async () => tree.update(page("/")));
  assert.equal(tree.root.findAllByType("aside").length, 0);
  assert.equal(createNoticeCheck()(), false, "another document in this tab");
  assert.equal(localStorage.values.size, 0);
  assert.equal(window.dataLayer, undefined);
  await act(async () => settings().props.onClick());
  const choices = () =>
    tree.root
      .findByProps({ className: "cookie-actions" })
      .findAllByType("button");
  assert.deepEqual(
    choices().map((b) => b.children[0]),
    ["Essential only", "Allow analytics"],
  );
  await act(async () => choices()[1].props.onClick());
  assertSettings(false);
  assert.equal(localStorage.getItem(choiceKey), "analytics");
  await act(async () => settings().props.onClick());
  assert.equal(choices()[1].props["aria-pressed"], true);
  await act(async () => choices()[0].props.onClick());
  assert.equal(localStorage.getItem(choiceKey), "essential");
  await act(async () => settings().props.onClick());
  t.mock.method(localStorage, "setItem", () => {
    throw Error("read-only");
  });
  await act(async () => choices()[1].props.onClick());
  assert.equal(tree.root.findByProps({ role: "status" }).type, "p");
  assertSettings(true);
  await act(async () => settings().props.onClick());
  assertSettings(false);
  assert.equal(tree.root.findAllByType("aside").length, 0);
  Object.defineProperty(browser, "sessionStorage", {
    get() {
      throw Error("blocked");
    },
  });
  const blocked = createNoticeCheck();
  assert.equal(blocked(), true);
  assert.equal(blocked(), false);
  assert.equal(localStorage.getItem(choiceKey), "essential");
});

test("Accept cookies opts in and the accessible close control chooses essential only", async () => {
  const decisions: string[] = [];
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      createElement(CookieNotice, {
        choose: (choice) => decisions.push(choice),
      }),
    );
  });
  const [accept, close] = tree.root.findAllByType("button");
  assert.deepEqual(accept.children, ["Accept cookies"]);
  assert.deepEqual(close.children, ["×"]);
  assert.equal(close.props.title, "Essential only");
  assert.equal(close.props["aria-label"], "Essential only");
  accept.props.onClick();
  close.props.onClick();
  assert.deepEqual(decisions, ["analytics", "essential"]);
  await act(async () => tree.unmount());
});
