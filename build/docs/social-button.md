# Social button

> Sign-in buttons for Google, Apple, Facebook, Microsoft, GitHub, X and Dribbble, in the words, colours and marks each of them publishes.

Item `social-button`, kind component, category `actions`, free (MIT).

## When to use

- On a sign-in or sign-up page, for each account a person may use.
- In a row of marks under a form, where the words around it say what the marks do.

## When not to use

- To share a page or link to a profile; use a button or a link with its own words.
- For a provider you have not set up; each one asks you to follow its own guidelines and terms.

## Artwork rules

The names and marks belong to the providers. They are not under this library's MIT licence. Whoever shows a sign-in button must follow its provider's rules; read them before you publish, as a provider can change them. The points below are the ones that shaped this button.

### Google button

- Say Sign in, Sign up or Continue with Google; a translation is fine.
- Show the G in its own colours on white, black or grey. A grey or one-colour G is not allowed.
- Make the button at least as prominent as the other providers' buttons.
- The label is set in Google Sans. Load it in your app; without it the label takes your app's font.

The owner's rules: <https://developers.google.com/identity/branding-guidelines>

### Apple button

- Say Sign in, Sign up or Continue with Apple.
- Black or white only: black or outlined on a light page, white on a dark one.
- Make it no smaller than the other sign-in buttons, and at least 140 by 30 px.
- Apple asks for the logo file it gives to developers, which this library may not pass on. The mark drawn here is Simple Icons'; pass Apple's file as mark.

The owner's rules: <https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple>

### Facebook button

- Say Continue or Log in with Facebook.
- Keep the words beside the f logo; a button never carries the logo alone.
- Facebook's blue and white, with the logo at least 16 px wide.

The owner's rules: <https://developers.facebook.com/documentation/facebook-login/userexperience>

### Microsoft button

- Say Sign in with Microsoft, on a sign-up page too.
- Keep the words beside the four squares, and the squares in their own colours.

The owner's rules: <https://learn.microsoft.com/entra/identity-platform/howto-add-branding-in-apps>

### GitHub mark

- The mark is black or white here. Do not alter it or make it your app's own logo.
- GitHub publishes no sign-in button. It asks for permission for uses its page does not name.

The owner's rules: <https://brand.github.com/foundations/logo>

### X logo

- The logo is black or white, never grey or another colour.
- X publishes no sign-in button; the label follows the other providers'.

The owner's rules: <https://about.x.com/en/who-we-are/brand-toolkit>

### Dribbble mark

- Do not alter the mark. Its media kit has it in one dark colour, so it is never white, pink or grey here.
- Dribbble publishes no sign-in button; the pink is its brand colour.

The owner's rules: <https://dribbble.com/media-kit>

## Install

```sh
npx shadcn@latest add @merino-ui/social-button
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/social-button.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`.

## Usage

```tsx
import { SocialButton } from "@/components/merino-ui/social-button";

export function SignInOptions() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SocialButton provider="google" render={<a href="/auth/google" />} />
      <SocialButton provider="apple" variant="filled" render={<a href="/auth/apple" />} />
    </div>
  );
}
```

## Examples

### Sign-in page

Full width, one per line, all the same size: Google and Apple ask not to be smaller than the others.

```tsx
import { SocialButton } from "@/components/merino-ui/social-button";

export function Example() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SocialButton provider="google" />
      <SocialButton provider="facebook" variant="filled" />
      <SocialButton provider="apple" variant="filled" />
    </div>
  );
}
```

### Google

Google's light, dark and neutral themes. The G always keeps its colours; a grey one is not allowed.

```tsx
import { Fragment } from "react";
import { SocialButton } from "@/components/merino-ui/social-button";

const looks = ["outline", "filled", "neutral"] as const;

export function Example() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      {looks.map((look) => (
        <Fragment key={look}>
          <SocialButton provider="google" variant={look} />
          <SocialButton provider="google" variant={look} iconOnly />
        </Fragment>
      ))}
    </div>
  );
}
```

### X

The mark is black or white, never grey.

```tsx
import { Fragment } from "react";
import { SocialButton } from "@/components/merino-ui/social-button";

const looks = ["filled", "outline"] as const;

export function Example() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      {looks.map((look) => (
        <Fragment key={look}>
          <SocialButton provider="x" variant={look} />
          <SocialButton provider="x" variant={look} iconOnly />
        </Fragment>
      ))}
    </div>
  );
}
```

