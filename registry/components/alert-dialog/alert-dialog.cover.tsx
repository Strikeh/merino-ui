import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "./alert-dialog";

export function Cover() {
  return (
    <AlertDialog defaultOpen>
      <AlertDialogContent className="w-[300px]">
        <AlertDialogTitle>Delete Harbour?</AlertDialogTitle>
        <AlertDialogDescription>
          The project and its 48 files go for everyone. This cannot be undone.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
