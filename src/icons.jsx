// Small set of SF-Symbols-like glyphs. Each icon takes { size, stroke }.
const S = ({ size = 20, stroke = 1.7, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const Search = (p) => <S {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></S>
export const Arrow = (p) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>
export const Back = (p) => <S {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>
export const Copy = (p) => <S {...p}><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></S>
export const Check = (p) => <S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>
export const Swap = (p) => <S {...p}><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" /></S>
export const Close = (p) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>
export const Case = (p) => <S {...p}><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" /></S>
export const Keycap = (p) => <S {...p}><rect x="3" y="5" width="18" height="14" rx="3.5" /><path d="M7 10h.01M11 10h.01M15 10h.01M8 14.5h8" /></S>
export const Barcode = (p) => <S {...p}><path d="M4 6v12M8 6v12M11 6v12M14 6v12M18 6v12M20 6v12" /></S>
export const Palette = (p) => <S {...p}><path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-3.9-4-7-9-7Z" /><circle cx="7.5" cy="11" r=".9" fill="currentColor" /><circle cx="10.5" cy="7.5" r=".9" fill="currentColor" /><circle cx="15" cy="8" r=".9" fill="currentColor" /></S>
export const Clock = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></S>
export const Shield = (p) => <S {...p}><path d="M12 3 5 6v5.5c0 4.3 2.9 7.7 7 9.5 4.1-1.8 7-5.2 7-9.5V6l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></S>
export const Hash = (p) => <S {...p}><path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" /></S>
export const Sun = (p) => <S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.5 4.5l1.4 1.4M18.1 18.1l1.4 1.4M2.5 12h2M19.5 12h2M4.5 19.5l1.4-1.4M18.1 5.9l1.4-1.4" /></S>
export const Moon = (p) => <S {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></S>
export const Cmd = (p) => <S {...p} fill="none"><path d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H9Zm0 0h6m-6 0v6m6-6V6.5A2.5 2.5 0 1 1 17.5 9H15Zm0 0v6m0 0v2.5a2.5 2.5 0 1 0 2.5-2.5H15Zm0 0H9m0 0v2.5A2.5 2.5 0 1 1 6.5 15H9Z" /></S>
export const Link = (p) => <S {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></S>
export const Sparkle = (p) => <S {...p}><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18.2l-1.8-5.6L4.5 10.8 10.2 9 12 3.5Z" /><path d="M19 17v3M17.5 18.5h3" /></S>
export const Text = (p) => <S {...p}><path d="M5 6h14M12 6v13M9 19h6" /></S>
export const Down = (p) => <S {...p}><path d="M12 4v15M6 13l6 6 6-6" /></S>
export const Up = (p) => <S {...p}><path d="M12 20V5M6 11l6-6 6 6" /></S>
export const Bank = (p) => <S {...p}><path d="M3 9.5 12 4l9 5.5" /><path d="M5.5 10.5v7.5M10 10.5v7.5M14 10.5v7.5M18.5 10.5v7.5" /><path d="M3 20.5h18" /></S>
export const Scale = (p) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="4" /><path d="M7.5 11a5 5 0 0 1 9 0" /><path d="m12 11.5 2.2-3.2" /></S>
export const Receipt = (p) => <S {...p}><path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5V3Z" /><path d="M9 8h6M9 11.5h6M9 15h3.5" /></S>
export const Calendar = (p) => <S {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /></S>
export const Cake = (p) => <S {...p}><path d="M4.5 12.5h15V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-6.5Z" /><path d="M4.5 16.5c1.7 1.5 3.3 1.5 5 0 1.7 1.5 3.3 1.5 5 0 1.7 1.5 3.3 1.5 5 0" /><path d="M8.5 12.5V9.5M12 12.5V9.5M15.5 12.5V9.5" /><path d="M8.5 7.2c0-.9 1-1.1 1-2.2M12 7.2c0-.9 1-1.1 1-2.2M15.5 7.2c0-.9 1-1.1 1-2.2" /></S>
export const Qr = (p) => <S {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><path d="M6.6 6.6h1.3v1.3H6.6zM16.1 6.6h1.3v1.3h-1.3zM6.6 16.1h1.3v1.3H6.6z" fill="currentColor" stroke="none" /><path d="M13.5 13.5h2.8v2.8h-2.8zM18.2 13.5h1.8M18.2 16.3v2.2M13.5 18.2h2.8M16.3 20h3.7" /></S>
export const Help = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.7 2.3c-.9.5-1.3 1-1.3 2" /><path d="M12 17h.01" /></S>

export const Pin = (p) => (
  <S {...p}>
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </S>
)
export const PinFill = ({ size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    <path d="M12 17v5" fill="none" strokeWidth="2" />
  </svg>
)
export const Sliders = (p) => <S {...p}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></S>
export const Calculator = (p) => <S {...p}><rect x="5" y="3" width="14" height="18" rx="3" /><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" /></S>
export const Percent = (p) => <S {...p}><path d="M19 5 5 19" /><circle cx="7.5" cy="7.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" /></S>
export const Dice = (p) => <S {...p}><rect x="4" y="4" width="16" height="16" rx="4" /><g fill="currentColor" stroke="none"><circle cx="8.5" cy="8.5" r="1.3" /><circle cx="15.5" cy="8.5" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="8.5" cy="15.5" r="1.3" /><circle cx="15.5" cy="15.5" r="1.3" /></g></S>
export const Coin = (p) => <S {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5" /><path d="M12 9.8v4.4" /></S>
export const Picker = (p) => <S {...p}><path d="M9 6.5h11M9 12h11M9 17.5h11" /><path d="M4 6.5h.01M4 12h.01M4 17.5h.01" /></S>
export const Hourglass = (p) => <S {...p}><path d="M7 3h10M7 21h10M8 3v3.2c0 2 1.4 3.3 4 5.3 2.6-2 4-3.3 4-5.3V3M8 21v-3.2c0-2 1.4-3.3 4-5.3 2.6 2 4 3.3 4 5.3V21" /></S>
export const Stopwatch = (p) => <S {...p}><circle cx="12" cy="13.5" r="7.5" /><path d="M12 9.5v4l2.6 1.6M9.5 2.5h5M12 2.5v3M18.3 6.8 20 5" /></S>
export const Flame = (p) => <S {...p}><path d="M12 3c.8 2.8 5 5 5 9.8a5 5 0 0 1-10 0c0-1.9 1-3.4 2.1-4.4.2 1.4.9 2.2 1.9 2.7 0-2.9.2-5.3 1-8.1Z" /></S>
export const Ruler = (p) => <S {...p}><path d="M14.2 3.3 20.7 9.8 9.8 20.7 3.3 14.2 14.2 3.3Z" /><path d="m7.2 14.6 1.6 1.6M10.2 11.6l1.6 1.6M13.2 8.6l1.6 1.6M16.4 5.4l1.6 1.6" /></S>
export const Key = (p) => <S {...p}><circle cx="7.5" cy="15.5" r="3.8" /><path d="m10.3 13.5 9.2-9.2M16 7.8l2.6 2.6M18.6 5.2l2.4 2.4" /></S>
