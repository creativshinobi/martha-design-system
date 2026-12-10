import type { Preview } from "@storybook/react";
import "../build/martha-all.css";
import "./preview.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: { title: "Theme", icon: "contrast", items: [{ value: "light", title: "Light" }, { value: "dark", title: "Dark" }], dynamicTitle: true },
    },
    density: {
      description: "Density",
      toolbar: { title: "Density", icon: "component", items: [{ value: "comfortable", title: "Comfortable (web, mobile)" }, { value: "compact", title: "Compact (back-office)" }], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light", density: "comfortable" },
  decorators: [
    (Story, context) => {
      const { theme, density } = context.globals;
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.setAttribute("data-density", density);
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
      storySort: { order: ["Introduction", "Foundations", ["Colors", "Typography"], "Actions", "Fields", "AI", "Credits", "Feedback", "Overlays", "Navigation", "Progress", "Display", "Layout", "Back-office"] },
    },
  },
};

export default preview;
