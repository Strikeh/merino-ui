import { Textarea } from "./textarea";

export function Demo() {
  return (
    <div className="grid max-w-xl gap-5">
      <Textarea
        label="Message"
        placeholder="Tell us what you need"
        description="We reply within one working day."
      />
      <Textarea
        label="Bio"
        defaultValue="Designer and maker."
        maxLength={160}
        showCount
        description="Shown on your public profile."
      />
      <Textarea label="Notes" autoResize rows={2} defaultValue={"Grows\nwith\nits content."} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Textarea label="Small" size="sm" rows={2} defaultValue="Value" />
        <Textarea label="Medium" size="md" rows={2} defaultValue="Value" />
        <Textarea label="Large" size="lg" rows={2} defaultValue="Value" />
      </div>
      <Textarea label="Feedback" defaultValue="Hi" error="Write at least ten characters." />
      <Textarea label="Internal note" disabled defaultValue="Only support can edit this." />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="textarea-field"]:not([data-invalid]):not([disabled])',
  hook: "--merino-field-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: 'textarea[placeholder="Tell us what you need"]' },
  { press: "Tab", expectFocus: 'textarea[maxlength="160"]' },
];
