// Original vector illustrations for the Rajwada template. Positions come from a
// fixed seed so every render (editor and guest page) draws the same picture.
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const Flower = ({ x, y, r, fill, core = '#f6d67a' }: { x: number; y: number; r: number; fill: string; core?: string }) =>
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cy={-r * 0.62} rx={r * 0.48} ry={r * 0.68} fill={fill} transform={`rotate(${a})`}/>)}
    <circle r={r * 0.3} fill={core}/>
  </g>;

function Bush({ cx, cy, w, h, seed, blooms }: { cx: number; cy: number; w: number; h: number; seed: number; blooms: string[] }) {
  const rnd = seeded(seed);
  const spot = () => { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()); return [cx + Math.cos(a) * d * w, cy + Math.sin(a) * d * h]; };
  return <g>
    {Array.from({ length: 90 }, (_, n) => { const [x, y] = spot(); return <path key={n} d="M0 0C9-12 24-12 33 0C24 12 9 12 0 0Z" fill={['#2f5d45', '#40744f', '#5b8a58', '#27503d'][n % 4]} transform={`translate(${x - 16} ${y}) rotate(${rnd() * 360} 16 0)`}/>; })}
    {Array.from({ length: 22 }, (_, n) => { const [x, y] = spot(); return <Flower key={n} x={x} y={y} r={8 + rnd() * 9} fill={blooms[n % blooms.length]}/>; })}
  </g>;
}

