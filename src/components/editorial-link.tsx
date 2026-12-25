import type { AnchorHTMLAttributes } from "react";

import { forwardRef } from "react";
import clsx from "clsx";
import { Link } from "react-router-dom";

type EditorialLinkBaseProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> & {
  variant?: "solid" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  external?: boolean;
};

export type EditorialLinkProps =
  | (EditorialLinkBaseProps & { to: string; href?: never })
  | (EditorialLinkBaseProps & { href: string; to?: never });

export const EditorialLink = forwardRef<HTMLAnchorElement, EditorialLinkProps>(
  function EditorialLink(
    {
      variant = "solid",
      size = "md",
      fullWidth = false,
      external = false,
      className,
      target,
      rel,
      children,
      to,
      href,
      ...rest
    },
    ref,
  ) {
    const classes = clsx(
      "folio-btn",
      `folio-btn--${variant}`,
      `folio-btn--${size}`,
      fullWidth && "folio-btn--full",
      "gm-btn-link",
      className,
    );
    const resolvedTarget = external ? (target ?? "_blank") : target;
    const needsNoopener = external || resolvedTarget === "_blank";
    const resolvedRel = needsNoopener
      ? Array.from(
          new Set(
            `${rel ?? ""} noopener noreferrer`.split(/\s+/).filter(Boolean),
          ),
        ).join(" ")
      : rel;

    if (to !== undefined) {
      return (
        <Link
          ref={ref}
          className={classes}
          rel={resolvedRel}
          target={resolvedTarget}
          to={to}
          {...rest}
        >
          {children}
        </Link>
      );
    }

    return (
      <a
        ref={ref}
        className={classes}
        href={href}
        rel={resolvedRel}
        target={resolvedTarget}
        {...rest}
      >
        {children}
      </a>
    );
  },
);

EditorialLink.displayName = "EditorialLink";
