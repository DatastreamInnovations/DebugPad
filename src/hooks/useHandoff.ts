"use client";

import { useEffect, useEffectEvent } from "react";
import { takeHandoff, type Handoff } from "@/lib/handoff";

/**
 * On mount, receive text that another page handed to this tool, if any.
 * The handoff is consumed, so reloading the page does not repeat it.
 */
export function useHandoff(tool: string, onReceive: (handoff: Handoff) => void) {
  const receive = useEffectEvent(onReceive);

  useEffect(() => {
    const handoff = takeHandoff(tool);
    if (handoff) receive(handoff);
  }, [tool]);
}
