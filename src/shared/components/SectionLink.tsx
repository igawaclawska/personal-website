import type { MouseEvent, ReactNode, Ref } from "react";
import { Link as RouterLink } from "react-router-dom";
import type { SectionId } from "../hooks/useActiveSection";

type Props = {
  id: SectionId;
  isHome: boolean;
  className?: string;
  ariaCurrent?: "true";
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  ref?: Ref<HTMLAnchorElement>;
  children: ReactNode;
};

const SectionLink = ({ id, isHome, className, ariaCurrent, onClick, ref, children }: Props) =>
  isHome ? (
    <a ref={ref} href={`#${id}`} className={className} aria-current={ariaCurrent} onClick={onClick}>
      {children}
    </a>
  ) : (
    <RouterLink
      ref={ref}
      to={{ pathname: "/", hash: `#${id}` }}
      className={className}
      aria-current={ariaCurrent}
      onClick={onClick}
    >
      {children}
    </RouterLink>
  );

export default SectionLink;
