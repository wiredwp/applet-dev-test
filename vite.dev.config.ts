import { defineConfig } from "vite";
import { rightplaceAppletDevPreset } from "@rightplace/applet-build/vite-preset";

// The page served to Core Dev by `rprp applet dev` (`pnpm dev`): host
// packages come from the app, and a save remounts the page.
export default defineConfig({
  ...rightplaceAppletDevPreset(),
});
