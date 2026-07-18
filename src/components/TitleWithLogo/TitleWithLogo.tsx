import { NarcisLogoMark } from "../NarcisLogoMark/NarcisLogoMark";
import type { TitleWithLogoProps } from "./TitleWithLogo.type";

export function TitleWithLogo({ children, as = "div", id, logoSize = "sm", className }: TitleWithLogoProps) {
  const Tag = as;
  const rootClass = ["twl-root", className].filter(Boolean).join(" ");

  return (
    <Tag id={id} className={rootClass}>
      <NarcisLogoMark size={logoSize} />
      <span className="twl-text">{children}</span>
    </Tag>
  );
}
