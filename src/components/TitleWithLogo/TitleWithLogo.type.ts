import type { ReactNode } from "react";
import type { NarcisLogoMarkSize } from "../NarcisLogoMark/NarcisLogoMark.type";

export type TitleWithLogoProps = {
  children: ReactNode;
  as?: "div" | "h2";
  id?: string;
  logoSize?: NarcisLogoMarkSize;
  className?: string;
};
