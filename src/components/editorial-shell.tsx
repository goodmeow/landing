import type { ReactNode } from "react";
import type { MastheadSection } from "@goodmeow-prj/folio-ui-prj";

import { useCallback, useState } from "react";
import {
  GridOverlay,
  MastheadBand,
  ThemePanel,
  useEditorialShortcuts,
} from "@goodmeow-prj/folio-ui-prj";
import { Link, useLocation } from "react-router-dom";

import { SiteFooter } from "@/components/site-footer";

export interface EditorialShellProps {
  folio?: string;
  title: string;
  sections?: readonly MastheadSection[];
  activeSection?: number;
  onNavigateSection?: (index: number) => void;
  subpageNav?: "gateway" | "not-found";
  children: ReactNode;
}

export function EditorialShell({
  folio = "",
  title,
  sections,
  activeSection,
  onNavigateSection,
  subpageNav,
  children,
}: Readonly<EditorialShellProps>) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [gridVisible, setGridVisible] = useState(false);
  const location = useLocation();
  const pathname = location.pathname;
  let pathEnd = pathname.length;

  while (pathEnd > 0 && pathname[pathEnd - 1] === "/") {
    pathEnd -= 1;
  }
  const normalizedPath = pathname.slice(0, pathEnd).toLowerCase() || "/";

  const handleOpenThemes = useCallback(() => {
    setThemeOpen(true);
  }, []);

  const handleCloseThemes = useCallback(() => {
    setThemeOpen(false);
  }, []);

  const handleToggleGrid = useCallback(() => {
    setGridVisible((prev) => !prev);
  }, []);

  const handleHideGrid = useCallback(() => {
    setGridVisible(false);
  }, []);

  useEditorialShortcuts({
    activeIndex: activeSection,
    onEscape: handleHideGrid,
    onNavigate: onNavigateSection,
    onToggleGrid: handleToggleGrid,
    sectionCount: sections?.length,
  });

  return (
    <div className="gm-shell">
      <a className="gm-skip-link" href="#main-content">
        Skip to content
      </a>

      <MastheadBand
        actionLabel="Themes"
        activeSection={activeSection}
        className="gm-band"
        folio={folio}
        logo={
          <Link className="gm-band-brand" to="/">
            goodmeow.my.id
          </Link>
        }
        sections={sections}
        title={title}
        onAction={handleOpenThemes}
        onNavigate={onNavigateSection}
      />

      {subpageNav ? (
        <nav aria-label="Subpage navigation" className="gm-subbar">
          <div className="gm-subbar-inner">
            <Link to="/">← goodmeow.my.id</Link>
            {subpageNav === "gateway" ? (
              <div className="gm-subbar-links">
                <Link
                  aria-current={
                    normalizedPath === "/stream" ? "page" : undefined
                  }
                  to="/stream"
                >
                  Gateway
                </Link>
                <Link
                  aria-current={
                    normalizedPath === "/privacy" ? "page" : undefined
                  }
                  to="/privacy"
                >
                  Privacy
                </Link>
              </div>
            ) : null}
          </div>
        </nav>
      ) : null}

      <main className="gm-main" id="main-content" tabIndex={-1}>
        {children}
      </main>

      <SiteFooter />

      <ThemePanel open={themeOpen} onClose={handleCloseThemes} />
      <GridOverlay visible={gridVisible} />
    </div>
  );
}
