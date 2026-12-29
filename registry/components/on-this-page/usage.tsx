import { OnThisPage } from "./on-this-page";

export function ArticleContents() {
  return (
    <OnThisPage
      items={[
        { id: "overview", label: "Overview" },
        { id: "setup", label: "Setup" },
        { id: "options", label: "Options", level: 2 },
        { id: "troubleshooting", label: "Troubleshooting" },
      ]}
    />
  );
}
