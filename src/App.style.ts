import yekanWoff from "./assets/fonts/YekanBakhFaNum-VF.woff";
import yekanWoff2 from "./assets/fonts/YekanBakhFaNum-VF.woff2";
import { narcisLogoMarkCss } from "./components/NarcisLogoMark/NarcisLogoMark.style";
import { titleWithLogoCss } from "./components/TitleWithLogo/TitleWithLogo.style";
import { FONT_FAMILY } from "./App.type";

export const appCss = `
@font-face {
  font-family: "YekanBakh";
  font-style: normal;
  src:
    url("${yekanWoff2}") format("woff2"),
    url("${yekanWoff}") format("woff");
  font-display: swap;
}

html, body, #root {
  height: 100%;
  margin: 0;
  font-family: ${FONT_FAMILY};
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* { box-sizing: border-box; }

button, input, textarea, select { font-family: inherit; }

${titleWithLogoCss}
${narcisLogoMarkCss}
`;
