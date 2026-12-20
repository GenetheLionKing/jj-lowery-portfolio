export const choiceKey = "jj-lowery-cookie-choice-v1";
export type CookieChoice = "essential" | "analytics";

// A failed write must never let an old "allow" win on the next navigation.
let writeFailed = false;

export function readChoice(): CookieChoice | null {
  if (writeFailed) return null;
  try {
    const value = window.localStorage.getItem(choiceKey);
    return value === "analytics" || value === "essential" ? value : null;
  } catch {
    return null;
  }
}

export function saveChoice(choice: CookieChoice) {
  try {
    window.localStorage.setItem(choiceKey, choice);
    writeFailed = window.localStorage.getItem(choiceKey) !== choice;
  } catch {
    writeFailed = true;
  }
  if (writeFailed) {
    try {
      window.localStorage.removeItem(choiceKey);
    } catch {
      // Keep analytics off in this document even if storage is blocked.
    }
  }
  return !writeFailed;
}