### Dribbble

The mark keeps the colour of Dribbble's media kit on pink, white and grey.

```tsx
import { Fragment } from "react";
import { SocialButton } from "@/components/merino-ui/social-button";

const looks = ["filled", "outline", "neutral"] as const;

export function Example() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      {looks.map((look) => (
        <Fragment key={look}>
          <SocialButton provider="dribbble" variant={look} />
          <SocialButton provider="dribbble" variant={look} iconOnly />
        </Fragment>
      ))}
    </div>
  );
}
```

### Marks only

For the providers that allow it. The words stay as each button's accessible name.

```tsx
import { SocialButton } from "@/components/merino-ui/social-button";

const brands = ["google", "apple", "github", "x", "dribbble"] as const;

export function Example() {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-ui-sm text-fg-muted">Or continue with</p>
      <div className="flex flex-wrap justify-center gap-3">
        {brands.map((brand) => (
          <SocialButton key={brand} provider={brand} action="continue" iconOnly />
        ))}
      </div>
    </div>
  );
}
```

### Signing in

The pressed button shows progress and the others wait.

```tsx
"use client";

import { useEffect, useState } from "react";
import { SocialButton } from "@/components/merino-ui/social-button";

const brands = ["google", "microsoft", "github"] as const;

export function Example() {
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    if (pending === null) return;
    const done = window.setTimeout(() => setPending(null), 2000);
    return () => window.clearTimeout(done);
  }, [pending]);
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      {brands.map((brand) => (
        <SocialButton
          key={brand}
          provider={brand}
          loading={pending === brand}
          disabled={pending !== null && pending !== brand}
          onClick={() => setPending(brand)}
        />
      ))}
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `provider` | `"google" \| "apple" \| "facebook" \| "microsoft" \| "github" \| "x" \| "dribbble"` |  | Whose account the person uses. It sets the mark, the colours and the words. |
| `variant` | `"outline" \| "filled" \| "neutral"` | `"outline"` | Outline is the provider's light button on a light page, filled its strongest one; both turn with the theme where the provider has a pair. Neutral, a grey button with the real mark, exists for Google, GitHub and Dribbble. |
| `action` | `"sign-in" \| "sign-up" \| "continue"` | `"sign-in"` | Which approved phrase the button says. Facebook says Log in or Continue; Microsoft always says Sign in with Microsoft. |
| `size` | `"md" \| "lg"` | `"lg"` | The button's md and lg heights. There is no small one: Apple asks for at least 30 px. |
| `iconOnly` | `boolean` | `false` | The mark alone, with the words as its accessible name. Not for Facebook and Microsoft, whose marks go with their words. |
| `label` | `string` | `the provider's phrase for action` | The phrase in another language. Use the provider's own translation where it publishes one. |
| `mark` | `ReactNode` |  | Replaces the drawn mark, such as with the logo file Apple gives its developers. |
| `loading` | `boolean` | `false` | Ignores presses, sets aria-busy, keeps focus and width. |
| `disabled` | `boolean` | `false` | Blocks presses and fades the whole button, so the mark is not recoloured. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders another element, such as a link to your sign-in route. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. Width and corners are yours; keep the colours. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Enter, Space | Presses the button; Enter alone follows a link. |
| Tab | Moves focus to the button; disabled buttons are skipped. |

## Accessibility

- The mark is decoration; the phrase is the name, on a button that shows the mark alone too.
- Every label has a contrast of at least 4.5 to 1 on its button. Dribbble's pink takes dark words, because white ones do not reach it.
- Loading keeps the name and sets aria-busy, as on the button.

## Motion

The press and the colour fade are the button's own. With reduced motion the button keeps its size when pressed, the spinner stands still, and only colours fade.

## Responsive

Width follows the words, from 140 px, or the container with w-full. On touch devices the height grows to 44 px, and the words and the mark grow with it. In a place too narrow for them, the words take a second line inside the button.

## Notes for AI

- Follow Artwork rules: each provider sets the words, the colours and the use of its mark.
- Do not recolour a mark or restyle the button's colours; className is for width and corners.
- Pass Apple's own logo file as mark where the project has it.
- Give every provider on a page the same size.
- For a sign-in route on your server, use render={<a href="/auth/google" />}.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- [Separator](https://merino-ui.com/separator/markdown) (`separator`)
- `sign-in-form`
