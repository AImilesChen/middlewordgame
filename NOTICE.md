# Third-Party Data Licenses & Attribution Notice

This project (`middlewordgame.win`) uses open-source word lists and filtering data at build time to generate its versioned game dictionary (`v1`). All sources below were verified for commercial use prior to publication.

## 1. SCOWL (Spell Checker Oriented Word Lists) via `wordlist-english`
- **Package**: `wordlist-english@1.2.1`
- **Upstream Source**: SCOWL (`http://wordlist.aspell.net/`, `https://github.com/en-wl/wordlist`)
- **Authors**: Kevin Atkinson (SCOWL collective work, 2000–2016), Jackson Ray Hamilton (`wordlist-english` packaging), plus public domain sources (Moby Words II, Brian Kelk's UK English Wordlist, Alan Beale's 12Dicts) and Princeton WordNet 1.6 inflections.
- **Tiers Used**: SCOWL levels 10, 20, 35, 40, 50, 55, and 60 (`english`, `english/american`, `english/british`, `english/canadian`, `english/australian`). Level 80/95 lists are not used.
- **License**: Permissive MIT/BSD-style & Public Domain. Full verbatim copyright notice is preserved in [`LICENSES/SCOWL_COPYRIGHT.txt`](./LICENSES/SCOWL_COPYRIGHT.txt).

## 2. Profanity & Offensive Word Filtering via `cuss`
- **Package**: `cuss@2.2.0`
- **Author**: Titus Wormer
- **Purpose**: Build-time filtering to exclude offensive, profane, or sensitive words from answer and boundary pools.
- **License**: MIT License. Full verbatim license is preserved in [`LICENSES/CUSS_MIT.txt`](./LICENSES/CUSS_MIT.txt).

## 3. Original Game Content
- All game rules implementation, puzzle selection algorithms, pre-generated daily puzzle schedules, UI copy, guides, and visual assets are original to `middlewordgame.win`.
- `middlewordgame.win` is an independent word puzzle website and is not affiliated with, endorsed by, or connected to PZL or any third-party Middle Word game site.
