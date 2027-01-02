# Motion rules

- Motion explains a change: something appeared, moved or was acknowledged. If it explains nothing, drop it.
- Use the duration and easing tokens (`--merino-dur-*`, `--merino-ease-*`, `--merino-spring-*`) or the utilities
  that map them (`ease-ui-enter`). Do not write millisecond values or `cubic-bezier` by hand.
- Enter slower than exit. Overlays enter with the enter tokens and leave with the exit tokens.
- A region a person unfolds in the page never jumps: it takes `--merino-open-fold-time` and
  `--merino-open-fold-ease`, and `--merino-close-fold-time` and `--merino-close-fold-ease` to close. The other
  open and close values (`--merino-open-grow`, `-rise`, `-slide`, `-swap`) are not what Merino's overlays move
  on yet, so an overlay keeps to the line above.
- Animate `opacity`, `transform` and `filter` only. Do not animate width, height or layout properties. The one exception is opening or closing space with `grid-template-rows` from `0fr` to `1fr`, as `fold-open` and `list-enter-leave` do.
- Reduced motion removes scale, translate and overshoot and keeps short fades. Items handle this
  themselves; code you add must honour `prefers-reduced-motion` and `data-motion="reduced"`. With less motion
  an opened region has its height at once and only its content fades in; closing it is immediate.
- Never autoplay motion on page load that repeats. Motion runs once, on a user action or a state change.

## Recipes

Before you write motion, look for a recipe. Each is one install, reads the motion tokens and has its own
reduced-motion branch. Find one with `search_components` (words like animation, transition, enter, exit,
stagger work), read it with `get_component`, install it with `get_install_command`. These are the free
recipes (`list_components` with kind `motion` is the live list, including any Pro choreography):

| Recipe              | Use it for                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `busy-button`       | A submit control for a request that takes a moment                                            |
| `check-draw`        | A checkmark that confirms a finished action, beside text that says the same                   |
| `drag-glide`        | A row or canvas a mouse drags that glides on and can rest on snap points                      |
| `error-nudge`       | A field whose entry is rejected and should be noticed at once                                 |
| `fold-open`         | A disclosure, accordion row or details panel that reveals content in the flow of the page     |
| `grow-from-trigger` | A menu, popover or card that opens next to the control that triggered it                      |
| `icon-swap`         | A control whose icon changes with its state, such as copy and copied, or play and pause       |
| `list-enter-leave`  | A to-do list, notification list or tag list where the person adds and removes rows            |
| `number-tick`       | A metric, price or count that changes while the person watches                                |
| `press`             | A card, tile or custom control that is clickable and should feel physical                     |
| `reorder-glide`     | A list that is sorted, filtered or reordered by a control or a drop                           |
| `rise-in`           | A panel, card or list that appears when a page or section first renders                       |
| `skeleton-reveal`   | A card, profile or table that loads data after the page is shown                              |
| `slide-from-edge`   | A side panel, drawer or bottom sheet anchored to one edge of its container                    |
| `sliding-indicator` | A tab strip, navigation bar or segmented control with one active item and an underline or bar |
| `step-forward-back` | A checkout, onboarding or setup flow with Next and Back                                       |
| `text-swap`         | A status or label that changes with state, such as Save and Saved                             |

A recipe's `whenNotToUse` names the neighbour to use instead; read it before you install.

## Check, fix, check again

When you write motion yourself (CSS or TSX), run the check before you hand the code over:

1. Call `check_motion` with the CSS or TSX text (up to 60,000 characters). It is free, deterministic and stores nothing.
2. Read each finding: the line, the rule and the fix. The fix names a token (`--merino-dur-base`, `ease-ui-exit`) or a recipe.
3. Apply the fixes. Prefer the recipe over hand-written motion when one is named.
4. Call `check_motion` again with the new code. Stop when it returns no findings.
5. A clean result only means none of these patterns was found. Still test the motion with the system reduced-motion setting and with `data-motion="reduced"`.

It finds: raw durations or curves, `transition: all`, animated layout properties (width, height, top,
left, margin), no reduced-motion branch, an exit slower than its enter, and looping motion that starts
on load. It reads text only, so it cannot tell whether the motion explains anything or whether reduced motion really works; the rules above still apply.
