import type { ComponentType, ReactNode } from "react";
import type {
  DataTableColumn,
  MastheadSection,
} from "@goodmeow-prj/folio-ui-prj";
import type { IconProps } from "@/components/contact-icons";
import type { BlogPost } from "@/lib/ghost";

import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  BodyColumns,
  DataTable,
  Page,
  Rule,
  Spread,
} from "@goodmeow-prj/folio-ui-prj";

import {
  CredlyIcon,
  GithubIcon,
  LinkedinIcon,
  LinktreeIcon,
  ProtonMailIcon,
} from "@/components/contact-icons";
import { EditorialLink } from "@/components/editorial-link";
import { EditorialShell } from "@/components/editorial-shell";
import {
  VisitorChart,
  VisitorPathsTable,
  VisitorPulse,
} from "@/components/visitor-pulse";
import { parseGhostPosts } from "@/lib/ghost";
import { applyPageMeta } from "@/lib/seo";

const DEFAULT_GHOST_API_URL =
  "https://blog.goodmeow.my.id/ghost/api/content/posts/";
const BLOG_ARCHIVE_URL = "https://blog.goodmeow.my.id/";
const CREDLY_URL = "https://www.credly.com/users/harun-al-rasyid.244a3d00";
const GRAVATAR_PROFILE_URL =
  "https://gravatar.com/3a273241dc4e42e7044c3fbc3ab24bf2";
const GRAVATAR_AVATAR_URL =
  "https://secure.gravatar.com/avatar/3a273241dc4e42e7044c3fbc3ab24bf2?s=160";
const PAGE_TITLE =
  "goodmeow.my.id — Network Engineering, IT Infrastructure, and Developer Notes";
const PAGE_DESCRIPTION =
  "goodmeow.my.id is the personal notebook of Harun Al Rasyid, covering network engineering, IT infrastructure, Docker, Linux, monitoring, automation, and lessons from day-to-day IT operations work.";

