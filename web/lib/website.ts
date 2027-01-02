/** Everything the owner can change under "Settings" and "Text", for the admin page and its server. Visitors' pages do not load this. */
import { type Field, SETTINGS, settingsAsText, type Values } from "./settings.ts";
import { defaults } from "./site.ts";
import { PAGES, wordsAsText } from "./words.ts";

export const GROUPS = SETTINGS.map((g) => (g.fields.length ? g : { ...g, fields: defaults.names.map((n): Field => ({ key: `names.${n.lang}`, label: n.language, kind: "line", most: 24, empty: n.lang !== "en" })) }));
export const FIELDS: Field[] = [...GROUPS, ...PAGES].flatMap((g) => g.fields as Field[]);
/** What each one says before any change. */
export const STARTS: Values = { ...settingsAsText(defaults), ...wordsAsText() };
