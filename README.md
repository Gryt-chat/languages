<div align="center">
  <img src="https://raw.githubusercontent.com/Gryt-chat/client/main/public/logo.svg" width="80" alt="Gryt logo" />
  <h1>Gryt languages</h1>
  <p>The texts in <a href="https://github.com/Gryt-chat/gryt">Gryt</a>, in every language people have helped with.<br />One file covers Windows, Mac, Linux, iPhone and Android.</p>
  <p>
    <a href="https://github.com/Gryt-chat/languages/graphs/contributors"><img src="https://img.shields.io/github/contributors/Gryt-chat/languages?style=flat-square&label=contributors&color=968FF8&cacheSeconds=3600" alt="Contributors" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-968FF8?style=flat-square" alt="License: AGPL-3.0" /></a>
    <a href="https://docs.gryt.chat"><img src="https://img.shields.io/badge/docs-docs.gryt.chat-968FF8?style=flat-square" alt="Docs" /></a>
  </p>
</div>

<br />

<div align="center">
<a href="GUIDE.md"><img src="cards/start.svg" width="800" alt="Want Gryt in your language? Help us out and start translating" /></a>
</div>

<br />

<!-- languages -->

<div align="center">
<a href="nb.po"><img src="cards/nb.svg" width="264" alt="Norsk bokmål, 100% translated" /></a>
<a href="pt-BR.po"><img src="cards/pt-BR.svg" width="264" alt="Português (Brasil), 0% translated" /></a>
<a href="zh-CN.po"><img src="cards/zh-CN.svg" width="264" alt="简体中文, 0% translated" /></a>
</div>

<!-- /languages -->

## Help us translate

You don't need to know how to program, and AI is fine.

1. Read [the guide](GUIDE.md).
2. Open an issue to say which language you're on, so nobody does the same work twice.
3. Fill in the file and send it as a pull request.

[`glossary.md`](glossary.md) explains the words that come up again and again.

## Help us review

Do you speak one of these languages? Then you can help without translating anything. Please only review a language you speak well. If you ask an AI whether it's good, we're no wiser than before.

1. Pick one of the [open translations](https://github.com/Gryt-chat/languages/pulls), or a language that's already here.
2. Read some of it. Does it sound like something a person would say?
3. Leave a comment with how well you speak it, what you read and what you'd change. "I grew up with it, read all of chat, and it sounds natural" helps too. If the language is already here, open an issue instead.

You become a contributor, and we thank you right here next to the translators. [More about reviewing](GUIDE.md#reviewing)

## Thank you

<!-- thanks -->

These people translated Gryt. Help out, and you're next.

<div align="center">
<a href="https://github.com/sivert-io"><img src="cards/by-sivert-io.svg" width="264" alt="Sivert. Norwegian." /></a>
</div>

<!-- /thanks -->

## How it gets to people

People pick a language in the app's settings, and it's downloaded right there. When a translation is merged here, it's published by itself, and the apps pick it up within a day. Nobody has to update the app.

New English texts come in from the app every night, as empty lines.

## Files

| File | What it is |
|---|---|
| `<code>.po` | One language, such as `zh-CN.po` or `pt-BR.po` |
| `gryt.pot` | The English, made from the app. If a text is wrong or unclear, open an issue. |
| `languages.json` | The languages, who made them, and which ones are in the app. Add yourself here. |
| `scripts/check.mjs` | Finds broken lines, the same check that runs on pull requests |

## License

[AGPL-3.0](LICENSE)
