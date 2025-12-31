#!/usr/bin/env python3
"""
Filter wordlists by part of speech and length criteria.
Merges with existing filtered lists, removes duplicates, and tracks new words.

Criteria:
- Nouns: 4-7 letters, max 5000 words
- Adjectives: 3-10 letters, max 5000 words
- Verbs: 5-8 letters, ending in 'ing', max 5000 words
"""

# Words to exclude (inappropriate content)
INAPPROPRIATE_WORDS = {
    'negro', 'negroes', 'erotic', 'anal', 'vaginal', 'genital', 'retarded',
    'sensual', 'nude', 'fucking', 'sensuous', 'sexy', 'dick', 'rape', 'sperm',
    'raping', 'lynching', 'pissing', 'shitting', 'whoring', 'pimping',
    'peeing', 'bitching', 'farting', 'penis', 'vagina', 'orgasm', 'orgy',
    'slut', 'whore', 'bitch', 'cunt', 'cock', 'pussy', 'porn', 'porno',
    'nigger', 'nigga', 'faggot', 'fag', 'retard', 'crap', 'shit', 'fuck',
    'ass', 'asses', 'asshole', 'bastard', 'damn', 'piss', 'tits', 'titty',
    'boob', 'boobs', 'dildo', 'masturbate', 'masturbating', 'ejaculate',
    'ejaculating', 'semen', 'testicle', 'scrotum', 'anus', 'rectal',
    'clitoris', 'labia', 'vulva', 'erection', 'horny', 'slutty', 'wanking',
    'jizz', 'cum', 'cumming', 'blowjob', 'handjob', 'rimming', 'fetish'
}

def load_words(filepath):
    """Load words from a file, one per line."""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return [line.strip().lower() for line in f if line.strip()]
    except FileNotFoundError:
        return []

def is_appropriate(word):
    """Check if word is appropriate (not in blocklist)."""
    return word.lower() not in INAPPROPRIATE_WORDS

def filter_nouns(words, min_len=4, max_len=7, limit=5000):
    """Filter nouns by length (4-7 letters)."""
    filtered = [w for w in words if min_len <= len(w) <= max_len and w.isalpha() and is_appropriate(w)]
    return filtered[:limit]

def filter_adjectives(words, min_len=3, max_len=10, limit=5000):
    """Filter adjectives: 3-10 letters."""
    filtered = [w for w in words if min_len <= len(w) <= max_len and w.isalpha() and is_appropriate(w)]
    return filtered[:limit]

def filter_verbs(words, min_len=5, max_len=8, limit=5000):
    """Filter verbs: 5-8 letters, ending in 'ing'."""
    filtered = [w for w in words if min_len <= len(w) <= max_len and w.endswith('ing') and w.isalpha() and is_appropriate(w)]
    return filtered[:limit]

def merge_and_dedupe(existing, new_words, limit=5000):
    """Merge existing words with new ones, remove duplicates, return (merged, new_only)."""
    existing_set = set(existing)
    new_only = [w for w in new_words if w not in existing_set and is_appropriate(w)]
    merged = list(existing) + new_only
    # Remove any duplicates while preserving order
    seen = set()
    unique = []
    for w in merged:
        if w not in seen:
            seen.add(w)
            unique.append(w)
    return unique[:limit], new_only

def save_words(words, filepath):
    """Save words to a file, one per line."""
    with open(filepath, 'w', encoding='utf-8') as f:
        for word in words:
            f.write(word + '\n')
    print(f"Saved {len(words)} words to {filepath}")

def main():
    # Load source wordlists
    print("Loading source wordlists...")
    nouns_raw = load_words('top_english_nouns_lower_50000.txt')
    adjs_raw = load_words('top_english_adjs_lower_50000.txt')
    verbs_raw = load_words('top_english_verbs_lower_50000.txt')

    print(f"  Loaded {len(nouns_raw)} nouns")
    print(f"  Loaded {len(adjs_raw)} adjectives")
    print(f"  Loaded {len(verbs_raw)} verbs")

    # Load existing filtered lists
    print("\nLoading existing filtered lists...")
    existing_nouns = load_words('filtered_nouns.txt')
    existing_adjs = load_words('filtered_adjectives.txt')
    existing_verbs = load_words('filtered_verbs.txt')

    print(f"  Existing nouns: {len(existing_nouns)}")
    print(f"  Existing adjectives: {len(existing_adjs)}")
    print(f"  Existing verbs: {len(existing_verbs)}")

    # Apply filters to new words
    print("\nFiltering new words...")
    nouns_filtered = filter_nouns(nouns_raw)
    adjectives_filtered = filter_adjectives(adjs_raw)
    verbs_filtered = filter_verbs(verbs_raw)

    print(f"  Nouns (4-7 letters): {len(nouns_filtered)}")
    print(f"  Adjectives (3-10 letters): {len(adjectives_filtered)}")
    print(f"  Verbs (5-8 letters, -ing): {len(verbs_filtered)}")

    # Merge with existing, track new words
    print("\nMerging with existing lists...")
    final_nouns, new_nouns = merge_and_dedupe(existing_nouns, nouns_filtered)
    final_adjs, new_adjs = merge_and_dedupe(existing_adjs, adjectives_filtered)
    final_verbs, new_verbs = merge_and_dedupe(existing_verbs, verbs_filtered)

    print(f"  Final nouns: {len(final_nouns)} ({len(new_nouns)} new)")
    print(f"  Final adjectives: {len(final_adjs)} ({len(new_adjs)} new)")
    print(f"  Final verbs: {len(final_verbs)} ({len(new_verbs)} new)")

    # Save filtered lists
    print("\nSaving filtered wordlists...")
    save_words(final_nouns, 'filtered_nouns.txt')
    save_words(final_adjs, 'filtered_adjectives.txt')
    save_words(final_verbs, 'filtered_verbs.txt')

    # Save new words for review
    print("\nSaving NEW words for censoring review...")
    save_words(new_nouns, 'new_nouns_to_review.txt')
    save_words(new_adjs, 'new_adjectives_to_review.txt')
    save_words(new_verbs, 'new_verbs_to_review.txt')

    total = len(final_nouns) + len(final_adjs) + len(final_verbs)
    total_new = len(new_nouns) + len(new_adjs) + len(new_verbs)
    print(f"\nTotal words across all lists: {total}")
    print(f"Total NEW words to review: {total_new}")

if __name__ == '__main__':
    main()
