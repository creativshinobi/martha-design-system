import type { Preview } from "@storybook/react";
import "../build/martha-all.css";
import "./preview.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: { title: "Theme", icon: "contrast", items: [{ value: "light", title: "Light" }, { value: "dark", title: "Dark" }], dynamicTitle: true },
    },
    mode: {
      description: "Responsive mode (v2 tokens and fields)",
      toolbar: { title: "Mode", icon: "mobile", items: [{ value: "auto", title: "Auto (by width)" }, { value: "mobile", title: "Mobile" }, { value: "desktop", title: "Desktop" }, { value: "desktop-compact", title: "Desktop compact" }], dynamicTitle: true },
    },
    density: {
      description: "Density",
      toolbar: { title: "Density", icon: "component", items: [{ value: "comfortable", title: "Comfortable (web, mobile)" }, { value: "compact", title: "Compact (back-office)" }], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light", density: "comfortable", mode: "auto" },
  decorators: [
    (Story, context) => {
      const { theme, density, mode } = context.globals;
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.setAttribute("data-density", density);
      if (mode && mode !== "auto") document.documentElement.setAttribute("data-mode", mode);
      else document.documentElement.removeAttribute("data-mode");
      return (
        <div className="m-root sb-canvas" data-theme={theme} data-density={density}>
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true },
    a11y: { test: "error" },
    options: {
      storySort: { order: ["Introduction", "Foundations", ["Overview", "Colors", "Typography", "Dimensions", "Motion"], "Actions", "Fields", "AI", "Credits", "Feedback", "Overlays", "Navigation", "Progress", "Display", "Layout", "Back-office"] },
    },
  },
};

export default preview;
