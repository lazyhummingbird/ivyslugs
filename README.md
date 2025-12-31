# ivyslugs

A minimal, zero-dependency seeded slug generator for JavaScript. Generates memorable, unique slugs in the format `verb-adjective-noun`.

## Features

- **119+ billion unique combinations** (4,768 verbs × 5,000 adjectives × 5,000 nouns)
- **Seeded RNG** - same seed always produces the same slug
- **Zero dependencies** - single file, works in Node.js and browsers
- **Compact IDs** - each slug has a 9-character base32 ID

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

### CDN (coming soon)

```html
<script src="https://unpkg.com/ivyslugs/slugmaker.min.js"></script>
```

## Usage

```javascript
const slugmaker = require('./slugmaker.min.js');

// Generate a slug with any seed (string or number)
const result = slugmaker('my-seed-123');

console.log(result.slug);  // "mowing-difficult-ottawa"
console.log(result.id);    // "18302D31V"

// Same seed = same result (deterministic)
slugmaker('hello').slug    // Always "mowing-difficult-ottawa"
slugmaker('hello').slug    // Always "mowing-difficult-ottawa"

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

## Word Lists

Word lists are derived from [david47k/top-english-wordlists](https://github.com/david47k/top-english-wordlists), which is released under the **Unlicense** (public domain).

The lists have been filtered and curated:
- **Verbs**: 4,768 words (5-8 letters, `-ing` form)
- **Adjectives**: 5,000 words (3-10 letters)
- **Nouns**: 5,000 words (4-7 letters)

## License

MIT
