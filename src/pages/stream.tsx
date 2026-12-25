import type { ReactNode } from "react";

import { useEffect } from "react";
import { Page, Rule, Spread } from "folio-ui-framework";
import { Link } from "react-router-dom";

import { EditorialLink } from "@/components/editorial-link";
import { EditorialShell } from "@/components/editorial-shell";
import { applyPageMeta } from "@/lib/seo";

const PAGE_TITLE = "Multi-Stream Gateway | goodmeow.my.id";
const PAGE_DESCRIPTION =
  "Multi-Stream Gateway by Harun Al Rasyid — a self-hosted RTMP relay that broadcasts one OBS stream to YouTube, Twitch, and TikTok, with OAuth scope and access details.";

interface PipelineStep {
  index: string;
  title: string;
  body: ReactNode;
}

const STEPS: readonly PipelineStep[] = [
  {
    index: "01",
    title: "Publish",
    body: (
      <>
        Point OBS at <code>rtmp://rtmp.goodmeow.my.id:1935/live</code> and use
        the private stream key from the dashboard.
      </>
    ),
  },
  {
    index: "02",
    title: "Relay",
    body: "The gateway validates the key, then starts one encoder for each enabled destination.",
  },
  {
    index: "03",
    title: "Go live",
    body: "The YouTube broadcast is created, bound, and transitioned automatically. Twitch and TikTok receive the same feed.",
  },
];

export default function StreamPage(): ReactNode {
  useEffect(() => {
    applyPageMeta({
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: "/stream",
    });
  }, []);

  return (
    <EditorialShell
      folio="002"
      subpageNav="gateway"
      title="Multi-Stream Gateway"
    >
      <Spread spined className="gm-spread--compact">
        <Page headlineFirst side="left">
          <p className="gm-kicker">01 / RTMP RELAY</p>
          <h1 className="gm-display">Multi-Stream Gateway</h1>
          <p className="gm-lede">
            A self-hosted RTMP relay that takes one live stream from OBS and
            publishes it to YouTube, Twitch, and TikTok at the same time.
          </p>
          <Rule variant="light" />
          <div className="gm-actions">
            <EditorialLink
              external
              href="https://stream.goodmeow.my.id"
              size="md"
              variant="solid"
            >
              Open dashboard
            </EditorialLink>
            <EditorialLink size="md" to="/privacy" variant="outline">
              Privacy Policy
            </EditorialLink>
          </div>
        </Page>

        <Page side="right">
          <p className="gm-kicker">RELAY PIPELINE</p>
          <h2>How it works</h2>
          <ol className="gm-ledger">
            {STEPS.map((step) => (
              <li key={step.index} className="gm-ledger-row">
                <span className="folio-num">{step.index}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Page>
      </Spread>

      <Spread spined className="gm-spread--compact">
        <Page side="left">
          <p className="gm-kicker">02 / OAUTH SCOPE</p>
          <div className="gm-prose">
            <section>
              <h2>YouTube integration</h2>
              <p>
                Connecting a Google account grants the{" "}
                <code>youtube.force-ssl</code> scope. The gateway uses it only
                to create and manage live broadcasts on the channel that
                authorized it: insert a broadcast and stream, bind them, set the
                title, description, and privacy status, transition to live, and
                end the broadcast. It does not read or modify other channels,
                videos, or account data.
              </p>
              <p>
                Tokens are stored server-side and are never sent anywhere except
                Google&apos;s own API endpoints. See the{" "}
                <Link to="/privacy">privacy policy</Link> for details on
                storage, retention, and deletion.
              </p>
            </section>
          </div>
        </Page>

        <Page side="right">
          <p className="gm-kicker">03 / ACCESS &amp; DATA</p>
          <div className="gm-prose">
            <section>
              <h2>Private by design</h2>
              <p>
                The dashboard is a private control panel behind a login. This
                site has no analytics, advertising, or third-party trackers, and
                there is no public viewer-facing feature collecting personal
                data.
              </p>
              <p>
                Questions or deletion requests:{" "}
                <a href="mailto:aarunalr@pm.me">aarunalr@pm.me</a>.
              </p>
            </section>
          </div>
        </Page>
      </Spread>
    </EditorialShell>
  );
}
