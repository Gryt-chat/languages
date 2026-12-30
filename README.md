<div align="center">
  <img src="https://raw.githubusercontent.com/Gryt-chat/client/main/public/logo.svg" width="80" alt="Gryt logo" />
  <h1>Gryt languages</h1>
  <p>The texts in <a href="https://github.com/Gryt-chat/gryt">Gryt</a>, in every language people have helped with.<br />One file covers Windows, Mac, Linux, iPhone and Android.</p>
  <p>
    <a href="GUIDE.md"><img src="https://img.shields.io/badge/guide-start%20translating-968FF8?style=flat-square" alt="Guide: start translating" /></a>
    <a href="https://github.com/Gryt-chat/languages/graphs/contributors"><img src="https://img.shields.io/github/contributors/Gryt-chat/languages?style=flat-square&label=contributors&color=968FF8&cacheSeconds=3600" alt="Contributors" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-968FF8?style=flat-square" alt="License: AGPL-3.0" /></a>
    <a href="https://docs.gryt.chat"><img src="https://img.shields.io/badge/docs-docs.gryt.chat-968FF8?style=flat-square" alt="Docs" /></a>
  </p>
</div>

<br />

<!-- languages -->

<a href="nb.po"><img src="cards/nb.svg" width="400" alt="Norsk bokmål, 100% translated" /></a>
<a href="pt-BR.po"><img src="cards/pt-BR.svg" width="400" alt="Português (Brasil), 0% translated" /></a>
<a href="zh-CN.po"><img src="cards/zh-CN.svg" width="400" alt="简体中文, 0% translated" /></a>

<!-- /languages -->

## Help translate

You don't need to know how to program. You can do it by hand or with AI, a few lines at a time or a whole language.

1. Read [the guide](GUIDE.md).
2. Open an issue to say which language you're on, so nobody does the same work twice.
3. Fill in the file and send it as a pull request.

[`glossary.md`](glossary.md) explains the words that come up again and again.

## Thank you

<!-- thanks -->

Nobody's here yet. Translate a language, or read one through, and the first spot is yours.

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
