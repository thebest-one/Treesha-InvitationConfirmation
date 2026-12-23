export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
