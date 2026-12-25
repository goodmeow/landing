import type { ReactNode } from "react";

import { ThemeProvider } from "folio-ui-framework";

export function Provider({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
