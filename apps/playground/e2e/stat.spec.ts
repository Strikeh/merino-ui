import { testItemMotion } from "./item-motion";

// Intent (parity round 4): when a stat's value changes after the first render, its digits roll
// through number-tick; the first render does not move, and reduced motion, from the system setting
// or data-motion="reduced", changes the figure at once.
testItemMotion("stat", {
  subject: '[data-slot="stat-figure"]',
  act: (page) => page.getByRole("button", { name: "Add a member" }).click(),
  full: ["transform"],
  durations: ["--merino-dur-slow"],
});