const SECTIONS: readonly MastheadSection[] = [
  { id: "top", label: "Cover" },
  { id: "blog", label: "Writing" },
  { id: "projects", label: "Projects" },
  { id: "visitors", label: "Visitors" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

interface FocusItem {
  index: string;
  title: string;
  summary: string;
}

const OPERATIONAL_FOCUS: readonly FocusItem[] = [
  {
    index: "01",
    title: "Routing & Switching",
    summary:
      "MikroTik CRS354 Layer-3 routing, Cisco Catalyst 9300, Aruba CX switching, VLAN segmentation, and gateway migration.",
  },
  {
    index: "02",
    title: "Firewall & Virtualization",
    summary:
      "FortiGate 401F firewall administration, Hyper-V infrastructure, and enterprise server operations.",
  },
  {
    index: "03",
    title: "Monitoring & Core Services",
    summary:
      "Zabbix SLA availability reporting on Ubuntu Linux and Windows DNS Split-DNS architecture.",
  },
  {
    index: "04",
    title: "Edge Computing, Cloud Server & Microsoft 365",
    summary:
      "Edge computing, cloud server operations, Docker, Linux server automation, and Microsoft 365 administration covering Exchange Online, Purview, and eDiscovery.",
  },
];

interface ProjectItem {
  index: string;
  name: string;
  summary: string;
  stack: readonly string[];
  href: string;
  repo: string;
  frameworkRepo: string;
}

const PROJECTS: readonly ProjectItem[] = [
  {
    index: "01",
    name: "Folio UI & Folio Web",
    summary:
      "An editorial React component framework with seven WCAG 2.2 AA themes, ten accessible SVG chart archetypes, and zero runtime dependencies — paired with a live documentation showcase and playground.",
    stack: ["React 18", "TypeScript", "Vite", "Folio UI"],
    href: "https://folio.goodmeow.my.id/",
    repo: "https://github.com/goodmeow/folio-web",
    frameworkRepo: "https://github.com/goodmeow/folio-ui",
  },
];

interface Credential {
  id: string;
  name: string;
  issuer: string;
  domain: string;
}

const CREDENTIALS: readonly Credential[] = [
  {
    id: "cisco-networking-devices",
    name: "Cisco Networking Devices and Initial Configuration",
    issuer: "Cisco",
    domain: "Networking",
  },
  {
    id: "fca-cybersecurity",
    name: "Fortinet Certified Associate (FCA) in Cybersecurity",
    issuer: "Fortinet",
    domain: "Security",
  },
  {
    id: "fortigate-operator",
    name: "FortiGate 7.6 Operator",
    issuer: "Fortinet",
    domain: "Network Security",
  },
  {
    id: "aws-cloud-practitioner",
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    domain: "Cloud",
  },
  {
    id: "cisco-networking-basics",
    name: "Cisco Networking Basics",
    issuer: "Cisco",
    domain: "Networking",
  },
  {
    id: "aws-restart",
    name: "AWS re/Start Graduate",
    issuer: "Amazon Web Services",
    domain: "Cloud",
  },
  {
    id: "google-bi",
    name: "Google Business Intelligence Professional Certificate",
    issuer: "Coursera",
    domain: "Analytics",
  },
  {
    id: "scrum-fundamentals",
    name: "SCRUM Fundamentals",
    issuer: "Pijar Mahir",
    domain: "Project Management",
  },
  {
    id: "ef-set-c1",
    name: "EF SET English Certificate 62/100 (C1 Advanced)",
    issuer: "EF Standard English Test",
    domain: "Language",
  },
];

const CREDENTIAL_COLUMNS: readonly DataTableColumn<Credential>[] = [
  {
    key: "name",
    header: "Credential",
    sortable: true,
    sortValue: (row) => row.name,
    render: (row) => row.name,
  },
  {
    key: "issuer",
    header: "Issuer",
    sortable: true,
    sortValue: (row) => row.issuer,
    render: (row) => row.issuer,
  },
  {
    key: "domain",
    header: "Domain",
    sortable: true,
    sortValue: (row) => row.domain,
    render: (row) => row.domain,
  },
];

interface ContactChannel {
  label: string;
  handle: string;
  href: string;
  external: boolean;
  Icon: ComponentType<IconProps>;
}

const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    label: "Email",
    handle: "aarunalr@pm.me",
    href: "mailto:aarunalr@pm.me",
    external: false,
    Icon: ProtonMailIcon,
  },
  {
    label: "GitHub",
    handle: "github.com/goodmeow",
    href: "https://github.com/goodmeow",
    external: true,
    Icon: GithubIcon,
  },
  {
    label: "Credly",
    handle: "harun-al-rasyid.244a3d00",
    href: CREDLY_URL,
    external: true,
    Icon: CredlyIcon,
  },
  {
    label: "LinkedIn",
    handle: "linkedin.com/in/aarunalr",
    href: "https://www.linkedin.com/in/aarunalr",
    external: true,
    Icon: LinkedinIcon,
  },
  {
    label: "Linktree",
    handle: "linktr.ee/goodmeow",
    href: "https://linktr.ee/goodmeow",
    external: true,
    Icon: LinktreeIcon,
  },
];

