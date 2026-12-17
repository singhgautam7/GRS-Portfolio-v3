/** A nav href is active on its own page and anything beneath it (/projects/x is still Work). */
export const isActive = (pathname: string, href: string) => {
  const base = href.replace(/\/+$/, '');
  const p = pathname.replace(/\/+$/, '');
  return p === base || p.startsWith(`${base}/`);
};
