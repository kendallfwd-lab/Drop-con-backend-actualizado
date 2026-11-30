import '../styles/assistant-chat.css';

export default function LightningMascot({ size = 'medium', waving = false }) {
  return (
    <span className={`dz-mascot dz-mascot-${size}${waving ? ' is-waving' : ''}`} role="img" aria-label="Rayo, mascota de Drop Zone que lleva una caja de envío">
      <svg viewBox="0 0 150 150" aria-hidden="true">
        <g className="dz-mascot-sparkles" fill="#75c8ff">
          <path d="M17 42h7v3h-7zM19 40h3v7h-3z"/><path d="M128 30h7v3h-7zM130 28h3v7h-3z"/><circle cx="23" cy="105" r="2"/><circle cx="132" cy="112" r="2"/>
        </g>
        <g className="dz-mascot-bounce">
          <path className="dz-mascot-body" d="M73 9h43L94 48h31l-66 75 12-46H38L73 9Z"/>
          <path className="dz-mascot-shine" d="m77 17-27 55h25l-8 29 46-47H88l18-37z"/>
          <g className="dz-mascot-face">
            <ellipse cx="77" cy="58" rx="4.2" ry="6.3" fill="#10244a"/><ellipse cx="94" cy="55" rx="4.2" ry="6.3" fill="#10244a"/>
            <circle cx="78" cy="56" r="1.5" fill="#fff"/><circle cx="95" cy="53" r="1.5" fill="#fff"/>
            <path d="M79 70q8 8 15-1" fill="none" stroke="#10244a" strokeWidth="3" strokeLinecap="round"/>
          </g>
          <g className="dz-mascot-arm dz-mascot-arm-left"><path d="M49 75 31 86" fill="none" stroke="#1687ee" strokeWidth="7" strokeLinecap="round"/><circle cx="28" cy="88" r="7" fill="#44b2ff"/><path d="M24 88h8M28 84v8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/></g>
          <g className="dz-mascot-arm dz-mascot-arm-right"><path d="m109 68 13 13" fill="none" stroke="#1687ee" strokeWidth="7" strokeLinecap="round"/><circle cx="124" cy="84" r="7" fill="#44b2ff"/><path d="M121 83q3-4 6 0m-6 3q3-4 6 0" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round"/></g>
          <g className="dz-mascot-box"><path d="m91 89 22-7 22 8-22 9z" fill="#f7be66"/><path d="m91 89 22 10v27l-22-11z" fill="#e9a74f"/><path d="m113 99 22-9v27l-22 9z" fill="#f5b85b"/><path d="m108 91 7-2 7 3-7 3z" fill="#fff1d5"/><path d="M113 99v27" stroke="#d7913b" strokeWidth="2"/></g>
          <g className="dz-mascot-legs"><path d="m72 112-4 17" stroke="#176fe0" strokeWidth="7" strokeLinecap="round"/><path d="m82 111 5 18" stroke="#176fe0" strokeWidth="7" strokeLinecap="round"/><ellipse cx="65" cy="132" rx="10" ry="5" fill="#123f91"/><ellipse cx="90" cy="132" rx="10" ry="5" fill="#123f91"/></g>
        </g>
      </svg>
    </span>
  );
}
