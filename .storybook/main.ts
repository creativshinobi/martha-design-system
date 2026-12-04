import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../react/docs/*.mdx", "../react/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-essentials", "@storybook/addon-a11y"],
  framework: { name: "@storybook/react-vite", options: {} },
  staticDirs: [{ from: "../assets", to: "/assets" }],
  core: { disableTelemetry: true },
  docs: { defaultName: "Docs" },
};

export default config;
