import { Card, CardContent, CardDescription, CardHeader, CardLink, CardTitle } from "./card";

export function Example() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Outline</CardTitle>
          <CardDescription>A thin border.</CardDescription>
        </CardHeader>
      </Card>
      <Card variant="raised" padding="lg">
        <CardHeader>
          <CardTitle>Raised</CardTitle>
          <CardDescription>Honey sold this month</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-ui-2xl font-(--merino-weight-title) tabular-nums">486 kg</p>
        </CardContent>
      </Card>
      <Card variant="ghost" padding="none">
        <CardHeader>
          <CardTitle>Ghost</CardTitle>
          <CardDescription>No border, no fill and no padding.</CardDescription>
        </CardHeader>
      </Card>
      <Card interactive>
        <CardHeader>
          <CardTitle>
            <CardLink href="#walking-guide">Link card</CardLink>
          </CardTitle>
          <CardDescription>The whole card follows the link in its title.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
