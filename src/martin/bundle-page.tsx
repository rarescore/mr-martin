import { useEffect } from "react";

export function BundlePage() {
  useEffect(() => {
    window.location.replace("/#range");
  }, []);
  return null;
}
