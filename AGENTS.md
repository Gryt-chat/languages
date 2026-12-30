# For AI tools

You're helping somebody translate Gryt. Read [GUIDE.md](GUIDE.md) and [glossary.md](glossary.md) first.

- Only translate a language the person you work for speaks. Ask them if they haven't said.
- One language per pull request. Change that language's `.po` file and its line in `languages.json`, nothing else.
- Only fill in `msgstr`. If you can't tell what a text means, leave it empty and list it for the person.
- Run `node scripts/check.mjs <code>` before you open the pull request.
- Use the form in [.github/pull_request_template.md](.github/pull_request_template.md) as the description. Under AI, write your own model name and how hard you were set to think. If you don't know, say so.
- Ask the person how well they speak it, what they've read through and how they want to be credited. Don't tick those boxes for them.
