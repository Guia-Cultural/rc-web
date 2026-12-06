function waveD(y, amp, len) {
  let d = `M${-len} ${y}`;
  for (let x = -len; x < 1500; x += len) {
    d += `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`;
  }
  return `${d}V300H${-len}Z`;
}

function peaksD(top, bottom, step, height) {
  let d = `M0 ${bottom}`;
  for (let x = 0, i = 0; x <= 1260; x += step, i += 1) {
    const py = i % 2 === 0 ? top + ((i * 23) % Math.max(10, Math.round(height))) : bottom - 15;
    d += `L${x} ${py}`;
  }
  return `${d}L1260 ${bottom}V300H0Z`;
}

function SunGlow({ x, y, r, fill }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 2.2} fill={fill} opacity=".18" />
      <circle r={r * 1.5} fill={fill} opacity=".28" />
      <circle r={r} fill={fill} />
    </g>
  );
}

function Cloud({ x, y, s, delay = 0 }) {
  return (
    <g className="sc-cl" style={{ animationDelay: `${delay}s` }}>
      <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".85">
        <ellipse rx="40" ry="16" />
        <ellipse cx="-22" cy="4" rx="26" ry="12" />
        <ellipse cx="26" cy="5" rx="28" ry="11" />
      </g>
    </g>
  );
}

function Pine({ x, y, s, fill, snow = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M0-70L16-35H6L22-8H-22L-6-35H-16Z" />
      {snow ? <path d="M0-70L8-52H-8ZM-10-34H10L16-22H-16Z" fill="#fff" /> : null}
      <rect x="-3" y="-8" width="6" height="12" />
    </g>
  );
}

function Palm({ x, y, s }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0Q8-50 26-110" stroke="#4a2f17" strokeWidth="8" fill="none" strokeLinecap="round" />
      <g fill="#1e7a45" transform="translate(26 -110)">
        {[-70, -35, 0, 35, 70, 105].map((ang) => (
          <ellipse key={ang} cx="34" cy="0" rx="38" ry="8" transform={`rotate(${ang})`} />
        ))}
      </g>
    </g>
  );
}

const SCENE_ALIASES = {
  lit: "praias",
  praia: "praias",
  cidade: "cidades",
  romantico: "romanticos",
  trilha: "trilhas",
};

const CITY_BUILDINGS = (() => {
  const out = [];
  let x = 0;
  let seed = 13;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  while (x < 1200) {
    const w = Math.floor(38 + rand() * 50);
    const h = Math.floor(60 + rand() * 220);
    const windows = [];
    for (let yy = 300 - h + 10; yy < 290; yy += 16) {
      for (let xx = x + 6; xx < x + w - 8; xx += 13) {
        if (rand() < 0.38) windows.push({ xx, yy });
      }
    }
    out.push({ x, w, h, windows });
    x += w + 4;
  }
  return out;
})();

