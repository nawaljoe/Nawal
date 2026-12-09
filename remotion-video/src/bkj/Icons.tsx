import React from "react";
import type { IconName } from "./cues";

const P: Record<IconName, React.ReactNode> = {
  mosque: (<><path d="M14 32C14 19 34 19 34 32" /><path d="M11 32H37V42H11Z" /><path d="M24 14V9" /><path d="M7 42V21L9 17L11 21V42" /><path d="M37 42V21L39 17L41 21V42" /><path d="M21 42V37a3 3 0 0 1 6 0V42" /></>),
  quran: (<><path d="M24 12C18 9 10 9 6 11V37C10 35 18 35 24 38C30 35 38 35 42 37V11C38 9 30 9 24 12Z" /><path d="M24 12V38" /></>),
  cap: (<><path d="M3 18L24 8L45 18L24 28Z" /><path d="M12 23V33C12 38 36 38 36 33V23" /><path d="M45 18V31" /></>),
  person: (<><circle cx="24" cy="15" r="7" /><path d="M9 41C9 28 39 28 39 41" /></>),
  pin: (<><path d="M24 43C24 43 9 28 9 19a15 15 0 0 1 30 0C39 28 24 43 24 43Z" /><circle cx="24" cy="19" r="5" /></>),
  clipboard: (<><rect x="10" y="9" width="28" height="33" rx="4" /><path d="M17 9V5h14v4" /><path d="M16 26l6 6 10-12" /></>),
  heart: (<path d="M24 41C10 30 6 21 10 15C14 9 21 11 24 17C27 11 34 9 38 15C42 21 38 30 24 41Z" />),
  spade: (<><path d="M33 6l9 9" /><path d="M38 11L26 23" /><path d="M26 23l-12 5-6 13 13-6 5-12Z" /></>),
  rings: (<><circle cx="18" cy="29" r="11" /><circle cx="31" cy="29" r="11" /><path d="M24 9l3 4-3 3-3-3Z" /></>),
  shield: (<><path d="M24 5L9 11V23C9 33 15 40 24 43C33 40 39 33 39 23V11Z" /><path d="M16 24l6 6 11-12" /></>),
  coin: (<><circle cx="24" cy="24" r="17" /><text x="24" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill="currentColor" stroke="none" fontFamily="Sora, sans-serif">RM</text></>),
  bowl: (<><path d="M6 24H42C42 34 34 41 24 41C14 41 6 34 6 24Z" /><path d="M16 12c-3 3 3 5 0 8M24 9c-3 3 3 5 0 8M32 12c-3 3 3 5 0 8" /><path d="M15 45H33" /></>),
  group: (<><circle cx="24" cy="15" r="6" /><circle cx="9" cy="21" r="4" /><circle cx="39" cy="21" r="4" /><path d="M13 41C13 29 35 29 35 41" /><path d="M2 37C2 29 9 27 14 30" /><path d="M46 37C46 29 39 27 34 30" /></>),
  badge: (<><circle cx="24" cy="19" r="12" /><path d="M17 29L14 44L24 38L34 44L31 29" /><path d="M24 13l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z" /></>),
  hafaz: (<><path d="M24 14C18 11 10 11 6 13V38C10 36 18 36 24 39C30 36 38 36 42 38V13C38 11 30 11 24 14Z" /><path d="M24 14V39" /><path d="M35 3l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z" /></>),
  crescent: (<><path d="M30 7a17 17 0 1 0 0 34 14 14 0 1 1 0-34Z" /><path d="M37 15l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z" /></>),
};

export const Icon: React.FC<{ name: IconName; size?: number; color?: string; stroke?: number }> = ({ name, size = 48, color = "currentColor", stroke = 2.6 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ color }}>
    {P[name]}
  </svg>
);
