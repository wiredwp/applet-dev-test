import { defineConfig } from "vite";
import { rightplaceAppletPreset } from "@rightplace/applet-build/vite-preset";

export default defineConfig({
  ...rightplaceAppletPreset(),
});
