"use client";

import Button from "@/components/ui/Button";
import { useCallbackRequest } from "./CallbackProvider";

/** Drop-in button for server components that need to open the callback dialog. */
export default function CallbackButton({ packageSlug, title, children = "Request Callback", ...props }) {
  const { openCallback } = useCallbackRequest();
  return (
    <Button type="button" onClick={() => openCallback({ packageSlug, title })} {...props}>
      {children}
    </Button>
  );
}
