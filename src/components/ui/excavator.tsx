// Ilustração vetorial decorativa em vista lateral.
export function Excavator() {
  return (
    <svg className="art w-full" viewBox="0 0 660 440" fill="none" aria-hidden="true">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" stroke="#35393e" />
        </pattern>
      </defs>
      <path fill="url(#grid)" d="M0 0h660v440H0z" />
      <g stroke="#73808b">
        <path d="M4 390h652M32 22v396M626 22v396M12 46h637" strokeDasharray="6 6" />
        <path d="M22 46h20m-10-10v20m584-10h20m-10-10v20M22 390h20m-10-10v20m584-10h20m-10-10v20" />
      </g>
      <g stroke="#111417" strokeWidth="4" strokeLinejoin="round" fill="var(--orange)">
        <path d="M127 303h165v24H127z" fill="#858c90"/>
        <rect x="68" y="321" width="288" height="67" rx="33" fill="#333a41" stroke="#8d949b" strokeDasharray="9 3" strokeWidth="7"/>
        <rect x="80" y="333" width="264" height="43" rx="22" fill="#16181b" stroke="#606973"/>
        {[103,139,175,211,247,283,319].map(x => (
          <g key={x}><circle cx={x} cy="355" r="16" fill="#485059"/><circle cx={x} cy="355" r="6" fill="#9da4a9"/></g>
        ))}
        <path d="M264 263 376 86l95-44 22 13-82 66-77 167z"/>
        <path d="m324 256 78-154 89-48-80 67-77 167z" fill="var(--deep)"/>
        <path d="m323 164 62-100 86-30" stroke="#a1aab3" strokeWidth="7"/>
        <path d="m325 161 56-91 33-13" stroke="var(--orange)" strokeWidth="11"/>
        <path d="m365 227 32-112" stroke="#abb1b8" strokeWidth="10"/>
        <path d="m350 281 34-116" stroke="var(--orange)" strokeWidth="17"/>
        <path d="m467 28 37 17 65 250-18 8-81-211z"/>
        <path d="m482 89 70 211 16-5z" fill="var(--deep)"/>
        <path d="m504 68 49 43 39 185" stroke="#bcc3c9" strokeWidth="8"/>
        <path d="m507 70 44 41 22 100" stroke="var(--orange)" strokeWidth="14"/>
        <path d="m550 291 38-9 25 54-38 47-107 3 27-15 39-24z"/>
        <path d="m469 386 30-19 43-13 35-49 28 22-34 57z" fill="var(--deep)"/>
        <path d="M61 244h125v-52l14-13h74l26 77h29l12 51H52l-9-23v-23z"/>
        <path d="M192 248v-54l12-8h63l22 62z" fill="#3b4852"/>
        <path d="M233 187v66m-39 16h95m-65-12h-19" />
        <path d="M204 196h17l-19 30zm37 0h13l-13 26z" fill="#82909a" stroke="none"/>
        <path d="M42 279h142v-35H59l-16 17zM54 295h285v12H54z" fill="var(--deep)"/>
        <path d="M69 244v-13h89v13m-44-12v-27h-9" fill="#565e65" stroke="#8d949b"/>
        <path d="M68 257h61m-63 8h63m-65 8h65" />
        <circle cx="483" cy="60" r="7" fill="#adb4bb"/>
        <circle cx="561" cy="301" r="7" fill="#adb4bb"/>
        <circle cx="308" cy="275" r="10" fill="#444a4e"/>
      </g>
    </svg>
  );
}
