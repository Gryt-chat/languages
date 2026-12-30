# Translating Gryt

- [Before you start](#before-you-start)
- [By hand](#by-hand)
- [With AI](#with-ai)
- [Reviewing](#reviewing)
- [Rules for the text](#rules-for-the-text)
- [How it should sound](#how-it-should-sound)
- [Sending it in](#sending-it-in)
- [Keeping it up to date](#keeping-it-up-to-date)

## Before you start

**Check that nobody else is on it.** Look for an open issue or pull request for your language. If there isn't one, open an issue called something like "German" and say you're starting. Whoever writes first decides how to split the work.

**Is your language here already?** Then open its file and fill in what's missing. If it isn't, say so in your issue and we'll add an empty file. You can also copy `gryt.pot` to a file named after the language's code, like `de.po` for German, and add the language to `languages.json` with its own name, its English one and a short friendly hello, like `Hallo!`. The app shows the hello in a chat bubble next to the language, so keep it to 12 characters.

Arabic, Hebrew and other languages written right to left have to wait, because the apps can't lay them out yet.

**Please only translate languages you speak.** AI can write a sentence that looks fine and still says the wrong thing, or sounds odd to everybody who speaks the language. You'd notice. Somebody who doesn't speak it won't, and we can't tell either. A wrong word on a button that deletes messages or turns off encryption can cost somebody their messages. So we close translations when nobody who speaks the language has read them. If you're still learning (A1 or A2), please find somebody fluent to do it with.

**One language per pull request.** If you speak two, open two. Then the people who speak one of them can read it and say it's good, without waiting for the other.

**You don't have to do all of it.** There are several thousand texts, most of them short. If you translate by hand, ten good lines are a fine pull request. If you use AI, do the whole language in one. Lines you leave empty show up in English.

**Start with what people see most:** `chat`, `dm`, `voice`, `sidebar` and `settings` in the file names above each text. Discord import, the theme editor and roles can come later.

## By hand

Open the language's `.po` file in a code editor, such as [VS Code](https://code.visualstudio.com). Search for `msgstr ""` to jump to the next text that isn't translated. For a small fix, open the file on GitHub and press the pencil.

A text looks like this:

```
#. Desktop, iPhone
#: crates/gryt-desktop/src/chat.rs
msgid "React with {emoji}"
msgstr ""
```

`msgid` is the English, so leave it alone. `msgstr` is yours. The lines above say which app and which part of it the text is from.

## With AI

This is the quickest way to do a whole language. Use a good model, and **read every line yourself before you send it in**. You're the one who knows whether it sounds right to somebody who grew up with the language, so only send what you'd put your name on.

Say in the pull request which AI you used: the exact model, and how hard it was set to think if you could choose. For example "Claude Opus 5.5, high effort". It tells a reviewer how closely to look. Also say which lines or files you've read through yourself.

What works well:

1. Give it about 100 texts at a time. Longer batches get sloppy, and they're harder for you to check.
2. Give it `glossary.md` and this guide along with the texts.
3. Settle the words that keep coming back first, such as server, channel, role and mute. Add them to a list and send the list along every time.
4. Read the result without looking at the English. Rewrite whatever sounds translated.
5. Run the check described under [Sending it in](#sending-it-in).
6. Send the whole language as **one pull request**, even if it's thousands of lines. It's all in one file, and a reviewer can then see whether the same words are used all the way through.

A prompt to start from:

```
Translate these texts from Gryt, a voice and text chat app for friend groups, into <language>.
They're buttons, labels and short messages. Follow GUIDE.md and glossary.md, which I've attached.

- Write what a person would say to a friend, in the form of address most chat apps use in <language>.
- Translate the meaning. Don't follow the English word order.
- Keep everything in {curly brackets} exactly as it is. Move it to where it fits.
- Fill in every plural form the language has.
- Use the same word for the same thing every time. Here is my word list: <your list>
- The "#:" line says where in the app a text is from. If a text can mean two things and you can't tell
  which one it is, don't guess. Leave msgstr empty and list the text at the end.
- Answer with the same .po lines, with only msgstr filled in.
```

## Reviewing

A translation is much better when a second person has read it. If two of you share a language, one can translate and the other can review, or you can split the file and review each other.

**Please only review a language you speak well**, fluently or as your own. A thumbs up from somebody who doesn't speak it makes a bad translation look checked, and then it reaches everybody who uses that language. The same goes for asking an AI if it's good. We can do that ourselves.

You don't have to be asked. If you speak a language that has an open pull request, please help:

- Leave a comment saying how well you speak it and which parts you've read, even if you found nothing wrong. "I'm from Brazil and read all of chat and settings, it sounds natural" is a great one.
- Give it a thumbs up if you speak the language and the part you read, or used in Gryt, seemed fine. A comment counts for more, because it says what you looked at.

When you read through a whole translation:

- Read the translation first, then the English. If you had to look at the English to understand it, it needs a rewrite.
- Look for the same thing being called two different names.
- Check that buttons are short. A button twice as long as the English may not fit.
- Read these extra carefully, since a mistake there can cost somebody their account or their privacy: keys, recovery words, encryption, deleting things, banning, and blocking.
- Leave comments on the lines in the pull request.

Reviewers are credited like translators.

## Rules for the text

These can break a text. When a rule is broken, the app shows the English instead.

### Curly brackets

`{name}` or `{count}` is where the app puts a value. Keep the word inside exactly as it is, and move it to where it fits:

```
msgid "Yesterday at {time}"
msgstr "I går {time}"
```

A name can be anything, so write a sentence that works whatever ends up there.

### One and many

Texts with a number have a line for each form your language needs:

```
msgid "{count} reaction"
msgid_plural "{count} reactions"
msgstr[0] "{count} reaksjon"
msgstr[1] "{count} reaksjoner"
```

English has two forms. Chinese has one, Brazilian Portuguese has two and Polish has three. Your file already has the right number of lines. You may leave out `{count}` in a form that means exactly one, as in "one reaction".

### Dates

`{mon} {day}, {year}` is a date like Nov 9, 2026. Put the parts in the order you write them, with your own dots and commas.

`{hour}:{minute} {ampm}` is a time like 2:05 PM. If you use a 24-hour clock, write `{hour24}:{minute}` instead.

### Words with two meanings

`msgctxt` tells you which meaning it is. "May" with `short month` above it is the month in a short date. Lines with `msgctxt "server"` are messages the server sends.

### Leave these as they are

- Gryt, and the names of other apps and companies
- `:emoji_names:`, commands such as `/link`, web addresses and names in capitals such as `GRYT_BOT_TOKEN`
- Keys such as Ctrl and Esc, unless they're called something else on keyboards where you live
- Line breaks. Only have one where the English has one

## How it should sound

Write what you'd say to a friend. Pick the way of saying "you" that chat apps use in your language, and keep to it.

- **Short.** Most of these are buttons and small labels.
- **Plain.** "Couldn't save it. Try again." doesn't need to become an apology.
- **Your own word order.** If a sentence works better turned around or split in two, do that.
- **Your own punctuation**, such as «» or 「」 for quotes.
- **Words people use.** If everybody says "server" or "emoji" in your language, so should you.

[`glossary.md`](glossary.md) explains words like deafen, role and noise gate, so you can find a good one.

## Sending it in

1. Open a pull request on GitHub. If you used the pencil, GitHub does that for you when you save.
2. Add yourself to `translators` or `reviewers` for your language in `languages.json`, like `{ "name": "Mira", "github": "mira" }`. The readme then thanks you with your GitHub picture. Leave out `github` if you'd rather not have it there.
3. Start the title with the language's English name, like "German: first translation" or "German: corrections in chat".
4. Fill in the short form in the pull request: which language, which AI and model, and what you've read through.
5. The first time, the check asks you to sign the [contributor agreement](https://github.com/Gryt-chat/.github/blob/main/CLA.md) by leaving a comment. Read it first: it hands the copyright in your translation to Gryt. You're still named as the translator.
6. Another check looks for broken brackets, missing plural forms, hidden characters and mistakes in `languages.json`. It also wants one language per pull request and a filled-in form. If something's wrong, it says what and where. Fix it, and it runs again by itself.

You can run the same check yourself if you have [Node](https://nodejs.org) 22 or newer:

```sh
node scripts/check.mjs pt-BR
```

Every translation is reviewed before it goes in, with AI too. A person who speaks the language is better, so bring a friend if you can.

A language shows up in the app once at least 70% of it is done and somebody who speaks it has read it through. The texts that are left show up in English until they're translated, so start with what people see most.

## Keeping it up to date

New texts are added to every file by themselves when the app gets them, with an empty `msgstr`. If an English text changes, it comes back as a new, empty line. `node scripts/check.mjs pt-BR --missing` lists what's left.
