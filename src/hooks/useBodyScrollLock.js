import { useEffect } from "react";

const LOCK_COUNT_KEY = "rcScrollLockCount";
const PREV_OVERFLOW_KEY = "rcPrevOverflow";

export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked || typeof document === "undefined") return undefined;

    const { body } = document;
    const currentCount = Number(body.dataset[LOCK_COUNT_KEY] || "0");

    if (currentCount === 0) {
      body.dataset[PREV_OVERFLOW_KEY] = body.style.overflow || "";
      body.style.overflow = "hidden";
    }
    body.dataset[LOCK_COUNT_KEY] = String(currentCount + 1);

    return () => {
      const nextCount = Math.max(0, Number(body.dataset[LOCK_COUNT_KEY] || "1") - 1);
      if (nextCount === 0) {
        body.style.overflow = body.dataset[PREV_OVERFLOW_KEY] ?? "";
        delete body.dataset[LOCK_COUNT_KEY];
        delete body.dataset[PREV_OVERFLOW_KEY];
      } else {
        body.dataset[LOCK_COUNT_KEY] = String(nextCount);
      }
    };
  }, [isLocked]);
}
