const shell='<path fill="#ff9477" d="M16 36 6 26Q2 20 7 17Q6 11 12 11Q14 5 20 8Q25 2 30 8Q36 6 37 12Q43 12 42 19Q47 23 42 28L32 36 34 41H14Z"/><path stroke="#ffdfac" stroke-width="3.6" d="m11 19 9 13m-3-19 5 17m3-19v18m7-16-5 18m11-12-9 14"/><path fill="#fff5c9" d="M16 36q8-7 16 0l2 5H14Z"/>';
const images={
 sun:'<g fill="#ffc432" stroke="#a65a21"><path d="m24 1 5 7 9-3 1 9 7 4-5 7 4 8-9 2-2 8-8-3-7 6-4-8-9 1 1-9-6-6 7-6-2-8 9 1Z"/><circle cx="24" cy="24" r="13" fill="#ffda43"/><path d="M15 22a9 9 0 0 1 8-7" stroke="#fff8ad" stroke-width="4"/></g>',
 moon:'<path fill="#f6d569" d="M32 4A21 21 0 1 0 45 31 18 18 0 0 1 32 4Z"/><path fill="#fff8bc" d="m37 8 2 5 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
 heart:'<path fill="#f44f4f" d="M24 43 7 27C-6 12 12-2 24 12 36-2 54 12 41 27Z"/><path stroke="#ffb59a" stroke-width="5" d="M11 20q0-6 6-6"/>',
 coin:'<circle cx="24" cy="25" r="20" fill="#dd831c"/><circle cx="24" cy="22" r="19" fill="#ffda48"/><circle cx="24" cy="22" r="14" fill="#ffb51d" stroke="#e4901c"/><path d="m24 12 7 10-7 10-7-10Z" fill="#fff2a4" stroke="#ffdb4a"/><path d="M10 18q2-8 9-9" stroke="#fffbb5" stroke-width="4"/>',
 book:'<g transform="rotate(10 24 24)"><rect x="8" y="5" width="31" height="39" rx="5" fill="#13847d"/><path fill="#fff3ce" d="M39 42H13q-7-4 0-8h26Z"/><path d="M13 5h26v29H13Z" fill="#3cb699"/><path d="M21 37v9l4-3 4 3v-9" fill="#ff7348"/><path d="M18 17h16q-1 9-8 9t-8-9" fill="#fff3c5" stroke="none"/><path d="m26 17 6-8" stroke="#fff3c5" stroke-width="2.8"/></g>',
 sound:'<path fill="#ffb43b" d="M5 17h9L26 7v34L14 31H5Z"/><path fill="none" stroke-width="4" d="M32 16q7 7 0 16M38 10q13 13 0 28"/>',
 muted:'<path fill="#c4bdb3" d="M5 17h9L26 7v34L14 31H5Z"/><path d="m32 19 11 11M43 19 32 30" stroke-width="4"/>',
 pause:'<rect x="10" y="8" width="10" height="32" rx="4" fill="#245a5a"/><rect x="28" y="8" width="10" height="32" rx="4" fill="#245a5a"/>',
 star:'<path d="m24 3 6.8 13 14.4 2.3-10.4 10 2.4 15L24 36l-13.2 7.3 2.4-15-10.4-10L17.2 16Z" fill="#ffcf3c" stroke="#af621b"/><path d="m19 19 5-8" stroke="#fff9c5" stroke-width="3"/>',
 bowl:'<path stroke-width="3" d="m11 20 27-15m-20 14 23-9"/><path d="M4 20h40q-1 15-16 19v3h-9v-3Q6 35 4 20Z" fill="#fe7954"/><path d="M7 26h34" stroke="#ffecb9" stroke-width="4"/>',
 bell:'<circle cx="24" cy="39" r="5" fill="#da732c"/><path fill="#ffc438" d="M6 37q5-3 5-14T21 9q0-8 6-4l1 5q10 3 10 15 0 8 5 12Z"/><path d="M17 23q0-6 4-7" stroke="#fff2ad" stroke-width="4"/>',
 chest:'<rect x="4" y="11" width="40" height="29" rx="4" fill="#c78147"/><path d="M4 25V12q0-7 7-7h26q7 0 7 7v13Z" fill="#258877"/><path d="M11 6v33m26-33v33"/><rect x="19" y="20" width="10" height="11" rx="2" fill="#ffcf3c"/>',
 basket:'<path fill="none" stroke="#97491e" stroke-width="5" d="M11 26Q12-12 37 23"/><path d="M4 20h40l-5 22H10Z" fill="#e29b4e"/><path fill="none" stroke="#ae5924" d="m14 24 3 16m7-16v16m10-16-3 16M8 32h32"/><rect x="3" y="18" width="42" height="7" rx="3" fill="#ffce76"/>',
 pan:'<path fill="#db8948" d="m21 25 17-22q8-2 7 6L24 30Z"/><circle fill="#6b757b" cx="19" cy="29" r="15"/><circle fill="#33404c" cx="19" cy="29" r="11"/>',
 lamp:'<path stroke-width="4" fill="none" d="M15 15Q24-9 33 15"/><rect fill="#ffba2b" x="10" y="14" width="28" height="25" rx="10"/><path fill="#fffdb9" d="M24 18q-15 16 0 17 12-1 0-17" stroke="none"/><path fill="#34585a" d="m8 14 8-6h16l8 6ZM10 43l4-6h20l4 6Z"/>',
 dash:'<path fill="#ffc53c" d="M27 3 5 28h16l-3 17 25-28H26Z"/>',
 close:'<path d="m13 13 22 22M35 13 13 35" stroke-width="6"/>',
 shell,
 weed:'<path fill="#148558" d="M13 41Q-3 17 7 15t13 16Q12 3 22 3t6 29Q34 5 42 13t-8 28Z"/><path d="M13 39Q-1 21 10 22q7 1 11 10Q17 9 25 13q4 4 1 20 8-17 14-11t-8 18Z" fill="#52bd6d"/><path fill="#a58254" d="m11 43 5-9h15l6 9Z"/>',
 mushroom:'<path fill="#fff1bc" d="M18 21q-11 23 5 23 17 0 7-23Z"/><path fill="#d76335" d="M5 23q0-16 19-19 17 1 20 18 0 6-20 6T5 23"/><path stroke="#ffdf94" stroke-width="5" d="m15 16 2-2m12-2h.6m6 6 .5.8"/>',
 shrimp:'<path fill="#fc7850" d="m16 33-8 9q-4 0-3-8l3-3q-6-5-4-11l10 3Q15 2 31 6q14 4 14 18l-5 12q-1 7-11 6L18 31q4-7 12-6-7-12-14 8Z"/><path fill="none" d="m12 22 8 1m-2-13 4 9m7-12-1 12m12-7-9 9m12 1-9 4" stroke="#ffe4a9" stroke-width="3"/><circle cx="29" cy="32" r="2" fill="#34251d"/>',
};
export const foodArt=['shell','weed','mushroom','shrimp'];
export const gearArt=['pan','basket','lamp'];
export function icon(key,cls=''){return '<svg aria-hidden="true" class="ico '+cls+'" viewBox="0 0 48 48" stroke="#492f26" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">'+images[key]+'</svg>'}