const Lotus = ({ x, y, s }: { x: number; y: number; s: number }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy="12" rx="52" ry="12" fill="#4f7f63"/>
    {[-70, 70, -44, 44, -20, 20, 0].map((a, n) => <path key={a} d="M0 8C-17-8-12-34 0-48C12-34 17-8 0 8Z" fill={n < 2 ? '#d9688a' : n < 4 ? '#ea8fa8' : '#f7bccb'} transform={`rotate(${a} 0 8)`}/>)}
  </g>;

const Dome = ({ x, y, s }: { x: number; y: number; s: number }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-42" y="0" width="84" height="120" fill="#e7b98c"/>
    <path d="M-24 110V58Q-24 36 0 24Q24 36 24 58V110Z" fill="#a9604c"/>
    <rect x="-52" y="-10" width="104" height="14" rx="3" fill="#c98f66"/>
    <path d="M-40-10C-56-56-18-66 0-92C18-66 56-56 40-10Z" fill="#c4705a"/>
    <path d="M-22-14C-30-46-10-62 0-86C10-62 30-46 22-14" fill="none" stroke="#f0c98f" strokeWidth="3"/>
    <path d="M0-92V-116" stroke="#b8892f" strokeWidth="4"/><circle cy="-119" r="6" fill="#d9ad4c"/>
  </g>;

const Diya = ({ x, y }: { x: number; y: number }) =>
  <g transform={`translate(${x} ${y})`}>
    <circle cy="-10" r="17" fill="#ffd98a" opacity=".35"/>
    <path className="raj-flame" d="M0-22C8-12 6-3 0-3C-6-3-8-12 0-22Z" fill="#ffb12e"/>
    <path d="M-16 0Q0 16 16 0Z" fill="#8d4a2f"/>
  </g>;

// A hanging garland of marigold heads between two points.
const Toran = ({ y }: { y: number }) =>
  <g>{Array.from({ length: 49 }, (_, n) => {
    const x = n * 12.5, sag = Math.abs(Math.sin(n / 12 * Math.PI)) * 34;
    return <g key={n}><circle cx={x} cy={y + sag} r="9" fill={n % 2 ? '#e8861c' : '#f4ad24'}/><circle cx={x} cy={y + sag} r="4" fill="#c96a12"/>
      {n % 12 === 0 && [1, 2, 3, 4].map(k => <circle key={k} cx={x} cy={y + sag + k * 17} r={8 - k} fill={k % 2 ? '#f4ad24' : '#b8324a'}/>)}</g>;
  })}</g>;

export function PalaceScene() {
  return <svg viewBox="0 0 600 780" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustrated palace gateway with flower gardens and a lotus pool">
    <defs>
      <linearGradient id="rajSky" x2="0" y2="1"><stop stopColor="#f3c3a0"/><stop offset=".55" stopColor="#fbe3c4"/><stop offset="1" stopColor="#fdf3e4"/></linearGradient>
      <linearGradient id="rajWater" x2="0" y2="1"><stop stopColor="#cfe0d2"/><stop offset="1" stopColor="#7fa893"/></linearGradient>
    </defs>
    <rect width="600" height="780" fill="url(#rajSky)"/>
    <g className="raj-layer" data-depth="6"><circle cx="300" cy="300" r="150" fill="#fff1cf" opacity=".75"/></g>
    <g className="raj-layer" data-depth="12">
      <Dome x={150} y={380} s={0.95}/><Dome x={450} y={380} s={0.95}/><Dome x={300} y={330} s={1.35}/>
      <rect x="100" y="460" width="400" height="90" fill="#dca87e"/>
      {Array.from({ length: 9 }, (_, n) => <path key={n} d={`M${118 + n * 43} 540V500Q${118 + n * 43} 486 ${130 + n * 43} 478Q${142 + n * 43} 486 ${142 + n * 43} 500V540Z`} fill="#a9604c"/>)}
    </g>
    <g className="raj-layer" data-depth="20">
      <rect y="545" width="600" height="235" fill="url(#rajWater)"/>
      <path d="M250 545H350L440 780H160Z" fill="#f6e3c8"/><path d="M268 545H332L372 780H228Z" fill="#b3384f"/>
      <Diya x={226} y={600}/><Diya x={374} y={600}/><Diya x={196} y={672}/><Diya x={404} y={672}/>
    </g>
    <g className="raj-layer" data-depth="30">
      <Bush cx={70} cy={560} w={120} h={90} seed={11} blooms={['#e4607c', '#f6a5b4', '#fff3e6']}/>
      <Bush cx={530} cy={560} w={120} h={90} seed={23} blooms={['#e4607c', '#f6a5b4', '#fff3e6']}/>
      <Lotus x={80} y={720} s={1.15}/><Lotus x={170} y={755} s={0.8}/><Lotus x={522} y={722} s={1.15}/><Lotus x={430} y={757} s={0.8}/>
    </g>
    {/* Carved gateway in the foreground */}
    <path fillRule="evenodd" d="M0 0H600V640H540V300C540 250 500 240 492 205C452 205 446 165 420 150C380 150 352 120 300 84C248 120 220 150 180 150C154 165 148 205 108 205C100 240 60 250 60 300V640H0Z" fill="#8e2f43"/>
    <path d="M60 640V300C60 250 100 240 108 205C148 205 154 165 180 150C220 150 248 120 300 84C352 120 380 150 420 150C446 165 452 205 492 205C500 240 540 250 540 300V640" fill="none" stroke="#e8bd6a" strokeWidth="7"/>
    <path d="M42 640V292C42 240 82 226 92 188C134 188 142 146 170 132C214 132 244 100 300 62C356 100 386 132 430 132C458 146 466 188 508 188C518 226 558 240 558 292V640" fill="none" stroke="#e8bd6a" strokeWidth="2" opacity=".8"/>
    {[30, 570].map(x => <g key={x}>{Array.from({ length: 6 }, (_, n) => <Flower key={n} x={x} y={330 + n * 52} r={13} fill="#e8bd6a" core="#8e2f43"/>)}</g>)}
    <Flower x={300} y={40} r={22} fill="#e8bd6a" core="#8e2f43"/>
    <g className="raj-toran"><Toran y={-4}/></g>
  </svg>;
}

export function GardenDivider() {
  return <svg className="raj-divider" viewBox="0 0 600 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M110 230V120Q300-40 490 120V230" fill="none" stroke="#c99a52" strokeWidth="6"/>
    <path d="M132 230V130Q300-6 468 130V230" fill="none" stroke="#c99a52" strokeWidth="2"/>
    <Bush cx={95} cy={175} w={105} h={55} seed={5} blooms={['#c8364f', '#f08f9d', '#fff1df']}/>
    <Bush cx={505} cy={175} w={105} h={55} seed={17} blooms={['#c8364f', '#f08f9d', '#fff1df']}/>
    <Bush cx={300} cy={205} w={150} h={25} seed={29} blooms={['#f4ad24', '#fff1df']}/>
    <Flower x={300} y={42} r={17} fill="#c8364f"/>
  </svg>;
}

export function LotusPond() {
  return <svg className="raj-pond" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="rajPond" x2="0" y2="1"><stop stopColor="#fdf3e4" stopOpacity="0"/><stop offset=".3" stopColor="#bcd5c5"/><stop offset="1" stopColor="#6f9c87"/></linearGradient></defs>
    <rect width="600" height="260" fill="url(#rajPond)"/>
    {[95, 150, 205].map(y => <path key={y} d={`M40 ${y}q40-9 80 0t80 0M360 ${y + 14}q40-9 80 0t80 0`} fill="none" stroke="#fff6e6" strokeWidth="2" opacity=".7"/>)}
    <Diya x={240} y={140}/><Diya x={372} y={168}/><Diya x={170} y={212}/>
    <Lotus x={90} y={170} s={0.9}/><Lotus x={505} y={150} s={0.8}/><Lotus x={300} y={225} s={1.3}/><Lotus x={60} y={240} s={1.1}/><Lotus x={545} y={232} s={1.2}/>
  </svg>;
}
