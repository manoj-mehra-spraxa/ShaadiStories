// Photographs used by the Rajwada collage, plus the original marigold garland drawn over it.
const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const pexels = (id: string) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const rajwadaPhotos = {
  palace: unsplash('photo-1649878920043-785e8410536d'),
  arches: unsplash('photo-1641803186614-efcc47de44d6'),
  lotus: unsplash('photo-1509083394665-cabe67e50874'),
  couple: unsplash('photo-1537633552985-df8429e8048b'),
  flowers: unsplash('photo-1519741497674-611481863552'),
  rings: unsplash('photo-1606800052052-a08af7148866'),
  mehndi: pexels('29169309'),
  groom: pexels('8164351'),
};

export function Garland() {
  return <svg className="raj-garland" viewBox="0 0 600 110" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    {Array.from({ length: 49 }, (_, n) => {
      const x = n * 12.5, y = 2 + Math.abs(Math.sin(n / 12 * Math.PI)) * 34;
      return <g key={n}>
        <circle cx={x} cy={y} r="9" fill={n % 2 ? '#e8861c' : '#f4ad24'}/><circle cx={x} cy={y} r="4" fill="#c96a12"/>
        {n % 12 === 0 && [1, 2, 3, 4].map(k => <circle key={k} cx={x} cy={y + k * 17} r={8 - k} fill={k % 2 ? '#f4ad24' : '#b8324a'}/>)}
      </g>;
    })}
  </svg>;
}
