// Run with node scripts/structures.mjs to regenerate the local traces.
// Source: wwPDB archive via RCSB. Coordinates in Å, author chain IDs.
import { readFile, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';

/** @typedef {{names: Record<string, string>, contacts: Record<string, string[]>}} Annotations */
/** @param {string} id @param {string} pdb @param {Annotations | null} annotations */
export function extract(id, pdb, annotations = null) {
  const atoms = pdb.split('ENDMDL')[0].split(/\r?\n/)
    .filter(l => l.startsWith('ATOM  ') && ' A'.includes(l[16]) && l.slice(76,78).trim() !== 'H')
    .map(l => ({
      residue: l.slice(17,20), name: l.slice(12,16).trim(), chain: l[21], number: Number(l.slice(22,26)),
      xyz: [30,38,46].map(i => parseFloat(l.slice(i,i+8))),
    }));
  if (!atoms.length || atoms.some(a => !a.xyz.every(Number.isFinite))) throw Error('Invalid PDB ' + id);
  const contacts = new Map();
  if (id === '3HHR' || id === '1A22') {
    const receptors = atoms.filter(a => a.chain !== 'A');
    for (const a of atoms.filter(a => a.chain === 'A')) {
      for (const b of receptors) {
        const dx = a.xyz[0] - b.xyz[0];
        if (Math.abs(dx) > 4.5) continue;
        if (dx*dx + (a.xyz[1]-b.xyz[1])**2 + (a.xyz[2]-b.xyz[2])**2 > 4.5**2) continue;
        for (const [atom, partner] of [[a,b],[b,a]]) {
          const key = atom.chain + atom.number;
          if (!contacts.has(key)) contacts.set(key, new Set());
          contacts.get(key).add(partner.chain);
          if (annotations) {
            const list = annotations.contacts[key] ??= [];
            const target = partner.chain + partner.number;
            if (!list.includes(target)) list.push(target);
          }
        }
      }
    }
  }
  if (annotations) {
    for (const a of atoms.filter(a => a.name === 'CA')) {
      annotations.names[a.chain + a.number] = a.residue;
    }
  }
  return atoms.filter(a => a.name === 'CA').map(a => [
    a.chain, a.number, ...a.xyz, [...(contacts.get(a.chain + a.number) ?? [])].sort().join('')
  ]);
}

/** @param {string} id @param {Annotations | null} annotations */
export async function download(id, annotations = null) {
  const response = await fetch('https://files.rcsb.org/download/' + id + '.pdb', { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error(id + ' HTTP ' + response.status);
  return extract(id, await response.text(), annotations);
}

// --check compares the actual coordinates and annotations without updating the files.
export async function refreshStructures(checkOnly) {
  const rows = {};
  const records = {};
  for (const id of ['3HHR','1GZR','1IGL','1HGU','1A22','2GF1']) {
    records[id] = { names: {}, contacts: {} };
    rows[id] = await download(id, records[id]);
  }
  if (checkOnly) {
    const read = async name => JSON.parse(await readFile('src/lib/' + name + '.json', 'utf8'));
    const localRows = await read('traces');
    const localRecords = await read('residueRecords');
    const changed = [];
    for (const id of Object.keys(rows)) {
      const samePoints = isDeepStrictEqual(rows[id], localRows[id]);
      const sameNames = isDeepStrictEqual(records[id].names, localRecords[id].names);
      const sameContacts = isDeepStrictEqual(records[id].contacts, localRecords[id].contacts);
      console.log(id, rows[id].length, { samePoints, sameNames, sameContacts });
      if (!samePoints || !sameNames || !sameContacts) changed.push(id);
    }
    if (changed.length) throw Error('Review PDB differences for ' + changed.join(', '));
    return;
  }
  await writeFile('src/lib/residueRecords.json', JSON.stringify(records) + '\n');
  await writeFile('src/lib/traces.json', JSON.stringify(rows) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && args[0] !== '--check')) throw Error('Expected --check or no arguments');
  await refreshStructures(args[0] === '--check');
}
