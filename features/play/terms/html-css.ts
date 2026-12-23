import { defineTerms } from './define';

const mdn = 'https://developer.mozilla.org/en-US/docs/';

export const htmlCss = defineTerms('html-css', [
  // Beginner
  [1, 'Flexbox', 'CSS layout that lines items up in a single row or column', 'A one-dimensional layout model: a flex container distributes space between its children along one axis and aligns them on the other.', `${mdn}Learn_web_development/Core/CSS_layout/Flexbox`],
  [1, 'Margin', 'Space outside an element’s border', 'The transparent space around an element, outside its border. Vertical margins between blocks can collapse into one.', `${mdn}Web/CSS/margin`],
  [1, 'Padding', 'Space between content and border', 'The space inside an element, between its content and its border. It takes the element’s background colour.', `${mdn}Web/CSS/padding`],
  [1, 'Selector', 'The part of a CSS rule that picks which elements it styles', 'A pattern such as .card, #nav or a > b that matches elements in the document so a rule’s declarations apply to them.', `${mdn}Web/CSS/CSS_selectors`],
  [1, 'Alt text', 'Words that describe an image for people who can’t see it', 'The alt attribute on an img. Screen readers announce it, and browsers show it when the image fails to load. Decorative images get an empty alt.', `${mdn}Web/HTML/Element/img#alt`],
  [1, 'Viewport', 'The visible area of the page in the browser window', 'The part of the document you can currently see. Mobile layouts depend on the viewport meta tag setting its width to the device width.', `${mdn}Web/CSS/Viewport_concepts`],
  [1, 'Semantic', 'HTML that describes meaning, like header, nav and article', 'Semantic HTML uses elements for what content is, not how it looks. It gives screen readers and search engines structure for free.', `${mdn}Glossary/Semantics`],
  [1, 'Cascade', 'How CSS decides which of several competing rules wins', 'The algorithm that resolves conflicting declarations by origin, importance, layers, specificity and finally source order.', `${mdn}Web/CSS/Cascade`],
  // Practitioner
  [2, 'Grid', 'Two-dimensional CSS layout with rows and columns', 'CSS Grid places items into rows and columns at the same time, with tracks sized by fr units, minmax() and auto-placement.', `${mdn}Web/CSS/CSS_grid_layout`],
  [2, 'Media query', 'A rule that applies styles only at certain screen sizes or settings', 'An @media block that applies CSS when conditions match, such as a minimum width, a dark colour scheme or reduced motion.', `${mdn}Web/CSS/CSS_media_queries`],
  [2, 'Container', 'Queries that respond to a parent’s size instead of the window', 'Container queries let a component change its layout based on the size of its container, so it adapts wherever it’s placed.', `${mdn}Web/CSS/CSS_containment/Container_queries`],
  [2, 'Clamp', 'A CSS function that keeps a value between a minimum and a maximum', 'clamp(min, preferred, max) returns the preferred value but never goes below min or above max. It’s the usual tool for fluid type.', `${mdn}Web/CSS/clamp`],
  [2, 'ARIA', 'Attributes that add accessibility roles and states to HTML', 'Accessible Rich Internet Applications: attributes like role and aria-expanded that describe widgets to assistive technology. Native HTML comes first.', `${mdn}Web/Accessibility/ARIA`],
  [2, 'Dialog', 'The built-in HTML element for modal windows', 'The dialog element. Opened with showModal(), it traps focus, closes on Escape and renders above the page with a ::backdrop.', `${mdn}Web/HTML/Element/dialog`],
  [2, 'Popover', 'An HTML attribute for menus and tooltips without JavaScript', 'The popover attribute turns any element into a light-dismiss layer that a button can toggle with popovertarget, on the top layer.', `${mdn}Web/API/Popover_API`],
  [2, 'Nesting', 'Writing CSS rules inside other rules, without a preprocessor', 'Native CSS nesting lets you place child rules inside a parent rule, using & for the parent selector, much like Sass.', `${mdn}Web/CSS/CSS_nesting`],
  // Lead
  [3, 'Subgrid', 'Lets a nested grid line up with its parent’s tracks', 'grid-template-columns: subgrid makes a child grid reuse the parent’s column or row lines, so content in separate cards aligns.', `${mdn}Web/CSS/CSS_grid_layout/Subgrid`],
  [3, 'Has', 'The “parent selector” pseudo-class', ':has() matches an element if it contains something matching the argument, e.g. form:has(:invalid). It can select based on descendants or siblings.', `${mdn}Web/CSS/:has`],
  [3, 'Layer', 'An at-rule that sets cascade priority by group, not specificity', '@layer defines cascade layers. Later layers win over earlier ones regardless of selector specificity, which keeps resets and libraries in check.', `${mdn}Web/CSS/@layer`],
  [3, 'Scope', 'An at-rule that limits styles to one part of the DOM', '@scope applies rules only inside a root element and can stop at a lower boundary, so component styles don’t leak.', `${mdn}Web/CSS/@scope`],
  [3, 'Anchor', 'CSS positioning that tethers a tooltip to another element', 'Anchor positioning lets an element position and size itself relative to a named anchor element, with fallbacks when it would overflow.', `${mdn}Web/CSS/CSS_anchor_positioning`],
  [3, 'Reflow', 'When the browser recalculates sizes and positions', 'Also called layout. Changing geometry, or reading it right after a change, forces the browser to recompute layout, which can cause jank.', `${mdn}Glossary/Reflow`],
  [3, 'Stacking', 'The context that decides which elements paint on top', 'A stacking context groups elements for z-index. Properties like opacity, transform and position with z-index create new ones.', `${mdn}Web/CSS/CSS_positioned_layout/Stacking_context`],
  [3, 'LCP', 'Core Web Vital: how fast the biggest content appears', 'Largest Contentful Paint: the time until the largest image or text block in the viewport is rendered. Under 2.5 seconds is good.', 'https://web.dev/articles/lcp'],
]);
