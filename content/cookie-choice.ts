export const choiceKey = "jj-lowery-cookie-choice-v1";
export type CookieChoice = "essential" | "analytics";

// A failed write must never let an old "allow" win on the next navigation.
let writeFailed = false;
let probeKey: string | undefined;

// Test a private scratch key, never the shared decision. Another tab might
// withdraw while this document checks whether storage is writable.
function writable(storage: Storage) {
  probeKey ??= choiceKey + "-probe-" + crypto.randomUUID();
  if (storage.getItem(probeKey) !== null) return false;
  storage.setItem(probeKey, "1");
  try {
    if (storage.getItem(probeKey) !== "1") return false;
  } finally {
    storage.removeItem(probeKey);
  }
  return storage.getItem(probeKey) === null;
}

export function readChoice(): CookieChoice | null {
  if (writeFailed) return null;
  try {
    const storage = window.localStorage;
    let value = storage.getItem(choiceKey);
    if (value === "analytics") {
      if (!writable(storage)) return null;
      value = storage.getItem(choiceKey);
    }
    return value === "analytics" || value === "essential" ? value : null;
  } catch {
    return null;
  }
}

export function saveChoice(choice: CookieChoice) {
  try {
    const storage = window.localStorage;
    if (choice === "analytics" && !writable(storage)) {
      writeFailed = true;
      return false;
    }
    storage.setItem(choiceKey, choice);
    // A mismatch may be a concurrent decision. Never remove or retry it.
    writeFailed = storage.getItem(choiceKey) !== choice;
  } catch {
    writeFailed = true;
  }
  return !writeFailed;
}
