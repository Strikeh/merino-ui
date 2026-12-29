/** Product name for people; REGISTRY_NAME is the same name where only a slug fits. */
export const PRODUCT_NAME = "Merino UI";

export const REGISTRY_NAME = "merino-ui";

/** Id of the item that holds the code every other item imports as "@merino-ui/core". */
export const CORE_ID = "merino-ui-core";

/** Specifier items use in this repository for the shared code; the build rewrites it. */
export const CORE_SPECIFIER = "@merino-ui/core";

/** Folder, relative to the project (or its src folder), that every installed file lands in. */
export const INSTALL_DIR = "components/merino-ui";

/**
 * The docs site's address, which serves the registry. Registry URLs are absolute because shadcn
 * resolves a bare registryDependencies name against its own default registry, never against the
 * item's origin. Override with --base-url or MERINO_REGISTRY_BASE_URL for previews and local tests.
 */
export const DEFAULT_BASE_URL = "https://merino-ui.com";
