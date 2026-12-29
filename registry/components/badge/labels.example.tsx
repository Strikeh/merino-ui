import { Badge, type BadgeHue } from "./badge";

const projects: Array<{ name: string; team: string; hue: BadgeHue }> = [
  { name: "Checkout redesign", team: "Design", hue: "rose" },
  { name: "Offline mode", team: "Mobile", hue: "cobalt" },
  { name: "Seat billing", team: "Finance", hue: "heather" },
  { name: "Help centre", team: "Support", hue: "glacier" },
];

export function Example() {
  return (
    <ul className="grid max-w-md gap-2 text-ui-base text-fg">
      {projects.map((project) => (
        <li key={project.name} className="flex items-center justify-between gap-3">
          <span>{project.name}</span>
          <Badge hue={project.hue}>{project.team}</Badge>
        </li>
      ))}
    </ul>
  );
}
