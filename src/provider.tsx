import type { ReactNode } from "react";

import { ThemeProvider } from "folio-ui-prj";

export function Provider({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
