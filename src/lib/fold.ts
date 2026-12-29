// UniProt P01241, sequence version 2, precursor residues 27–217.
const mature = 'FPTIPLSRLFDNAMLRAHRLHQLAFDTYQEFEEA' +
  'YIPKEQKYSFLQNPQTSLCFSESIPTPSNREETQQKSNLELLRISLLLIQSWLEPVQFLR' +
  'SVFANSLVYGASDSNVYDLLKDLEEGIQTLMGRLEDGSPRTGQIFKQTYSKFDTNSHNDD' +
  'ALLKNYGLLYCFRKDMDKVETFLRIVQCRSVEGSCGF';

// 3HHR, chain A: H1–H4, excluding short helices HA–HC.
export const helices = [[9, 34], [72, 92], [106, 128], [155, 184]];

export function residueLocation(position: number) {
  const index = helices.findIndex(([a, b]) => position >= a && position <= b);
  const bounds = helices[index];
  return {
    precursor: position + 26,
    helix: index + 1,
    annotation: bounds
      ? `Helix ${index + 1} · mature ${bounds[0]}–${bounds[1]}`
      : 'Outside the four main helices',
  };
}

export function foldResidues(svg: string) {
  // The artwork paints in depth order. Follow its directed connectors instead.
  const next = new Map<string, string>();
  for (const [, from, to] of svg.matchAll(/<path d="M([\d. ]+)L([\d. ]+)"/g)) next.set(from, to);
  const ends = new Set(next.values());
  let point = [...next.keys()].find(key => !ends.has(key));
  return [...mature].map((code, i) => {
    if (!point || next.size !== mature.length - 1) throw new Error('Unexpected fold artwork');
    const [x, y] = point.split(' ').map(Number);
    point = next.get(point);
    const position = i + 1;
    const { helix } = residueLocation(position);
    const estimated = (position >= 148 && position <= 153) || position === 191;
    return { code, position, x, y, helix, estimated };
  });
}
