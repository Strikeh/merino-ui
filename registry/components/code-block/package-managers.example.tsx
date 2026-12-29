import { Tabs, TabsList, TabsPanel, TabsTab } from "../tabs/tabs";
import { CodeBlock } from "./code-block";

const commands = {
  pnpm: "pnpm add @base-ui/react",
  npm: "npm install @base-ui/react",
  yarn: "yarn add @base-ui/react",
};

export function Example() {
  return (
    <Tabs defaultValue="pnpm" className="w-full max-w-md">
      <TabsList aria-label="Package manager">
        {Object.keys(commands).map((manager) => (
          <TabsTab key={manager} value={manager}>
            {manager}
          </TabsTab>
        ))}
      </TabsList>
      {Object.entries(commands).map(([manager, command]) => (
        <TabsPanel key={manager} value={manager}>
          <CodeBlock code={command} fileName="Terminal" lineNumbers={false} />
        </TabsPanel>
      ))}
    </Tabs>
  );
}
