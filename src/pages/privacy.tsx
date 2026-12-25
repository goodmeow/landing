import type { ReactNode } from "react";

import { useEffect } from "react";
import { Badge, Page, Rule, Spread } from "folio-ui-framework";

import { EditorialShell } from "@/components/editorial-shell";
import { applyPageMeta } from "@/lib/seo";

const LAST_UPDATED = "November 16, 2026";
const PAGE_TITLE = "Privacy Policy | goodmeow.my.id";
const PAGE_DESCRIPTION =
  "Privacy Policy for the Multi-Stream Gateway at stream.goodmeow.my.id — what data is processed, how it is used, stored, retained, and how to request deletion.";

interface PolicySectionLink {
  id: string;
  index: string;
  label: string;
}

const POLICY_SECTIONS: readonly PolicySectionLink[] = [
  { id: "policy-1", index: "01", label: "Information we process" },
  { id: "policy-2", index: "02", label: "How we use it" },
  { id: "policy-3", index: "03", label: "Storage and security" },
  { id: "policy-4", index: "04", label: "Cookies" },
  { id: "policy-5", index: "05", label: "Retention" },
  { id: "policy-6", index: "06", label: "Your choices and deletion" },
  { id: "policy-7", index: "07", label: "Google API Limited Use" },
  { id: "policy-8", index: "08", label: "Children" },
  { id: "policy-9", index: "09", label: "Changes" },
  { id: "policy-10", index: "10", label: "Contact" },
];

export default function PrivacyPage(): ReactNode {
  useEffect(() => {
    applyPageMeta({
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: "/privacy",
    });
  }, []);

  return (
    <EditorialShell folio="003" subpageNav="gateway" title="Privacy Policy">
      <Spread spined className="gm-spread--compact">
        <Page headlineFirst side="left">
          <p className="gm-kicker">01 / LEGAL POLICY</p>
          <h1 className="gm-display">Privacy Policy</h1>
          <div style={{ marginBottom: "var(--s-3)" }}>
            <Badge variant="band">Last updated: {LAST_UPDATED}</Badge>
          </div>
          <p className="gm-lede">
            This policy explains how the Multi-Stream Gateway at
            stream.goodmeow.my.id (&quot;the Service&quot;) handles information.
            The Service is a self-hosted tool operated by Harun Al Rasyid for
            broadcasting to platforms chosen by its operator.
          </p>
          <Rule variant="light" />
          <p className="gm-kicker">SECTIONS</p>
          <nav aria-label="Privacy policy sections">
            <ol className="gm-toc">
              {POLICY_SECTIONS.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <span className="gm-clock folio-num">{section.index}</span>
                    <span>{section.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Page>

        <Page side="right">
          <article aria-label="Privacy policy terms" className="gm-legal">
            <section id="policy-1">
              <h2>1. Information we process</h2>
              <ul>
                <li>
                  Google account data obtained through OAuth: access and refresh
                  tokens, the YouTube channel ID and name, and the granted{" "}
                  <code>youtube.force-ssl</code> permission.
                </li>
                <li>
                  Twitch account data obtained through OAuth: access and refresh
                  tokens, and the channel login, under the{" "}
                  <code>channel:read:stream_key</code> permission.
                </li>
                <li>
                  Broadcast settings you submit: live title, description,
                  privacy status, enabled destinations, and stream keys or URLs
                  for Twitch, TikTok, and Streamlabs.
                </li>
                <li>
                  Technical data: IP address, timestamps, and requested paths in
                  server access logs, plus a session cookie used for dashboard
                  login.
                </li>
              </ul>
            </section>

            <section id="policy-2">
              <h2>2. How we use it</h2>
              <p>
                Data is used only to create, bind, start, and end live
                broadcasts; to set broadcast metadata and privacy status; to
                obtain stream keys from connected platforms; to authenticate
                dashboard access and rate-limit login attempts; and to
                troubleshoot errors in the relay. We do not use data for
                advertising, profiling, or any purpose unrelated to operating
                the Service.
              </p>
            </section>

            <section id="policy-3">
              <h2>3. Storage and security</h2>
              <p>
                OAuth tokens and platform credentials are stored server-side in
                an encrypted SQLite database on a self-hosted server, with
                access restricted to the Service. Stream keys are written only
                to the local relay runtime. Traffic to the dashboard and OAuth
                callbacks uses HTTPS, and the RTMP ingest is authenticated with
                a private stream key.
              </p>
              <p>
                Data is not sold or shared with third parties, other than the
                platform APIs required to deliver the stream: Google/YouTube,
                Twitch, TikTok, and Streamlabs.
              </p>
            </section>

            <section id="policy-4">
              <h2>4. Cookies</h2>
              <p>
                The dashboard sets one session cookie after login. It is
                HttpOnly, Secure, and SameSite=Lax, and contains only the
                authenticated session state. This site uses no analytics,
                advertising, or third-party cookies.
              </p>
            </section>

            <section id="policy-5">
              <h2>5. Retention</h2>
              <ul>
                <li>
                  OAuth tokens are kept until you disconnect the platform in
                  Settings → Connections or request deletion.
                </li>
                <li>
                  Stream keys and broadcast settings are kept until replaced or
                  deleted.
                </li>
                <li>
                  Server access logs are rotated and kept only as long as needed
                  for security and troubleshooting.
                </li>
              </ul>
            </section>

            <section id="policy-6">
              <h2>6. Your choices and deletion</h2>
              <p>
                You can disconnect YouTube or Twitch in Settings → Connections,
                which deletes the stored token immediately. You can also revoke
                access from your Google account permissions page or Twitch
                connections page. To request deletion of any other stored data,
                email <a href="mailto:aarunalr@pm.me">aarunalr@pm.me</a>;
                requests are handled within 7 days.
              </p>
            </section>

            <section id="policy-7">
              <h2>7. Google API Limited Use</h2>
              <p>
                goodmeow.my.id&apos;s use and transfer to any other app of
                information received from Google APIs will adhere to the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </p>
              <p>
                The Service accesses only the YouTube channel of the account
                that authorized it, and only for the broadcast-management
                features described above.
              </p>
            </section>

            <section id="policy-8">
              <h2>8. Children</h2>
              <p>
                The Service is not directed to children under 13, and no such
                data is knowingly collected.
              </p>
            </section>

            <section id="policy-9">
              <h2>9. Changes</h2>
              <p>
                This policy may be updated. Material changes will appear on this
                page with a new &quot;Last updated&quot; date.
              </p>
            </section>

            <section id="policy-10">
              <h2>10. Contact</h2>
              <p>
                Harun Al Rasyid —{" "}
                <a href="mailto:aarunalr@pm.me">aarunalr@pm.me</a>
              </p>
            </section>
          </article>
        </Page>
      </Spread>
    </EditorialShell>
  );
}
