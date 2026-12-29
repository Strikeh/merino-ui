import { Button } from "../button/button";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "./alert";

export function Cover() {
  return (
    <Alert tone="warning" className="w-[292px] shadow-ui-lg">
      <AlertTitle>Your card expires on Friday</AlertTitle>
      <AlertDescription>Add a new one to keep the Team plan.</AlertDescription>
      <AlertActions>
        <Button size="sm">Update card</Button>
      </AlertActions>
    </Alert>
  );
}
