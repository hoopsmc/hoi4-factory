// Pictures that carry text, a window, a face, icons or one thing that must stay complete.
// A card shows them whole. Add a line here, the build then fails until the card marks it.
export const WHOLE = [
  /focus-tree|tech-tree|interface\.webp|portrait|imagegen-icons|live-plan-lines|troll-model|game-icon|kit-card/,
  /\/wiki\/chaos-redux\/(card|settings_|help_window|event_|chaos_meter|cluster_details|condemnation|scenario_|super_event|crisis_map|abnormal_|chaos_warfare|event-0)/,
  /\/wiki\/zin\/(heroes|comics|units|realms)\//,
  /\/wiki\/tools\//,
  /(^|\/)(loop-[\w-]+|clients|maintain|faded-photo[\w-]*)\.(jpg|webp|png)$/
];
export const whole = src => WHOLE.some(rule => rule.test(src));

const card = /class="(?:[^"]* )?(?:bpic|shot|tpic|wpic|wcard)(?: [^"]*)?"[^>]*>\s*(?:<picture>\s*(?:<source[^>]*>\s*)*)?(<img [^>]*>)/g;
// Called by the build with every written page and the stylesheet.
export function checkCards(html, page) {
  for (const [, img] of html.matchAll(card)) {
    const src = img.match(/src="([^"]*)"/)[1];
    if (whole(src) && !/ data-whole[ >]/.test(img)) throw Error(`${page}: the card cuts ${src}, mark it data-whole`);
  }
}
export function checkStyle(css) {
  if (!/img\[data-whole\] \{ object-fit: contain !important;/.test(css)) throw Error('style.css no longer shows data-whole pictures whole');
}
