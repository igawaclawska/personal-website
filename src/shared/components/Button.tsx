import type { ComponentPropsWithRef, MouseEvent, ReactNode } from "react";
import { Link as RouterLink, type LinkProps } from "react-router-dom";
import styles from "./Button.module.css";

type Arrow = "→" | "↓" | "↗";

type OwnProps = {
  // "navbar" is secondary at the top of the page and a small primary once Header.tsx marks the page scrolled.
  variant: "primary" | "secondary" | "navbar" | "text";
  // On the contact band and the dark project cards.
  onDark?: boolean;
  arrow?: Arrow;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

type Props = OwnProps &
  (
    | ({ to: LinkProps["to"]; href?: never } & Omit<LinkProps, keyof OwnProps | "to">)
    | ({ href: string; to?: never } & Omit<ComponentPropsWithRef<"a">, keyof OwnProps | "href">)
    | ({ href?: never; to?: never } & Omit<ComponentPropsWithRef<"button">, keyof OwnProps | "type">)
  );

const ARROW_CLASS: Record<Arrow, string> = {
  "→": styles.arrowRight,
  "↓": styles.arrowDown,
  "↗": styles.arrowUpRight,
};

// Disabled controls stay focusable, so the click is cancelled instead of using the disabled attribute.
const cancel = (event: MouseEvent) => event.preventDefault();

// <a> with href, a router link with to, otherwise <button type="button">.
const Button = ({ variant, onDark = false, arrow, disabled = false, className, children, ...element }: Props) => {
  const classes = [styles.button, styles[variant], onDark && styles.onDark, className].filter(Boolean).join(" ");
  const content = (
    <>
      {children}
      {arrow && (
        <span className={`${styles.arrow} ${ARROW_CLASS[arrow]}`} aria-hidden="true">
          {arrow}
        </span>
      )}
    </>
  );
  const disabledProps = disabled ? { "aria-disabled": true, onClick: cancel } : {};

  if (element.to !== undefined) {
    return (
      <RouterLink {...element} {...disabledProps} className={classes}>
        {content}
      </RouterLink>
    );
  }
  if (element.href !== undefined) {
    return (
      <a {...element} {...disabledProps} className={classes}>
        {content}
      </a>
    );
  }
  return (
    <button {...element} {...disabledProps} type="button" className={classes}>
      {content}
    </button>
  );
};

export default Button;