export default function IndexPage(): ReactNode {
  const ghostContentUrl =
    import.meta.env.VITE_GHOST_CONTENT_URL?.trim() || DEFAULT_GHOST_API_URL;
  const ghostContentKey = import.meta.env.VITE_GHOST_CONTENT_KEY?.trim() ?? "";

  const [activeSection, setActiveSection] = useState(0);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(
    Boolean(ghostContentKey),
  );
  const [postsErrored, setPostsErrored] = useState(false);

  const handleNavigateSection = useCallback((index: number) => {
    const target = SECTIONS[index];

    if (!target || typeof document === "undefined") {
      return;
    }

    const element = document.getElementById(target.id);

    if (!element) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    element.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    setActiveSection(index);
  }, []);

  useEffect(() => {
    applyPageMeta({
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      path: "/",
    });
  }, []);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const elements = SECTIONS.map((section) =>
      document.getElementById(section.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      return;
    }

    const ratios = new Map<string, number>();

    const updateActiveSection = () => {
      if (
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4
      ) {
        setActiveSection(SECTIONS.length - 1);

        return;
      }

      let bestIndex = -1;
      let bestRatio = 0;

      SECTIONS.forEach((section, index) => {
        const ratio = ratios.get(section.id) ?? 0;

        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestIndex = index;
        }
      });

      if (bestIndex !== -1) {
        setActiveSection(bestIndex);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        }

        updateActiveSection();
      },
      {
        rootMargin: "-40px 0px -45% 0px",
        threshold: [0, 0.25, 0.5, 0.75],
      },
    );

    for (const element of elements) {
      observer.observe(element);
    }

    window.addEventListener("scroll", updateActiveSection, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    if (!ghostContentKey) {
      setLoadingPosts(false);

      return;
    }

    setLoadingPosts(true);
    setPostsErrored(false);
    let ignore = false;
    const controller = new AbortController();

    async function loadPosts() {
      try {
        const url = new URL(ghostContentUrl);

        url.searchParams.set("key", ghostContentKey);
        url.searchParams.set("limit", "3");
        url.searchParams.set("include", "tags");
        url.searchParams.set("fields", "title,url,excerpt,published_at");

        const response = await fetch(url, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Ghost Content API error: ${response.status} ${response.statusText}`,
          );
        }

        const payload: unknown = await response.json();
        const mapped = parseGhostPosts(payload);

        if (!ignore) {
          setBlogPosts(mapped);
          setPostsErrored(false);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        if (!ignore) {
          // eslint-disable-next-line no-console -- Ghost failures are otherwise invisible
          console.error("Failed to load Ghost posts", error);
          setPostsErrored(true);
        }
      } finally {
        if (!ignore) {
          setLoadingPosts(false);
        }
      }
    }

    void loadPosts();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [ghostContentKey, ghostContentUrl]);

  return (
    <EditorialShell
      activeSection={activeSection}
      sections={SECTIONS}
      title="Ops Notes"
      onNavigateSection={handleNavigateSection}
    >
      <Spread spined className="gm-spread--cover" id="top">
        <Page headlineFirst side="left">
          <p className="gm-kicker">
            01 / NETWORK &amp; INFRASTRUCTURE NOTEBOOK
          </p>
          <h1 className="gm-display">
            Network Engineering, IT Infrastructure, and Developer Notes
          </h1>
          <p className="gm-lede">
            goodmeow.my.id is the personal notebook of Harun Al Rasyid, covering
            network engineering, IT infrastructure, Docker, Linux, monitoring,
            automation, and lessons from day-to-day IT operations work.
          </p>
          <Rule variant="light" />
          <div className="gm-actions">
            <EditorialLink href="#blog" size="md" variant="solid">
              Read the Blog
            </EditorialLink>
            <EditorialLink
              external
              href={BLOG_ARCHIVE_URL}
              size="md"
              variant="outline"
            >
              Full Archive
            </EditorialLink>
          </div>
        </Page>

        <Page side="right">
          <h2 className="gm-kicker">OPERATIONAL FOCUS</h2>
          <ol className="gm-ledger">
            {OPERATIONAL_FOCUS.map((item) => (
              <li key={item.index} className="gm-ledger-row">
                <span className="folio-num">{item.index}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </Page>
      </Spread>

      <Spread spined className="gm-spread--compact" id="blog">
        <Page side="left">
          <p className="gm-kicker">02 / LATEST WRITING</p>
          <h2>Latest Writing</h2>
          <p className="gm-lede">
            Field notes and runbooks syndicated from blog.goodmeow.my.id
            covering enterprise routing, firewalling, monitoring, Linux, and
            Docker.
          </p>
          <Rule variant="light" />
          <div className="gm-actions">
            <EditorialLink
              external
              href={BLOG_ARCHIVE_URL}
              size="md"
              variant="outline"
            >
              View all posts
            </EditorialLink>
          </div>
        </Page>

        <Page side="right">
          {blogPosts.length > 0 ? (
            <ol className="gm-dispatch-list">
              {blogPosts.map((post, index) => (
                <li key={post.url}>
                  <a
                    className="gm-dispatch-link"
                    href={post.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <div
                      style={{
                        alignItems: "center",
                        display: "flex",
                        gap: "var(--s-2)",
                      }}
                    >
                      <span className="gm-clock folio-num">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {post.date ? (
                        <time dateTime={post.isoDate || post.date}>
                          {post.date}
                        </time>
                      ) : null}
                    </div>
                    <h3>{post.title}</h3>
                    {post.description ? <p>{post.description}</p> : null}
                    {post.tags.length > 0 ? (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "var(--s-1)",
                        }}
                      >
                        {post.tags.map((tag) => (
                          <Badge key={tag} variant="follow">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </a>
                </li>
              ))}
            </ol>
          ) : null}

          {loadingPosts ? (
            <div aria-live="polite" className="gm-status-box" role="status">
              <p>Fetching the latest dispatches from blog.goodmeow.my.id…</p>
              <EditorialLink
                external
                href={BLOG_ARCHIVE_URL}
                size="sm"
                variant="outline"
              >
                Visit the full blog
              </EditorialLink>
            </div>
          ) : null}

          {!loadingPosts && blogPosts.length === 0 ? (
            <div aria-live="polite" className="gm-status-box" role="status">
              <p>
                {postsErrored
                  ? "Unable to reach the Ghost Content API right now. Browse published notes directly on the full blog."
                  : ghostContentKey
                    ? "No recent posts were returned from the Ghost feed yet. Browse the full archive directly."
                    : "Live Ghost syndication is not configured in this build. Read published articles directly on the full blog."}
              </p>
              <EditorialLink
                external
                href={BLOG_ARCHIVE_URL}
                size="sm"
                variant="outline"
              >
                Visit the full blog
              </EditorialLink>
            </div>
          ) : null}
        </Page>
      </Spread>

      <Spread spined className="gm-spread--compact" id="projects">
        <Page side="left">
          <p className="gm-kicker">03 / SIDE PROJECTS</p>
          <h2>Built after hours</h2>
          <p className="gm-lede">
            Small experiments, tools, and design systems shipped outside
            day-to-day operations work.
          </p>
          <Rule variant="light" />
          <div className="gm-actions">
            <EditorialLink
              external
              href={PROJECTS[0].href}
              size="md"
              variant="solid"
            >
              Open Folio Web
            </EditorialLink>
            <EditorialLink
              external
              href={PROJECTS[0].frameworkRepo}
              size="md"
              variant="outline"
            >
              View source
            </EditorialLink>
          </div>
        </Page>

        <Page side="right">
          <p className="gm-kicker">PROJECT INDEX</p>
          <ol className="gm-ledger">
            {PROJECTS.map((project) => (
              <li key={project.index} className="gm-ledger-row">
                <span className="folio-num">{project.index}</span>
                <div>
                  <h3>{project.name}</h3>
                  <p>{project.summary}</p>
                  <div className="gm-project-tags">
                    {project.stack.map((tag) => (
                      <Badge key={tag} variant="follow">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="gm-actions">
                    <EditorialLink
                      external
                      href={project.href}
                      size="sm"
                      variant="outline"
                    >
                      Live showcase
                    </EditorialLink>
                    <EditorialLink
                      external
                      href={project.repo}
                      size="sm"
                      variant="outline"
                    >
                      Web repo
                    </EditorialLink>
                    <EditorialLink
                      external
                      href={project.frameworkRepo}
                      size="sm"
                      variant="outline"
                    >
                      Framework repo
                    </EditorialLink>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Page>
      </Spread>

      <Spread spined className="gm-spread--compact" id="visitors">
        <Page side="left">
          <p className="gm-kicker">04 / VISITOR PULSE</p>
          <h2>Who is reading</h2>
          <p className="gm-lede">
            A quick 24-hour read of server-side access logs on goodmeow.my.id —
            human readers versus bots and scanner noise, rendered with Folio UI
            components.
          </p>
          <Rule variant="light" />
          <VisitorPulse />
        </Page>

        <Page side="right">
          <VisitorChart />
          <div className="gm-visitor-paths">
            <VisitorPathsTable />
          </div>
        </Page>
      </Spread>

      <Spread spined className="gm-spread--compact" id="about">
        <Page side="left">
          <p className="gm-kicker">05 / DOSSIER</p>
          <div className="gm-dossier-head">
            <a
              aria-label="View Gravatar profile"
              href={GRAVATAR_PROFILE_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <img
                alt="Harun Al Rasyid"
                className="gm-avatar"
                height={64}
                loading="lazy"
                src={GRAVATAR_AVATAR_URL}
                width={64}
              />
            </a>
            <div>
              <h2 style={{ marginBottom: "var(--s-1)" }}>About</h2>
              <span className="gm-clock">Harun Al Rasyid</span>
            </div>
          </div>
          <Rule variant="strong" />
          <BodyColumns>
            <div>
              <p>
                Network Engineer and IT Infrastructure Engineer with hands-on
                experience in Data Center Layer-3 routing, enterprise switching,
                firewall integration, virtualization, and infrastructure
                monitoring — currently serving as infrastructure focal point for
                a corporate office building supporting multiple operating
                companies, covering Data Center networking, server room
                operations, and enterprise ICT for 200+ users.
              </p>
              <p>
                Designed and implemented MikroTik CRS354 as the Data Center
                Layer-3 routing platform, connecting Hyper-V hosts, enterprise
                servers, and FortiGate 401F DC VDOM. Planned and executed VLAN
                segmentation, gateway migration, subnetting, and inter-VLAN
                routing across 12+ VLANs, and collaborated with senior network
                engineers on FortiGate 401F High Availability, Cisco Catalyst
                9300, and Aruba CX switching.
              </p>
            </div>
            <div>
              <p>
                Deployed and maintained Data Center foundation services: Windows
                Split-DNS and Zabbix Server on Ubuntu Linux with proactive
                alerting and SLA availability reporting. Administered Microsoft
                365 across four domains, covering Exchange Online, Microsoft
                Purview, license audits, eDiscovery, and BEC investigations —
                backed by nearly five years of prior experience in data
                analysis, project reporting, and vendor coordination.
              </p>
              <p>
                This site collects practical notes on MikroTik routing,
                FortiGate, monitoring, incident response, Docker, Linux servers,
                and automation patterns useful for keeping production systems
                understandable and reliable.
              </p>
            </div>
          </BodyColumns>
        </Page>

        <Page side="right">
          <p className="gm-kicker">CREDENTIAL LEDGER</p>
          <h3>Verified Credentials</h3>
          <DataTable
            caption="Verified technical and language credentials"
            columns={CREDENTIAL_COLUMNS}
            rowKey={(row) => row.id}
            rows={CREDENTIALS}
          />
          <div className="gm-actions">
            <EditorialLink
              external
              href={CREDLY_URL}
              size="sm"
              variant="outline"
            >
              <CredlyIcon size={16} />
              Verify badges on Credly
            </EditorialLink>
          </div>
        </Page>
      </Spread>

      <Spread spined className="gm-spread--compact" id="contact">
        <Page side="left">
          <p className="gm-kicker">06 / CORRESPONDENCE</p>
          <h2>Let&apos;s catch up!</h2>
          <p className="gm-lede">This is where you can find me to work with.</p>
        </Page>

        <Page side="right">
          <p className="gm-kicker">CHANNELS</p>
          <ul className="gm-channel-list">
            {CONTACT_CHANNELS.map(({ Icon, external, handle, href, label }) => (
              <li key={href}>
                <a
                  className="gm-channel-link"
                  href={href}
                  rel={external ? "noopener noreferrer" : undefined}
                  target={external ? "_blank" : undefined}
                >
                  <span
                    style={{
                      alignItems: "center",
                      display: "inline-flex",
                      gap: "var(--s-2)",
                    }}
                  >
                    <Icon size={18} />
                    {label}
                  </span>
                  <span>{handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </Page>
      </Spread>
    </EditorialShell>
  );
}
