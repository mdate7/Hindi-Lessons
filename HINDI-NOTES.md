# Hindi notes

Read this before writing any Hindi for the app: words, phrases, example sentences or quiz options.

It collects what we've learnt about getting the Hindi right, mostly from Rohan's "Doesn't look right?" flags. When you fix a flag, add an entry below.

## How new Hindi is checked

The full process is in the claude.ai project (`hindi-content-checks.md`). In short:

- Check every word against a dictionary (Shabdkosh, Wiktionary or Platts) for meaning, spelling and gender, and record the source.
- Check every sentence against the grammar rules the app teaches: ने and verb agreement, adjective and oblique forms, gender and number.
- Anything you can't confirm doesn't ship. List it in the PR for a fluent speaker.
- List every new piece of Hindi in a table in the PR, with its English and source.

## Rules learnt

Each entry: what was wrong, the fix, and the rule to remember.

- **कलम** (pen) is used as both masculine and feminine. Don't drill its gender. (20 Dec 2026, from checking Rohan's noun list.)
- **मकान** means "house", not "building" (that's इमारत, feminine). (20 Dec 2026.)
- Spellings must match the rest of the app, or a word's progress splits in two. Check `js/data.js`, `js/wordbank.js` and `js/prior-learning.js` before adding a word. (20 Dec 2026.)

## Flags from Rohan

None fixed yet.
