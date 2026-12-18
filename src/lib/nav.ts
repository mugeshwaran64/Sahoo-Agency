/** Site navigation (labels can be renamed in Dashboard → Pages → Header & footer). */
export const NAV_ITEMS: [string, string, string][] = [
  // href, desktop label, mobile label
  ['/services', 'Services', 'Services'], ['/products', 'Products', 'Products'], ['/themes', 'Themes', 'Shopify themes'],
  ['/brand-identity', 'Branding', 'Brand identity'], ['/stack', 'Stack', 'Which platform?'], ['/about', 'About', 'About us'],
  ['/careers', 'Careers', 'Careers'],
];
export const FOOTER_COLS: [string, [string, string][]][] = [
  ['Explore', [['/services', 'Services'], ['/products', 'Products'], ['/themes', 'Shopify themes'], ['/brand-identity', 'Brand identity'], ['/stack', 'Which platform?']]],
  ['Company', [['/about', 'About us'], ['/careers', 'Careers'], ['/contact', 'Contact'], ['/#work', 'Our work']]],
  ['Legal', [['/privacy', 'Privacy policy'], ['/terms', 'Terms of service']]],
];