export default function RoteiroScene({ id = "scene", sceneKey = "neutro" }) {
  const key = SCENE_ALIASES[sceneKey] || sceneKey || "neutro";

  let sky;
  let ground;

  if (key === "praias") {
    sky = (
      <>
        <SunGlow x={1010} y={80} r={34} fill="#FFE45E" />
        <Cloud x={420} y={70} s={1.3} delay={-3} />
        <Cloud x={760} y={40} s={1} delay={-7} />
      </>
    );
    ground = (
      <>
        <path className="sc-w" style={{ "--l": "200px" }} d={waveD(150, 12, 200)} fill="#0A8FA5" opacity=".5" />
        <path className="sc-w" style={{ "--l": "160px" }} d={waveD(174, 14, 160)} fill="#12B5CB" opacity=".6" />
        <g transform="translate(640 150)">
          <path d="M-24 0H24L15 11H-15Z" fill="#fff" />
          <path d="M0-5V-44L26-7Z" fill="#fff" opacity=".9" />
        </g>
        <path className="sc-w" style={{ "--l": "220px" }} d={waveD(200, 10, 220)} fill="#2BD4E6" opacity=".8" />
        <path d="M0 232Q300 205 600 226T1200 218V300H0Z" fill="#F4D58D" />
        <path d="M0 262Q400 244 800 258T1200 250V300H0Z" fill="#EBC678" />
        <g transform="translate(300 240)">
          <path d="M-34 0A34 34 0 0 1 34 0Z" fill="#FF7A5A" />
          <path d="M0 0V40" stroke="#6b4a2b" strokeWidth="4" />
        </g>
        <Palm x={1040} y={240} s={1.25} />
        <Palm x={1110} y={246} s={0.95} />
        <Palm x={120} y={244} s={1} />
      </>
    );
  } else if (key === "natureza") {
    sky = (
      <>
        <SunGlow x={1020} y={70} r={30} fill="#E9FF8A" />
        <Cloud x={220} y={70} s={1.4} delay={-2} />
        <Cloud x={760} y={110} s={1} delay={-5} />
      </>
    );
    ground = (
      <>
        <path d={waveD(150, 28, 420)} fill="#2E9A56" opacity=".5" />
        <path d={waveD(195, 22, 320)} fill="#1F7A42" opacity=".8" />
        <path d={waveD(240, 16, 260)} fill="#145C31" opacity="1" />
        {Array.from({ length: 16 }, (_, i) => (
          <Pine
            key={i}
            x={30 + i * 75}
            y={272 - (i % 3) * 4}
            s={0.6 + (i % 4) * 0.14}
            fill={["#0f5a31", "#17803f", "#0b4526"][i % 3]}
          />
        ))}
        <path d="M0 285H1200V300H0Z" fill="#0b4526" />
      </>
    );
  } else if (key === "cidades") {
    sky = (
      <>
        <circle cx="1050" cy="80" r="28" fill="#FFF1B8" opacity=".9" />
        {Array.from({ length: 24 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 97 + 40) % 1180}
            cy={24 + ((i * 37) % 150)}
            r={1 + (i % 3) * 0.45}
            fill="#fff"
            opacity=".7"
          />
        ))}
      </>
    );
    ground = (
      <>
        {CITY_BUILDINGS.map((b) => (
          <g key={b.x}>
            <rect x={b.x} y={300 - b.h} width={b.w} height={b.h} fill="#0b1430" opacity=".95" />
            {b.windows.map((win, wi) => (
              <rect key={wi} x={win.xx} y={win.yy} width="6" height="8" fill="#FFD27A" />
            ))}
          </g>
        ))}
      </>
    );
  } else if (key === "historia") {
    const colors = ["#F6D58E", "#E8B96B", "#D9A04A", "#EBD9B0", "#C98A4B"];
    sky = (
      <>
        <SunGlow x={1000} y={90} r={30} fill="#FFE2A0" />
        <Cloud x={260} y={80} s={1.3} delay={-4} />
        <Cloud x={700} y={50} s={1} delay={-8} />
      </>
    );
    ground = (
      <>
        {Array.from({ length: 11 }, (_, i) => {
          if (i === 5) {
            const x = 550;
            return (
              <g key={i}>
                <rect x={x} y="110" width="150" height="190" fill="#EBD9B0" />
                <path d={`M${x} 110L${x + 75} 40L${x + 150} 110Z`} fill="#9C3B4B" />
                <rect x={x + 62} y="12" width="26" height="40" fill="#EBD9B0" />
                <path d={`M${x + 60} 14L${x + 75} -6L${x + 90} 14Z`} fill="#9C3B4B" />
                <path d={`M${x + 75}-6V-22M${x + 68}-16H${x + 82}`} stroke="#4B2B14" strokeWidth="3" />
                <path d={`M${x + 55} 300V230a20 20 0 0 1 40 0V300Z`} fill="#3B1D0C" />
                <circle cx={x + 75} cy="78" r="10" fill="#3B1D0C" />
              </g>
            );
          }
          const x = i < 5 ? -20 + i * 114 : 700 + (i - 6) * 114;
          const ht = 75 + (i % 3) * 18;
          return (
            <g key={i}>
              <rect x={x} y={300 - ht - 40} width="110" height={ht + 40} fill={colors[i % 5]} />
              <path
                d={`M${x - 6} ${300 - ht - 40}L${x + 55} ${300 - ht - 70}L${x + 116} ${300 - ht - 40}Z`}
                fill="#B5532E"
              />
              <path
                d={`M${x + 18} 300V${300 - ht + 8}a12 12 0 0 1 24 0V300ZM${x + 66} ${300 - ht + 10}h24v26h-24z`}
                fill="#3B1D0C"
                opacity=".75"
              />
            </g>
          );
        })}
        <rect y="282" width="1200" height="18" fill="#3B1D0C" opacity=".9" />
      </>
    );
  } else if (key === "romanticos") {
    sky = (
      <>
        <path d="M1010 120a46 46 0 1 0 40 76a58 58 0 0 1-40-76z" fill="#FFF1B8" />
        {Array.from({ length: 25 }, (_, i) => {
          const x = i * 50;
          const y = 62 + Math.sin((i / 24) * Math.PI * 3) * 38;
          return <circle key={i} cx={x} cy={Math.round(y)} r="5" fill={i % 2 ? "#FFC2D1" : "#FFF1B8"} />;
        })}
        {[
          [260, 150, "#FF5C8A"],
          [300, 125, "#FFB3C7"],
          [880, 150, "#FF5C8A"],
        ].map(([x, y, fill], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 14C-26-8-20-34 0-20C20-34 26-8 0 14Z" fill={fill} />
            <path d="M0 14L3 70" stroke="#fff" opacity=".6" />
          </g>
        ))}
      </>
    );
    ground = (
      <>
        <path d={waveD(170, 26, 420)} fill="#8C2B4F" opacity=".55" />
        <path d={waveD(225, 18, 300)} fill="#5B1B38" opacity=".9" />
        <path d={waveD(270, 12, 260)} fill="#3E1026" opacity="1" />
      </>
    );
  } else if (key === "aventura") {
    sky = (
      <>
        <SunGlow x={1000} y={90} r={28} fill="#FFE14D" />
        <g transform="translate(300 130)">
          <path d="M0-50C-42-50-44 0-10 18H10C44 0 42-50 0-50Z" fill="#FFE14D" />
          <path d="M-4-50C-18-30-18 0-6 18M4-50C18-30 18 0 6 18" stroke="#D9432B" strokeWidth="3" fill="none" />
          <path d="M-10 18L-8 36H8L10 18Z" fill="#4A1208" />
        </g>
        <g transform="translate(720 90)">
          <path d="M-30 0Q0-24 30 0Q0-8-30 0Z" fill="#FF6A3D" />
          <path d="M-22 0L0 22L22 0" stroke="#4A1208" strokeWidth="1.5" fill="none" />
        </g>
      </>
    );
    ground = (
      <>
        <path d={peaksD(60, 200, 90, 100)} fill="#7A2410" opacity=".6" />
        <path d={peaksD(110, 230, 60, 140)} fill="#5A1A0A" opacity=".8" />
        <path d={waveD(262, 14, 260)} fill="#3A0F05" opacity="1" />
      </>
    );
  } else if (key === "trilhas") {
    sky = (
      <>
        <SunGlow x={1010} y={80} r={26} fill="#F2D48A" />
        <Cloud x={400} y={70} s={1.3} delay={-2} />
        <Cloud x={700} y={110} s={1} delay={-6} />
      </>
    );
    ground = (
      <>
        <path d={peaksD(40, 200, 80, 150)} fill="#4B3A1E" opacity=".55" />
        <path d={waveD(230, 16, 300)} fill="#2B2418" opacity=".6" />
        {Array.from({ length: 14 }, (_, i) => (
          <Pine
            key={i}
            x={25 + i * 88}
            y={278 - (i % 3) * 3}
            s={0.65 + (i % 4) * 0.14}
            fill={["#2F4A1E", "#3E5C26", "#27401A"][i % 3]}
          />
        ))}
        <path
          d="M60 292C260 270 200 238 420 228S700 190 820 160S1020 120 1120 88"
          stroke="#F2D48A"
          strokeWidth="4"
          strokeDasharray="8 10"
          fill="none"
        />
        <circle cx="420" cy="228" r="7" fill="#fff" />
        <path d="M0 288H1200V300H0Z" fill="#2B2418" />
      </>
    );
  } else if (key === "sul") {
    sky = (
      <>
        <circle cx="1040" cy="90" r="26" fill="#EAF6FF" opacity=".9" />
        <Cloud x={260} y={80} s={1.4} delay={-1} />
        <Cloud x={700} y={50} s={1.2} delay={-6} />
      </>
    );
    ground = (
      <>
        <path d={peaksD(30, 190, 60, 150)} fill="#DCEEFF" opacity=".8" />
        <path d={waveD(220, 16, 320)} fill="#fff" opacity=".5" />
        {Array.from({ length: 14 }, (_, i) => (
          <Pine key={i} x={30 + i * 85} y={274 - (i % 3) * 4} s={0.65 + (i % 4) * 0.12} fill="#0c3b3a" snow />
        ))}
        <path d="M0 262Q300 244 600 258T1200 250V300H0Z" fill="#fff" />
      </>
    );
  } else if (key === "norte") {
    sky = (
      <>
        <Cloud x={300} y={70} s={1.5} delay={-3} />
        <Cloud x={850} y={100} s={1.8} delay={-9} />
        {[
          [420, 110],
          [520, 80],
          [760, 130],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x - 12} ${y}Q${x} ${y - 12} ${x + 12} ${y}`} stroke="#fff" fill="none" strokeWidth="2.5" />
        ))}
      </>
    );
    ground = (
      <>
        {[
          [150, 0.35, "#0F5B2B", 36],
          [200, 0.6, "#14753A", 30],
          [255, 1, "#0B4A22", 28],
        ].map(([y, opacity, fill, r], layerIdx) =>
          Array.from({ length: Math.ceil(1260 / (r * 1.5)) }, (_, xi) => (
            <circle
              key={`${layerIdx}-${xi}`}
              cx={Math.round(-20 + xi * r * 1.5)}
              cy={Math.round(y - ((xi * 7) % 24))}
              r={r + (xi % 3) * 3}
              fill={fill}
              opacity={opacity}
            />
          ))
        )}
        <rect y="250" width="1200" height="50" fill="#0B4A22" />
        <path d="M0 280C250 262 450 292 700 276S1050 260 1200 278V300H0Z" fill="#4FB3D9" opacity=".85" />
      </>
    );
  } else if (key === "centro") {
    sky = (
      <>
        <SunGlow x={940} y={150} r={48} fill="#FFB43A" />
        <Cloud x={260} y={80} s={1.3} delay={-4} />
        <Cloud x={600} y={50} s={1} delay={-8} />
      </>
    );
    ground = (
      <>
        <path d={waveD(190, 12, 500)} fill="#A8741A" opacity=".7" />
        <path d="M0 252Q300 238 600 250T1200 244V300H0Z" fill="#8C5E14" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${65 + i * 135} 250) scale(${(0.75 + (i % 3) * 0.18).toFixed(2)})`}>
            <path
              d="M0 0Q-4-30-14-52M0-20Q8-34 18-44"
              stroke="#4a2f17"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse cx="0" cy="-60" rx="48" ry="16" fill="#5B7F2B" />
            <ellipse cx="22" cy="-48" rx="30" ry="11" fill="#6E9A33" />
          </g>
        ))}
        {Array.from({ length: 40 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 30} 300Q${i * 30 + 3} ${258 - (i % 4) * 4} ${i * 30 + 6} ${246 - (i % 3) * 5}`}
            stroke="#E7B24A"
            strokeWidth="2.5"
            fill="none"
          />
        ))}
      </>
    );
  } else if (key === "ne") {
    sky = (
      <>
        <g transform="translate(980 130)">
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x="-2"
              y="-120"
              width="4"
              height="40"
              rx="2"
              transform={`rotate(${i * 30})`}
              fill="#FFE08A"
              opacity=".5"
            />
          ))}
        </g>
        <SunGlow x={980} y={130} r={44} fill="#FFF1A8" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${150 + i * 260} ${170 + i * 12}q20-16 40 0t40 0t40 0`}
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            opacity=".25"
          />
        ))}
      </>
    );
    ground = (
      <>
        <path d={waveD(180, 22, 380)} fill="#B8480F" opacity=".85" />
        <path d={waveD(225, 16, 300)} fill="#8F3408" opacity="1" />
        <rect y="262" width="1200" height="38" fill="#8F3408" />
        {[
          [180, 1],
          [420, 0.7],
          [700, 1.1],
        ].map(([x, s], i) => (
          <g key={i} transform={`translate(${x} 250) scale(${s})`} fill="#2F6B2A">
            <rect x="-6" y="-60" width="12" height="60" rx="6" />
            <path d="M-6-30H-20a8 8 0 0 1-8-8V-48h8V-38H-6ZM6-22H20a8 8 0 0 0 8-8V-40h-8v10H6Z" />
          </g>
        ))}
        <Palm x={1060} y={250} s={1.1} />
        <Palm x={1120} y={256} s={0.8} />
      </>
    );
  } else if (key === "gastronomia") {
    const flagColors = ["#E8222B", "#FFD21F", "#fff", "#2BAE5E"];
    sky = (
      <>
        <path d="M0 40Q300 80 600 40T1200 40" stroke="#fff" opacity=".6" fill="none" strokeWidth="2" />
        {Array.from({ length: 20 }, (_, i) => {
          const x = i * 62;
          const y = Math.round(44 + Math.sin(i * 0.9) * 14);
          return <path key={i} d={`M${x} ${y}l18 0l-9 22Z`} fill={flagColors[i % 4]} opacity=".9" />;
        })}
        <Cloud x={400} y={160} s={1.2} delay={-4} />
        <SunGlow x={1010} y={150} r={30} fill="#FFE2A0" />
      </>
    );
    ground = (
      <>
        {Array.from({ length: 7 }, (_, i) => {
          const x = 20 + i * 172;
          const c = i % 2 ? "#E8222B" : "#FFB400";
          const fruits = ["#E8222B", "#FF8A3D", "#7BC043", "#FFD21F", "#9C3B4B"];
          return (
            <g key={i}>
              <path d={`M${x} 130h140l-12 34h-116Z`} fill={c} />
              <path
                d={`M${x + 20} 130l-8 34M${x + 46} 130l-4 34M${x + 70} 130v34M${x + 94} 130l4 34M${x + 120} 130l8 34`}
                stroke="#fff"
                strokeWidth="5"
                opacity=".85"
              />
              <rect x={x + 12} y="168" width="116" height="70" fill="#6B3A1F" />
              <rect x={x + 8} y="164" width="124" height="8" fill="#8A4B27" />
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={x + 26 + k * 20} cy="158" r="8" fill={fruits[(i + k) % 5]} />
              ))}
            </g>
          );
        })}
        <rect y="240" width="1200" height="60" fill="#3E1F0C" />
      </>
    );
  } else if (key === "festas") {
    const confettiColors = ["#FF4FA3", "#FFD21F", "#4FD1FF", "#7CFF6B"];
    sky = (
      <>
        <path d="M200 0L330 260H70Z M1000 0L1130 260H870Z M600 0L690 240H510Z" fill="#fff" opacity=".1" />
        {Array.from({ length: 40 }, (_, i) => (
          <rect
            key={i}
            x={(i * 61 + 20) % 1180}
            y={20 + ((i * 29) % 210)}
            width="7"
            height="12"
            rx="2"
            fill={confettiColors[i % 4]}
            transform={`rotate(${(i * 37) % 180} 600 120)`}
            opacity=".85"
          />
        ))}
      </>
    );
    ground = (
      <>
        <rect x="380" y="130" width="440" height="110" rx="6" fill="#1b0b3a" />
        <rect x="380" y="130" width="440" height="14" fill="#FF4FA3" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={410 + i * 54} cy="137" r="5" fill="#FFD21F" />
        ))}
        <rect x="560" y="160" width="80" height="80" fill="#2d1359" />
        {Array.from({ length: 42 }, (_, i) => {
          const x = i * 28;
          const y = 252 + (i % 4) * 7;
          const r = 9 + (i % 3);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="#12052B" />
              <rect x={x - 9} y={y + r - 2} width="18" height="60" fill="#12052B" />
              {i % 3 === 0 ? <path d={`M${x + 6} ${y}l8 -26`} stroke="#12052B" strokeWidth="4" /> : null}
            </g>
          );
        })}
      </>
    );
  } else if (key === "bemestar") {
    sky = (
      <>
        <SunGlow x={600} y={170} r={40} fill="#FFD9B0" />
        <Cloud x={240} y={80} s={1.3} delay={-3} />
        <Cloud x={900} y={60} s={1.1} delay={-7} />
      </>
    );
    ground = (
      <>
        <path d={waveD(180, 18, 420)} fill="#2FA58F" opacity=".6" />
        <path className="sc-w" style={{ "--l": "200px" }} d={waveD(220, 10, 200)} fill="#5FD6C2" opacity=".7" />
        <rect y="262" width="1200" height="38" fill="#1E6B5E" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 40 + i * 36;
          const h = 135 + (i % 3) * 28;
          return (
            <g key={i}>
              <rect x={x} y={260 - h} width="10" height={h} rx="5" fill="#2E8B57" />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={x - 1} y={260 - h + k * 34} width="12" height="3" fill="#1E6B5E" />
              ))}
            </g>
          );
        })}
        <g fill="#6b6b6b">
          <ellipse cx="900" cy="256" rx="44" ry="12" />
          <ellipse cx="900" cy="238" rx="32" ry="10" fill="#7d7d7d" />
          <ellipse cx="900" cy="224" rx="20" ry="8" fill="#8f8f8f" />
        </g>
        <g fill="#FFC2D1">
          <ellipse cx="700" cy="244" rx="26" ry="8" />
          <ellipse cx="760" cy="248" rx="22" ry="7" />
        </g>
      </>
    );
  } else {
    // neutro (nuvens e avião branco alinhados à V2)
    sky = (
      <>
        <Cloud x={180} y={80} s={1.6} delay={-1} />
        <Cloud x={640} y={50} s={1.2} delay={-4} />
        <Cloud x={980} y={110} s={1.5} delay={-8} />
        <g transform="translate(815 44) scale(2.1)" fill="#fff" opacity=".95">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
        </g>
      </>
    );
    ground = (
      <>
        <path d={waveD(200, 24, 400)} fill="#fff" opacity=".1" />
        <path d={waveD(235, 20, 320)} fill="#fff" opacity=".16" />
        <path d={waveD(265, 14, 260)} fill="#fff" opacity=".26" />
      </>
    );
  }

  return (
    <div className="scene" id={id} aria-hidden="true">
      <div className="sky">
        <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMin slice">
          {sky}
        </svg>
      </div>
      <div className="gnd">
        <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
          {ground}
        </svg>
      </div>
    </div>
  );
}
