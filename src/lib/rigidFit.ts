export type Vec = [number, number, number];
export const subtract = (a: Vec, b: Vec): Vec => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
export const mean = (points: Vec[]) => [0,1,2].map(i =>
  points.reduce((sum, p) => sum+p[i], 0)/points.length) as Vec;

// Horn's unit quaternion fit. A positive shift makes power iteration select
// the largest algebraic eigenvalue. Rotation and translation only.
export function fit(moving: Vec[], fixed: Vec[]) {
  const from = mean(moving), to = mean(fixed);
  const a = moving.map(p => subtract(p,from)), b = fixed.map(p => subtract(p,to));
  const [[xx,xy,xz],[yx,yy,yz],[zx,zy,zz]] = [0,1,2].map(i =>
    [0,1,2].map(j => a.reduce((s,p,k) => s+p[i]*b[k][j],0)));
  const matrix = [
    [xx+yy+zz, yz-zy, zx-xz, xy-yx],
    [yz-zy, xx-yy-zz, xy+yx, zx+xz],
    [zx-xz, xy+yx, yy-xx-zz, yz+zy],
    [xy-yx, zx+xz, yz+zy, zz-xx-yy],
  ];
  const shift = Math.hypot(...matrix.flat());
  let q = [1,0,0,0];
  for (let i=0; i<256; i++) {
    const next = matrix.map((row,k) => row.reduce((s,v,j) => s+v*q[j],shift*q[k]));
    const norm = Math.hypot(...next);
    q = next.map(v => v/norm);
  }
  const [w,x,y,z] = q;
  return (p: Vec): Vec => {
    const [u,v,t] = subtract(p,from);
    return [
      to[0]+(1-2*(y*y+z*z))*u+2*(x*y-z*w)*v+2*(x*z+y*w)*t,
      to[1]+2*(x*y+z*w)*u+(1-2*(x*x+z*z))*v+2*(y*z-x*w)*t,
      to[2]+2*(x*z-y*w)*u+2*(y*z+x*w)*v+(1-2*(x*x+y*y))*t,
    ];
  };
}

