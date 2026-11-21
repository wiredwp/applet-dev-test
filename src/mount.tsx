// Page of Applet Dev Test. React and react-dom are provided by the app at run
// time (externals of the vite preset). The page calls the applet's own Rust
// method through `ctx.methods`.

import { createElement, useEffect, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { AppletCtx } from "@rightplace/applet-sdk/v2";

const APPLET_ID = "@wiredwp/applet-dev-test";

export interface MountReturn {
  unmount: () => void;
}

interface MountCtxLike extends AppletCtx {
  tabPath?: string;
}

function Page({ ctx }: { ctx: MountCtxLike }) {
  const [message, setMessage] = useState("Calling the hello method...");
  useEffect(() => {
    let live = true;
    ctx.methods[`${APPLET_ID}.hello`]({})
      .then((result) => {
        if (live) setMessage(String((result as { message?: unknown }).message ?? ""));
      })
      .catch((error: unknown) => {
        if (live) setMessage(`hello failed: ${error instanceof Error ? error.message : String(error)}`);
      });
    return () => {
      live = false;
    };
  }, [ctx]);
  return (
    <div className="comp-applet-dev-test-page">
      <h1 className="comp-applet-dev-test-page__title">Applet Dev Test</h1>
      <p className="comp-applet-dev-test-page__message">{message}</p>
    </div>
  );
}

export function mount(container: HTMLElement, ctx: MountCtxLike): MountReturn {
  // Host-managed tabs render their own chrome.
  if (ctx.tabPath === "settings" || ctx.tabPath === "agent" || ctx.tabPath === "automate") {
    return { unmount: () => {} };
  }
  const root: Root = createRoot(container);
  root.render(createElement(Page, { ctx }));
  return { unmount: () => root.unmount() };
}
