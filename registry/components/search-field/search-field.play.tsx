import { SearchField } from "./search-field";

type Values = Record<string, string | number | boolean>;

const LABEL = "Search projects";

export function Play({ values }: { values: Values }) {
  return (
    <div className="w-full max-w-xs">
      <SearchField
        label={LABEL}
        placeholder="Search projects"
        size={values.size as "sm" | "md" | "lg"}
        showLabel={values.showLabel === true}
      />
    </div>
  );
}

export function snippet() {
  return { props: [`label="${LABEL}"`] };
}
