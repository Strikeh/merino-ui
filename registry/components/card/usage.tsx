import { Button } from "../button/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

export function PlanCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Ten seats, billed yearly.</CardDescription>
      </CardHeader>
      <CardContent>Includes every component and priority support.</CardContent>
      <CardFooter>
        <Button variant="primary">Choose plan</Button>
      </CardFooter>
    </Card>
  );
}
