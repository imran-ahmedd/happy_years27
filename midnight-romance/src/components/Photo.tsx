const fallback = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 5"><rect width="4" height="5" fill="#262033"/><text x="2" y="2.9" font-size="1.2" text-anchor="middle" fill="#D6B779">♥</text></svg>');
export default function Photo({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} loading="lazy" onError={(e) => { if (!e.currentTarget.src.startsWith('data:')) e.currentTarget.src = fallback; }} />;
}
