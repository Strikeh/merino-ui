// The marks of the sign-in providers, as path data, and the colours each provider sets for its button.
// They belong to the providers and are not under this library's licence: whoever shows a button
// follows that provider's own rules. Take a provider's newest file here; never redraw or recolour it.
//   Google     Its sign-in assets: https://developers.google.com/identity/branding-guidelines
//   Apple      Simple Icons (CC0). Apple's own file may not be passed on, so an app adds it as `mark`:
//              https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple
//   Facebook   Simple Icons (CC0), for Meta gives its file only to those who accept its terms:
//              https://developers.facebook.com/documentation/facebook-login/userexperience
//   Microsoft  Its symbol file: https://learn.microsoft.com/entra/identity-platform/howto-add-branding-in-apps
//   GitHub     Octicons (MIT): https://brand.github.com/foundations/logo
//   X          Its brand toolkit: https://about.x.com/en/who-we-are/brand-toolkit
//   Dribbble   Its media kit: https://dribbble.com/media-kit

export type SocialProvider =
  "google" | "apple" | "facebook" | "microsoft" | "github" | "x" | "dribbble";

export type SocialVariant = "filled" | "outline" | "neutral";

export interface SocialPaint {
  fill: string;
  text: string;
  /** Left out where the provider draws no border. */
  edge?: string;
  /** The colour of a mark in one colour; left out, the text's. */
  mark?: string;
}

/** A button on a light page and on a dark one; one paint where both are the same. */
export type SocialLook = SocialPaint | { light: SocialPaint; dark: SocialPaint };

export interface FlatMark {
  viewBox: string;
  /** A path without a colour takes the look's. */
  paths: readonly { d: string; fill?: string }[];
}

/** Google's G: a CSS conic gradient, which SVG has no element for, and blurred glows inside the letter. */
export interface GradientMark {
  viewBox: string;
  letter: string;
  disc: string;
  gradient: string;
  /** Where the gradient lies: its own box is 4211.29 wide, around 0,0. */
  place: string;
  glows: readonly { cx: number; cy: number; rx: number; ry: number; turn?: number; fill: string }[];
}

export interface SocialBrand {
  name: string;
  /** The typeface the provider asks for, used where the app has loaded it. */
  font?: string;
  mark: FlatMark | GradientMark;
  looks: { filled: SocialLook; outline: SocialLook; neutral?: SocialLook };
  /** The provider shows its mark only beside the words, so there is no button with the mark alone. */
  wordsRequired?: boolean;
}

const tokenEdge = "var(--merino-button-secondary-border)";

const googleLight: SocialPaint = { fill: "#ffffff", text: "#1f1f1f", edge: "#747775" };
const googleDark: SocialPaint = { fill: "#131314", text: "#e3e3e3", edge: "#8e918f" };
const microsoftLight: SocialPaint = { fill: "#ffffff", text: "#5e5e5e", edge: "#8c8c8c" };
const microsoftDark: SocialPaint = { fill: "#2f2f2f", text: "#ffffff" };
const blackOnWhite: SocialPaint = { fill: "#ffffff", text: "#000000" };
const whiteOnBlack: SocialPaint = { fill: "#000000", text: "#ffffff" };
const facebookOnWhite: SocialPaint = { fill: "#ffffff", text: "#0866ff" };
const dribbbleOnWhite: SocialPaint = { fill: "#ffffff", text: "#060318" };

/** The app's own outline button, for GitHub and X, which set the colour of their mark only. */
const appOutline = {
  fill: "var(--merino-button-secondary-bg)",
  text: "var(--merino-fg)",
  edge: tokenEdge,
};
const blackOrWhiteMark: SocialLook = {
  light: { ...appOutline, mark: "#000000" },
  dark: { ...appOutline, mark: "#ffffff" },
};

