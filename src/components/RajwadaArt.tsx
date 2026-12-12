// Real photographs (free Unsplash License) with an original gateway frame drawn over them.
const unsplash = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
export const rajwadaPhotos = {
  palace: unsplash('photo-1649878920043-785e8410536d'), // Moosi Maharani ki Chhatri, Alwar
  arches: unsplash('photo-1641803186614-efcc47de44d6'), // Raja Mahal, Orchha
  lotus: unsplash('photo-1509083394665-cabe67e50874'),
};

const Flower = ({ x, y, r, fill, core = '#f6d67a' }: { x: number; y: number; r: number; fill: string; core?: string }) =>
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cy={-r * 0.62} rx={r * 0.48} ry={r * 0.68} fill={fill} transform={`rotate(${a})`}/>)}
    <circle r={r * 0.3} fill={core}/>
  </g>;

// A hanging garland of marigold heads between two points.
const Toran = ({ y }: { y: number }) =>
  <g>{Array.from({ length: 49 }, (_, n) => {
    const x = n * 12.5, sag = Math.abs(Math.sin(n / 12 * Math.PI)) * 34;
    return <g key={n}><circle cx={x} cy={y + sag} r="9" fill={n % 2 ? '#e8861c' : '#f4ad24'}/><circle cx={x} cy={y + sag} r="4" fill="#c96a12"/>
      {n % 12 === 0 && [1, 2, 3, 4].map(k => <circle key={k} cx={x} cy={y + sag + k * 17} r={8 - k} fill={k % 2 ? '#f4ad24' : '#b8324a'}/>)}</g>;
  })}</g>;

export function GatewayFrame() {
  return <svg className="raj-frame" viewBox="0 0 600 780" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    {/* Carved gateway in the foreground */}
    <path fillRule="evenodd" d="M0 0H600V640H540V300C540 250 500 240 492 205C452 205 446 165 420 150C380 150 352 120 300 84C248 120 220 150 180 150C154 165 148 205 108 205C100 240 60 250 60 300V640H0Z" fill="#8e2f43"/>
    <path d="M60 640V300C60 250 100 240 108 205C148 205 154 165 180 150C220 150 248 120 300 84C352 120 380 150 420 150C446 165 452 205 492 205C500 240 540 250 540 300V640" fill="none" stroke="#e8bd6a" strokeWidth="7"/>
    <path d="M42 640V292C42 240 82 226 92 188C134 188 142 146 170 132C214 132 244 100 300 62C356 100 386 132 430 132C458 146 466 188 508 188C518 226 558 240 558 292V640" fill="none" stroke="#e8bd6a" strokeWidth="2" opacity=".8"/>
    {[30, 570].map(x => <g key={x}>{Array.from({ length: 6 }, (_, n) => <Flower key={n} x={x} y={330 + n * 52} r={13} fill="#e8bd6a" core="#8e2f43"/>)}</g>)}
    <Flower x={300} y={40} r={22} fill="#e8bd6a" core="#8e2f43"/>
    <g className="raj-toran"><Toran y={-4}/></g>
  </svg>;
}

export function PhotoBand({ src, arch = false }: { src: string; arch?: boolean }) {
  return <figure className={`raj-band ${arch ? 'raj-band-arch' : ''}`} aria-hidden="true"><img loading="lazy" decoding="async" src={src} alt=""/></figure>;
}
