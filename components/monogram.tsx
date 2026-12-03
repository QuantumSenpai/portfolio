const silhouette="M12 51 47 9 56 5 54 15 21 57 12 59zM9 40l9-11 9 7-7 9zM31 44l8-10 12 17-10 4z";

export function Monogram(){
  return <svg className="monogram" viewBox="0 0 64 64" width="34" height="34" fill="currentColor" aria-hidden="true"><path d={silhouette}/></svg>;
}

export function Signature(){
  return <svg className="personal-signature" viewBox="0 0 206 66" width="155" height="50" aria-label="Kyzenn signature" role="img">
    <path pathLength="100" d="M8 45c13-9 28-24 37-38-4 17-12 30-21 45M32 34c12-6 27-14 35-24-8 6-13 10-20 17-5 7-4 13 0 16 8 4 18-6 25-13 0 5-2 8-4 13s6 1 16-10c-5 14-14 24-24 26-6 1-3-6 7-11l23-11m-1-3 11-3-13 13c10-5 14-6 19-8m1 2c9 0 16-5 12-8-4-4-15 7-13 12 3 5 16-5 22-12l-4 12c8-7 12-13 16-11 3 2-6 12-1 12 4 0 13-10 17-12l-3 10c4-1 12-10 16-9 6 1-6 13 7 10 7-1 15-4 20-7M105 52c28 3 55 2 88-4" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
