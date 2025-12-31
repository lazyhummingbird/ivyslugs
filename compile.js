#!/usr/bin/env node
/**
 * Compile word lists into slugmaker.js and slugmaker.min.js
 * Usage: node compile.js
 */

const fs = require('fs');
const path = require('path');

const DIR = __dirname;

// Read word lists
function readWords(filename) {
    const filepath = path.join(DIR, filename);
    return fs.readFileSync(filepath, 'utf-8')
        .split('\n')
        .map(w => w.trim().toLowerCase())
        .filter(w => w.length > 0);
}

console.log('Reading word lists...');
const verbs = readWords('filtered_verbs.txt');
const adjectives = readWords('filtered_adjectives.txt');
const nouns = readWords('filtered_nouns.txt');

console.log(`  Verbs: ${verbs.length}`);
console.log(`  Adjectives: ${adjectives.length}`);
console.log(`  Nouns: ${nouns.length}`);
console.log(`  Total combinations: ${(verbs.length * adjectives.length * nouns.length).toLocaleString()}`);

// Shared code (the algorithm)
const sharedCode = `
// Seeded RNG (mulberry32)
function createRNG(seed) {
    if (typeof seed === 'string') {
        let h = 0;
        for (let i = 0; i < seed.length; i++) {
            h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
        }
        seed = h >>> 0;
    }
    seed = seed >>> 0 || Date.now();
    return function() {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

let rng = createRNG(Date.now());

function seedRNG(seed) {
    rng = createRNG(seed);
}

const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

function toBase32(num) {
    if (num === 0) return '000';
    let r = '';
    while (num > 0) {
        r = BASE32[num % 32] + r;
        num = Math.floor(num / 32);
    }
    return r.padStart(3, '0');
}

function fromBase32(str) {
    let r = 0;
    for (const c of str) r = r * 32 + BASE32.indexOf(c);
    return r;
}

function generateSlug() {
    const vi = Math.floor(rng() * verbs.length);
    const ai = Math.floor(rng() * adjectives.length);
    const ni = Math.floor(rng() * nouns.length);
    return {
        slug: verbs[vi] + '-' + adjectives[ai] + '-' + nouns[ni],
        id: toBase32(vi) + toBase32(ai) + toBase32(ni),
        indices: { verb: vi, adjective: ai, noun: ni }
    };
}

function fromId(id) {
    const vi = fromBase32(id.slice(0, 3));
    const ai = fromBase32(id.slice(3, 6));
    const ni = fromBase32(id.slice(6, 9));
    return verbs[vi] + '-' + adjectives[ai] + '-' + nouns[ni];
}

function fromSlug(slug) {
    const parts = slug.split('-');
    if (parts.length !== 3) return null;
    const [verb, adjective, noun] = parts;
    const vi = verbs.indexOf(verb);
    const ai = adjectives.indexOf(adjective);
    const ni = nouns.indexOf(noun);
    if (vi === -1 || ai === -1 || ni === -1) return null;
    return toBase32(vi) + toBase32(ai) + toBase32(ni);
}
`;

// === Generate slugmaker.js (readable, with CLI) ===
const fullVersion = `// Slugmaker - Seeded slug generator
// Generated: ${new Date().toISOString()}
// Words: ${verbs.length} verbs, ${adjectives.length} adjectives, ${nouns.length} nouns

const verbs = ${JSON.stringify(verbs)};

const adjectives = ${JSON.stringify(adjectives)};

const nouns = ${JSON.stringify(nouns)};
${sharedCode}
// CLI
if (require.main === module) {
    const seed = process.argv[2] || Date.now().toString();
    seedRNG(seed);

    console.log(\`Seed: \${seed}\`);
    console.log(\`Words: \${verbs.length} verbs, \${adjectives.length} adjectives, \${nouns.length} nouns\`);
    console.log(\`Combinations: \${(verbs.length * adjectives.length * nouns.length).toLocaleString()}\`);
    console.log('');
    console.log('Generated:');
    for (let i = 0; i < 10; i++) {
        const s = generateSlug();
        console.log(\`  \${s.slug}  [\${s.id}]\`);
    }
}

module.exports = { generateSlug, fromId, fromSlug, seedRNG, verbs, adjectives, nouns };
`;

// === Generate slugmaker.min.js (compact library) ===
const vArr = JSON.stringify(verbs);
const aArr = JSON.stringify(adjectives);
const nArr = JSON.stringify(nouns);

const minVersion = `const V=${vArr},A=${aArr},N=${nArr},B="0123456789ABCDEFGHJKMNPQRSTVWXYZ";function R(s){if(typeof s==="string"){let h=0;for(let i=0;i<s.length;i++)h=Math.imul(31,h)+s.charCodeAt(i)|0;s=h>>>0}s=s>>>0||Date.now();return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}function T(n){if(n===0)return"000";let r="";while(n>0){r=B[n%32]+r;n=Math.floor(n/32)}return r.padStart(3,"0")}function F(s){let r=0;for(const c of s)r=r*32+B.indexOf(c);return r}function G(seed){const r=R(seed),vi=Math.floor(r()*V.length),ai=Math.floor(r()*A.length),ni=Math.floor(r()*N.length);return{slug:V[vi]+"-"+A[ai]+"-"+N[ni],id:T(vi)+T(ai)+T(ni)}}function I(id){const vi=F(id.slice(0,3)),ai=F(id.slice(3,6)),ni=F(id.slice(6,9));return V[vi]+"-"+A[ai]+"-"+N[ni]}function S(slug){const p=slug.split("-");if(p.length!==3)return null;const vi=V.indexOf(p[0]),ai=A.indexOf(p[1]),ni=N.indexOf(p[2]);if(vi===-1||ai===-1||ni===-1)return null;return T(vi)+T(ai)+T(ni)}const E={generateSlug:G,fromId:I,fromSlug:S};if(typeof module!=="undefined")module.exports=E;if(typeof window!=="undefined")window.slugmaker=E;`;

// Write files
console.log('\nWriting output files...');

fs.writeFileSync(path.join(DIR, 'slugmaker.js'), fullVersion);
console.log(`  slugmaker.js (${(fullVersion.length / 1024).toFixed(1)} KB)`);

fs.writeFileSync(path.join(DIR, 'slugmaker.min.js'), minVersion);
console.log(`  slugmaker.min.js (${(minVersion.length / 1024).toFixed(1)} KB)`);

console.log('\nDone!');
