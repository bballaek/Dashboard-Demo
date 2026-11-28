"use client";

import { useEffect, useRef, useState } from "react";

export function useActionFeedback(scope = "") {
  const [feedbackScope, setFeedbackScope] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function showFeedback() {
    setFeedbackScope(scope);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedbackScope(null), 1200);
  }

  return { feedbackVisible: feedbackScope === scope, showFeedback };
}
