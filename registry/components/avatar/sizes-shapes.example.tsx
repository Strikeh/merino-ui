import { Avatar, AvatarFallback, AvatarImage, type AvatarSize } from "./avatar";

const nadia = new URL("./pictures/nadia-berg.webp", import.meta.url).href;

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      {(["circle", "square"] as const).map((shape) => (
        <div key={shape} className="flex items-end gap-3">
          {sizes.map((size) => (
            <Avatar key={size} size={size} shape={shape}>
              <AvatarImage src={nadia} alt="Nadia Berg" />
              <AvatarFallback>NB</AvatarFallback>
            </Avatar>
          ))}
        </div>
      ))}
    </div>
  );
}
