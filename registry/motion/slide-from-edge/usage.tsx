import "./slide-from-edge.css";

export function SidePanel({ open }: { open: boolean }) {
  return (
    <aside
      aria-label="Filters"
      data-merino-slide
      data-edge="right"
      data-state={open ? "open" : "closed"}
      inert={!open}
      style={{ position: "absolute", insetBlock: 0, right: 0, width: "50%" }}
    >
      Filters
    </aside>
  );
}
