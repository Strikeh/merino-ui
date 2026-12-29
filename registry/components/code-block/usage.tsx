import { CodeBlock } from "./code-block";

export function ConfigSnippet({ source }: { source: string }) {
  return <CodeBlock fileName="merino.config.ts" language="ts" code={source} highlightLines={[2]} />;
}
