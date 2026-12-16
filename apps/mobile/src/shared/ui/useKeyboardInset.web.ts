import { useEffect, useState } from "react";

export function useKeyboardInset() {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) {
      return;
    }
    function measure(visible: VisualViewport) {
      const visibleHeight = visible.height * visible.scale;
      setInset(Math.max(0, Math.round(document.documentElement.clientHeight - visibleHeight)));
    }
    const onResize = () => measure(viewport);
    viewport.addEventListener("resize", onResize);
    return () => viewport.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (inset === 0) {
      return;
    }
    window.scrollTo(0, 0);
    document.activeElement?.scrollIntoView({ block: "center" });
  }, [inset]);

  return inset;
}
