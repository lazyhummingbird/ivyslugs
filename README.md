# ivyslugs

A minimal, zero-dependency seeded slug generator for JavaScript. Generates memorable, unique slugs in the format `verb-adjective-noun`.

## Why ivyslugs?

This library was created for **[Home Archive](https://homearchive.app)**, an [Ivy Labs](https://ivylabs.co) project that helps you manage home storage and personal archives via AI-tagged photos and simple organization.

We needed identifiers that are:
- **Short enough for printed labels and QR codes**
- **Memorable and human-friendly** - easier to communicate verbally than random strings
- **Typable** - while not all words are simple, they're real English words that can be spelled out, unlike `x7Kp2mQ9`

## Features

- **119+ billion unique combinations** (4,768 verbs × 5,000 adjectives × 5,000 nouns)
- **Seeded RNG** - same seed always produces the same slug
- **Zero dependencies** - single file, works in Node.js and browsers
- **Compact IDs** - each slug has a 9-character base32 ID
- **Bidirectional lookup** - convert between slugs and IDs in either direction

## Installation

### Node.js

Copy `slugmaker.min.js` to your project:

```javascript
const slugmaker = require('./slugmaker.min.js');
```

### Browser

```html
<script src="slugmaker.min.js"></script>
<script>
  const result = slugmaker('my-seed');
</script>
```

## Usage

```javascript
const slugmaker = require('./slugmaker.min.js');

// Generate a slug with any seed (string or number)
const result = slugmaker('my-seed-123');

console.log(result.slug);  // "mowing-difficult-ottawa"
console.log(result.id);    // "18302D31V"

// Same seed = same result (deterministic)
slugmaker('hello').slug    // Always "collating-difficult-ottawa"
slugmaker('hello').slug    // Always "collating-difficult-ottawa"

// Different seeds = different results
slugmaker('world').slug    // "curdling-tabular-peoples"
slugmaker(Date.now()).slug // Random based on timestamp
```

## API

### `slugmaker(seed)`

| Parameter | Type | Description |
|-----------|------|-------------|
| `seed` | `string` or `number` | Seed for the RNG. Same seed = same output. |

**Returns:** `{ slug: string, id: string }`

| Property | Example | Description |
|----------|---------|-------------|
| `slug` | `"mowing-difficult-ottawa"` | Human-readable slug |
| `id` | `"18302D31V"` | 9-char base32 identifier |

### `fromId(id)`

Converts a 9-character base32 ID back to its slug.

```javascript
const { fromId } = require('./slugmaker.min.js');
fromId('18302D31V');  // "mowing-difficult-ottawa"
```

### `fromSlug(slug)`

Converts a slug back to its 9-character base32 ID. Returns `null` if the slug is invalid or contains unknown words.

```javascript
const { fromSlug } = require('./slugmaker.min.js');
fromSlug('mowing-difficult-ottawa');  // "18302D31V"
fromSlug('invalid-slug');             // null
```

## Collision Probability

With 119.2 billion combinations, collisions follow the [birthday paradox](https://tomarcher.io/posts/birthday-paradox/). Thanks to **Tom Archer** for his excellent treatise on this topic which informed this exercise.

| Items in DB | Cumulative Collision Chance | Per-Insert Collision Rate |
|-------------|----------------------------|---------------------------|
| 50,000 | ~1% | 0.00004% |
| 100,000 | ~4% | 0.00008% |
| 400,000 | ~50% | 0.0003% |
| 1,000,000 | ~99% | 0.0008% |
| 100,000,000 | ~100% | 0.08% |
| 1,000,000,000 | ~100% | 0.8% |

**Retry milestones (per-insert):**
- **~60 billion items**: 50% of inserts need 1 retry
- **~84 billion items**: 50% of inserts need 2 retries
- **~118 billion items**: Nearly all inserts need 1 retry

The cumulative column shows birthday paradox probability (chance you've ever had a collision). The per-insert rate shows how often any single insert will collide. Because the address space is so large (119B), per-insert collisions remain rare even at scale.

**Recommendation:** For practical purposes, collisions are negligible. Even at 1 billion items, only 0.8% of inserts need a retry. This is ideal for any realistic database size.

## Files

| File | Size | Description |
|------|------|-------------|
| `slugmaker.min.js` | ~142 KB | Production library (use this) |
| `slugmaker.js` | ~147 KB | Readable version with CLI |
| `compile.js` | ~5 KB | Rebuilds JS from word lists |
| `filter_words.py` | ~6 KB | Utility for preparing word lists |
| `filtered_*.txt` | - | Source word lists |

## CLI

The full version (`slugmaker.js`) includes a CLI for testing:

```bash
# Random slugs (timestamp seed)
node slugmaker.js

# With custom seed
node slugmaker.js myseed123
```

## Rebuilding

To rebuild after editing word lists:

```bash
node compile.js
```

## Credits & Acknowledgments

- **Word lists** derived from [david47k/top-english-wordlists](https://github.com/david47k/top-english-wordlists) (Unlicense/public domain)
- **Parts of speech processing** assisted by [compromise](https://github.com/spencermountain/compromise) by Spencer Mountain - a fantastic modest natural-language processing library
- **Collision math** informed by [Tom Archer's Birthday Paradox treatise](https://tomarcher.io/posts/birthday-paradox/)

## License

MIT
