"use client";

import { Breadcrumb } from "./breadcrumb";

export function Example() {
  return (
    <Breadcrumb
      labels={{ nav: "Fil d’Ariane", more: (count) => `Afficher ${count} niveaux masqués` }}
      maxItems={3}
      items={[
        { label: "Accueil", href: "#accueil" },
        { label: "Catalogue", href: "#catalogue" },
        { label: "Cuisine", href: "#cuisine" },
        { label: "Poêle en fonte" },
      ]}
    />
  );
}
