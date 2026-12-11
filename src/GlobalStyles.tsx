/**
 * GlobalStyle
 *
 * Plain CSS reset and base styles, rendered once as a <style> element.
 */
import {colors, fontFamily, fontSizes, fontWeights, radii} from './theme/tokens';

// Tokens become CSS custom properties, so CSS Modules can use them as var(--name).
const variables = `
  :root {
    --text-primary: ${colors.text.primary};
    --text-secondary: ${colors.text.secondary};
    --text-tertiary: ${colors.text.tertiary};
    --text-white: ${colors.text.white};
    --text-danger: ${colors.text.danger};
    --fill-brand: ${colors.fill.brand};
    --fill-brand-hover: ${colors.fill.brandHover};
    --fill-gray: ${colors.fill.gray};
    --fill-gray-hover: ${colors.fill.grayHover};
    --fill-white: ${colors.fill.white};
    --border-brand: ${colors.border.brand};
    --border-gray: ${colors.border.gray};
    --border-danger: ${colors.border.danger};
    --font: ${fontFamily};
    --fs-h1: ${fontSizes.heading[1]};
    --fs-h3: ${fontSizes.heading[3]};
    --fs-base: ${fontSizes.text.base};
    --fs-small: ${fontSizes.text.small};
    --fw-h1: ${fontWeights.heading[1]};
    --fw-h2: ${fontWeights.heading[2]};
    --fw-base: ${fontWeights.text.base};
    --fw-alt: ${fontWeights.text.alternative};
    --radius-button: ${radii.button};
  }
`;

const css = `
  html, body, div, span, applet, object, iframe,
   h1, h2, h3, h4, h5, h6, p, blockquote, pre,
   a, abbr, acronym, address, big, cite, code,
   del, dfn, em, img, ins, kbd, q, s, samp,
   small, strike, strong, sub, sup, tt, var,
   b, u, i, center,
   dl, dt, dd, ol, ul, li,
   fieldset, form, label, legend,
   table, caption, tbody, tfoot, thead, tr, th, td,
   article, aside, canvas, details, embed,
   figure, figcaption, footer, header, hgroup,
   menu, nav, output, ruby, section, summary,
   time, mark, audio, video {
     margin: 0;
     padding: 0;
     border: 0;
     font-size: 100%;
     font: inherit;
     vertical-align: baseline;
   }
   html, body, #root{
    height: 100%;
  }

   a {
     text-decoration: none;
   }
   /* HTML5 display-role reset for older browsers */
   article, aside, details, figcaption, figure,
   footer, header, hgroup, menu, nav, section {
     display: block;
   }
   ol, ul {
     list-style: none;
   }
   blockquote, q {
     quotes: none;
   }
   blockquote:before, blockquote:after,
   q:before, q:after {
     content: '';
     content: none;
   }
   table {
     border-collapse: collapse;
     border-spacing: 0;
   }

   body {
     background-color: ${colors.fill.gray};
     color: ${colors.text.primary};
     line-height: 1.5;
     margin: 0;
     padding: 0;
     font-family: ${fontFamily};
     font-size: 16px;
     height: 100%;
   }
 `;

export default function GlobalStyle() {
  return <style>{variables + css}</style>;
}
