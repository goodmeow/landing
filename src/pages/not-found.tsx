import type { ReactNode } from "react";

import { useEffect } from "react";
import { Page, Rule, Spread } from "folio-ui-framework";

import { EditorialLink } from "@/components/editorial-link";
import { EditorialShell } from "@/components/editorial-shell";
import { applyPageMeta } from "@/lib/seo";

export default function NotFoundPage(): ReactNode {
  useEffect(() => {
    applyPageMeta({
      description: "The requested page could not be found on goodmeow.my.id.",
      path: "/",
      robots: "noindex, nofollow",
      title: "Page Not Found | goodmeow.my.id",
    });
  }, []);

  return (
    <EditorialShell folio="404" subpageNav="not-found" title="Page Not Found">
      <Spread spined className="gm-spread--compact">
        <Page side="left">
          <p aria-hidden="true" className="gm-kicker">
            STATUS CODE
          </p>
          <p aria-hidden="true" className="gm-404-numeral folio-num">
            404
          </p>
        </Page>

        <Page headlineFirst side="right">
          <p className="gm-kicker">ERROR 404</p>
          <h1 className="gm-display">Looks like you took a wrong turn.</h1>
          <p className="gm-lede">
            The page you&apos;re after doesn&apos;t exist or might have been
            moved. Let&apos;s get you back on track.
          </p>
          <div className="gm-actions">
            <EditorialLink size="md" to="/" variant="solid">
              Go back home
            </EditorialLink>
            <EditorialLink
              external
              href="https://blog.goodmeow.my.id/"
              size="md"
              variant="outline"
            >
              Visit the blog
            </EditorialLink>
          </div>
          <Rule variant="light" />
          <div className="gm-prose">
            <p>
              Need to report an issue? Drop a line via{" "}
              <a href="mailto:aarunalr@pm.me">email</a>.
            </p>
          </div>
        </Page>
      </Spread>
    </EditorialShell>
  );
}