export const socialBrands: Record<SocialProvider, SocialBrand> = {
  google: {
    name: "Google",
    font: '"Google Sans", var(--merino-font-sans)',
    mark: {
      viewBox: "10 10 20 20",
      letter:
        "M29.3987 18.1814H19.9849V22.0445H25.3598C25.1286 23.294 24.4294 24.3596 23.3676 25.0712C22.4746 25.6716 21.3266 26.0211 19.9849 26.0211C17.3864 26.0211 15.1823 24.2666 14.3947 21.9004C14.1952 21.2989 14.0853 20.6599 14.0853 19.9983C14.0853 19.3367 14.1952 18.6966 14.3947 18.0962C15.1823 15.7311 17.3864 13.9755 19.9849 13.9755C21.4524 13.9755 22.767 14.4816 23.8039 15.4713L26.6653 12.6057C24.936 10.9908 22.6786 10 19.9849 10C16.0832 10 12.705 12.2414 11.0618 15.5076C10.383 16.8592 10 18.3834 10 19.9994C10 21.6155 10.383 23.1396 11.0618 24.4913C12.705 27.7597 16.0832 30 19.9849 30C22.6797 30 24.9485 29.1137 26.6018 27.5861C28.4887 25.8452 29.5732 23.2702 29.5732 20.2275C29.5732 19.5182 29.5131 18.835 29.3987 18.1825V18.1814Z",
      disc: "M7.25922 19.7927C7.25922 12.6759 13.0209 6.90668 20.1283 6.90668C27.2357 6.90668 32.9973 12.6759 32.9973 19.7927C32.9973 26.9094 27.2357 32.6786 20.1283 32.6786C13.0209 32.6786 7.25921 26.9094 7.25922 19.7927Z",
      gradient:
        "conic-gradient(from 90deg,#ff4641 0deg,#ff4641 4.14555deg,#3186ff 39.154deg,#3186ff 72.0044deg,#00a5b7 96.7463deg,#0ebc5f 120.897deg,#0ebc5f 154.722deg,#6cc400 179.136deg,#ffcc00 203.588deg,#ffd314 226.915deg,#ffcc00 251.688deg,#ff6a2b 273.129deg,#fd4641 289.305deg,#ff4641 359.593deg,#ff4641 360deg)",
      place: "matrix(0.00804129 -0.00805186 0.00804128 0.00805186 19.6819 19.7927)",
      glows: [
        { cx: 20.0496, cy: 20.2413, rx: 5.39634, ry: 2.83537, turn: 24.4473, fill: "#3186ff" },
        { cx: 33.3538, cy: 18.2155, rx: 7.43918, ry: 3.09357, fill: "#3186ff" },
        { cx: 25.2744, cy: 16.2195, rx: 7.40854, ry: 2.37805, fill: "#ff4641" },
        { cx: 29.5427, cy: 12.9268, rx: 7.40854, ry: 2.37805, fill: "#ff5b8b" },
        { cx: 24.4817, cy: 19.878, rx: 8.5061, ry: 3.10976, fill: "#3186ff" },
        { cx: 25.1842, cy: 14.0197, rx: 4.53882, ry: 2.37805, turn: -28.6599, fill: "#ff4641" },
      ],
    },
    looks: {
      filled: { light: googleDark, dark: googleLight },
      outline: { light: googleLight, dark: googleDark },
      neutral: { fill: "#f2f2f2", text: "#1f1f1f" },
    },
  },
  apple: {
    name: "Apple",
    mark: {
      // The clear space brings the logo to 44% of the button's height, as Apple's own file does.
      viewBox: "-1.7 -1.7 27.4 27.4",
      paths: [
        {
          d: "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
        },
      ],
    },
    looks: {
      filled: { light: whiteOnBlack, dark: blackOnWhite },
      // Apple allows the outline on a light page only; its button for a dark page is plain white.
      outline: { light: { ...blackOnWhite, edge: "#000000" }, dark: blackOnWhite },
    },
  },
  facebook: {
    name: "Facebook",
    mark: {
      viewBox: "0 0 24 24",
      paths: [
        {
          d: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
        },
      ],
    },
    looks: {
      filled: { fill: "#0866ff", text: "#ffffff" },
      outline: { light: { ...facebookOnWhite, edge: tokenEdge }, dark: facebookOnWhite },
    },
    wordsRequired: true,
  },
  microsoft: {
    name: "Microsoft",
    mark: {
      viewBox: "0 0 21 21",
      paths: [
        { d: "M1 1h9v9H1z", fill: "#f25022" },
        { d: "M1 11h9v9H1z", fill: "#00a4ef" },
        { d: "M11 1h9v9h-9z", fill: "#7fba00" },
        { d: "M11 11h9v9h-9z", fill: "#ffb900" },
      ],
    },
    looks: {
      filled: { light: microsoftDark, dark: microsoftLight },
      outline: { light: microsoftLight, dark: microsoftDark },
    },
    wordsRequired: true,
  },
  github: {
    name: "GitHub",
    mark: {
      viewBox: "0 0 24 24",
      paths: [
        {
          d: "M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943",
        },
      ],
    },
    looks: {
      filled: { light: whiteOnBlack, dark: blackOnWhite },
      outline: blackOrWhiteMark,
      neutral: { fill: "#f2f2f2", text: "#000000" },
    },
  },
  x: {
    name: "X",
    mark: {
      viewBox: "-100 -87 1400 1400",
      paths: [
        {
          d: "M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z",
        },
      ],
    },
    looks: {
      filled: { light: whiteOnBlack, dark: blackOnWhite },
      outline: blackOrWhiteMark,
    },
  },
  dribbble: {
    name: "Dribbble",
    // The media kit has the mark in this one colour and asks not to alter it, so every look carries it.
    mark: {
      viewBox: "0 0 64 64",
      paths: [
        {
          d: "M0 31.9942C0 14.3331 14.3227 0 32 0C49.6786 0 64 14.346 64 32.0058C64 49.6669 49.6773 64 32 64H29.4043V63.8845C12.9519 62.5623 0 48.7824 0 31.9942ZM32.7959 58.798C47.2364 58.377 58.8087 46.5357 58.8087 32.0058C58.8087 17.2085 46.8075 5.19039 32 5.19039C17.1912 5.19039 5.19133 17.1983 5.19133 31.9942C5.19133 46.7895 17.2021 58.798 32 58.798H32.7959Z",
          fill: "#060318",
        },
        {
          d: "M19.0444 8.5504C18.6885 8.4384 18.3196 8.3223 17.9352 8.19192L19.6032 3.27673C19.7564 3.32872 20.0323 3.41669 20.3544 3.5194C20.9331 3.70393 21.6609 3.936 22.0944 4.09232L22.1177 4.10071L22.1408 4.10954C22.2594 4.15489 22.3865 4.20297 22.5198 4.25338C23.1913 4.50734 24.0198 4.82067 24.7117 5.14427L24.7425 5.15864L24.8796 5.22718C25.2052 5.379 25.6942 5.61206 26.1015 5.80617C26.3301 5.91515 26.533 6.01185 26.6668 6.07501L26.7287 6.10425L26.789 6.13671C26.803 6.14427 26.8195 6.15307 26.8381 6.16302C26.9784 6.23816 27.2401 6.37818 27.4912 6.53161L27.5601 6.5737L27.5796 6.58735C27.6079 6.60383 27.6467 6.62585 27.6947 6.65254C27.7366 6.67588 27.7769 6.69807 27.8172 6.72024C27.8251 6.72459 27.833 6.72895 27.8409 6.73331C27.8631 6.74553 27.8884 6.75944 27.911 6.77208L27.9126 6.77297C27.9241 6.77938 27.9535 6.79575 27.9874 6.81555C28.018 6.83317 28.0652 6.86007 28.1242 6.89377C28.3047 6.99678 28.5964 7.16324 28.8672 7.32183C29.1462 7.4852 29.572 7.73684 29.8871 7.95772C30.2247 8.16503 30.5958 8.42209 30.8429 8.59324C30.8874 8.62408 30.9279 8.65213 30.9634 8.6766C31.1534 8.79228 31.3394 8.92346 31.4688 9.01621C31.654 9.14891 31.8556 9.29924 32.0394 9.43745C32.1244 9.5013 32.202 9.55988 32.2753 9.61525C32.3729 9.68889 32.4629 9.75684 32.5526 9.82395C32.6266 9.87937 32.6883 9.92504 32.7381 9.96122C32.7627 9.9791 32.7819 9.99283 32.7963 10.003C32.8086 10.0117 32.8144 10.0156 32.8147 10.0158L32.8823 10.0609L32.9475 10.1105C35.8123 12.2928 38.3635 14.8567 40.541 17.7143L40.5431 17.7169L40.5451 17.7196C42.9523 20.8955 44.8529 24.421 46.171 28.1728C50.0981 39.1418 48.9432 51.8142 42.7709 61.8175L38.3527 59.0924C43.6719 50.4716 44.696 39.4477 41.281 29.9155L41.2782 29.9077L41.2755 29.8999C40.1378 26.6593 38.4949 23.6089 36.4095 20.8569C34.5227 18.3816 32.3193 16.1648 29.8537 14.2791C29.7172 14.1845 29.566 14.0722 29.4424 13.9797C29.3488 13.9097 29.2388 13.8267 29.1303 13.7448C29.0574 13.6898 28.9853 13.6354 28.9193 13.5858C28.7411 13.4518 28.5792 13.3313 28.4451 13.2353C28.3256 13.1497 28.2759 13.1181 28.2762 13.1176C28.2763 13.1176 28.2765 13.1176 28.2769 13.1178L28.1996 13.0744L28.1095 13.0133C27.9769 12.9233 27.8588 12.8416 27.7506 12.7667C27.513 12.6023 27.3227 12.4706 27.1296 12.356L27.0032 12.2809L26.886 12.1921C26.8933 12.1976 26.8928 12.1973 26.8825 12.1904C26.8632 12.1776 26.8098 12.1421 26.7098 12.08C26.578 11.9983 26.4164 11.9018 26.2437 11.8006C25.9987 11.6572 25.7756 11.5299 25.5991 11.4292C25.5168 11.3822 25.4446 11.341 25.3851 11.3067L25.3797 11.3036C25.3706 11.2986 25.3572 11.2911 25.337 11.28C25.3308 11.2766 25.324 11.2729 25.3168 11.2689C25.2767 11.2469 25.2232 11.2174 25.1687 11.1871C25.1049 11.1516 25.0275 11.108 24.9522 11.0639C24.911 11.0398 24.8342 10.9946 24.7482 10.9388C24.6425 10.8758 24.5291 10.8149 24.3941 10.7424C24.3921 10.7413 24.3901 10.7402 24.3881 10.7391C24.2266 10.6627 24.0256 10.5669 23.8123 10.4651C23.4109 10.2737 22.9655 10.0614 22.6564 9.91764L22.6231 9.90216L22.4834 9.83233C21.9933 9.60511 21.4065 9.38267 20.7493 9.13349C20.6064 9.07932 20.4602 9.02389 20.3109 8.96687C19.9058 8.82147 19.4851 8.68909 19.0444 8.5504ZM25.3856 11.3069C25.3884 11.3085 25.3897 11.3092 25.3897 11.3092L25.3856 11.3069ZM25.3856 11.3069C25.3884 11.3085 25.3897 11.3092 25.3897 11.3092L25.3856 11.3069Z",
          fill: "#060318",
        },
        {
          d: "M29.9753 20.9031C37.8095 19.4886 45.039 15.0944 49.9836 8.8396L54.0564 12.0581C48.3423 19.2864 40.0009 24.3674 30.8972 26.011L30.8966 26.0111C26.3636 26.8284 21.7063 26.856 17.1601 26.0225C12.6263 25.2144 8.25142 23.5868 4.29461 21.2106L6.96759 16.7612C10.3772 18.8087 14.1561 20.2156 18.0773 20.9137L18.0841 20.9149L18.0909 20.9162C22 21.6336 26.0293 21.6145 29.9747 20.9032",
          fill: "#060318",
        },
        {
          d: "M16.1061 58.3111C20.5381 35.6959 43.5855 23.2062 62.4346 28.3436L61.0692 33.3513C45.0687 28.9903 25.0407 39.714 21.2006 59.3091L16.1061 58.3111Z",
          fill: "#060318",
        },
      ],
    },
    looks: {
      filled: { fill: "#ea4c89", text: "#060318" },
      outline: { light: { ...dribbbleOnWhite, edge: tokenEdge }, dark: dribbbleOnWhite },
      neutral: { fill: "#f2f2f2", text: "#060318" },
    },
  },
};
