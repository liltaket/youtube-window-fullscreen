# YouTube Window Fullscreen

A tiny Firefox extension (built and used in [Zen](https://zen-browser.app)) that adds a **second fullscreen button** to the YouTube player. It makes the video fill the *browser window* instead of the whole monitor, which is what you want on an ultrawide screen when the browser only takes up half of it.

> *Svenska:* Tillägg för Firefox/Zen som lägger till en extra knapp i YouTube-spelaren. Den fyller webbläsarfönstret med videon i stället för hela skärmen, praktiskt på en ultrabred skärm när fönstret bara tar halva.

## What it does

- Adds a button next to the normal fullscreen button. The normal one is untouched.
- Video, controls and progress bar fill exactly the browser window, so a half-screen window gives a half-screen video.
- **`W`** toggles the mode (ignored while you type in the search box or comments, and with Ctrl/Alt/Shift/Meta held). **`Esc`** leaves it.
- Hover tooltip styled like YouTube's own, in the language YouTube is shown in (English or Swedish).
- Entering real fullscreen leaves window fullscreen; leaving `/watch` does too.
- Also hides two things on youtube.com that the author doesn't use: the **theater mode** button and **ambient mode** (the glow around the video). If you want them back, delete the last two blocks marked "Hide" in `content.css`.

## Install

The extension is unsigned, so Firefox needs one of these:

**Try it quickly (any Firefox-based browser)**

1. Open `about:debugging#/runtime/this-firefox`.
2. **Load Temporary Add-on…** and pick `manifest.json` from this folder. It stays until you restart the browser.

**Keep it permanently (Zen, Firefox Developer Edition, Nightly, ESR)**

1. In `about:config`, set `xpinstall.signatures.required` to `false`.
2. Package it: `zip -r youtube-window-fullscreen.xpi manifest.json content.js content.css icons`
3. Open `about:addons`, use the gear menu → **Install Add-on From File…** and choose the `.xpi`.

Release builds of Firefox ignore that setting and need an extension signed on [addons.mozilla.org](https://addons.mozilla.org) (unlisted signing is enough).

Tested in Zen 1.25 (Firefox 161). It is a Manifest V2 extension on purpose: with V3 Firefox does not grant the site permission automatically to a manually installed extension, so the button would not appear.

## How it works

Pure content script, no build step, no dependencies. `content.js` injects the button before YouTube's fullscreen button and, when active, adds a class to `<html>`. `content.css` then pins `#movie_player` to the viewport. Ancestors of the player are marked so any `transform`, `contain` or `filter` that would trap a `position: fixed` element is neutralised while the mode is on. The tooltip is its own element, because YouTube only wires up tooltips for buttons that exist when the player starts.

## Permissions

Runs only on `https://www.youtube.com/*`. No extra permissions, no storage, nothing is sent anywhere.

## License

[MIT](LICENSE)
