import { Card, CardAction, CardContent, CardHeader, CardTitle } from "../card/card";
import { DescriptionItem, DescriptionList } from "./description-list";

export function Example() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Subscription</CardTitle>
        <CardAction>
          <a
            href="#plan"
            className="text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:-my-3.5 pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
          >
            Change plan
          </a>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DescriptionList>
          <DescriptionItem label="Plan">Team, 10 seats</DescriptionItem>
          <DescriptionItem label="Renews">1 January, €120</DescriptionItem>
          <DescriptionItem label="Paid with">Card ending in 4242</DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}
