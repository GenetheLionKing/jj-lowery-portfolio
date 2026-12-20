// Presentation only. The tab flag carries no consent, URL or identifier.
const noticeKey = "jj-lowery-cookie-notice-seen";

export function createNoticeCheck() {
  let seenInDocument = false;
  return () => {
    if (seenInDocument) return false;
    seenInDocument = true;
    try {
      if (window.sessionStorage.getItem(noticeKey) === "1") return false;
      window.sessionStorage.setItem(noticeKey, "1");
    } catch {
      // Keep the in-memory dismissal across client navigation if storage fails.
    }
    return true;
  };
}
