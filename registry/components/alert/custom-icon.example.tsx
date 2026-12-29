import { Alert, AlertDescription, AlertTitle } from "./alert";

export function Example() {
  return (
    <div className="grid max-w-xl gap-3">
      <Alert
        tone="warning"
        icon={
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <circle cx="8" cy="8" r="5.5" />
            <path d="M8 5v3.5l2 1.5" />
          </svg>
        }
      >
        <AlertTitle>Trial ends soon</AlertTitle>
        <AlertDescription>Your trial ends in 3 days.</AlertDescription>
      </Alert>
      <Alert tone="neutral" icon={null}>
        <AlertTitle>No icon</AlertTitle>
        <AlertDescription>Pass null to hide the icon and keep the text aligned.</AlertDescription>
      </Alert>
    </div>
  );
}
