<p align="center">
  <img src="icons/icon.svg" width="112" alt="">
</p>

<h1 align="center">YouTube Window Fullscreen</h1>

<p align="center">
  A second fullscreen button for YouTube that fills the <b>browser window</b> instead of the whole monitor.
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-white?labelColor=181818">
  <img alt="Firefox and Zen" src="https://img.shields.io/badge/Firefox%20%C2%B7%20Zen-white?labelColor=181818&logo=firefoxbrowser&logoColor=white">
  <img alt="Manifest V2" src="https://img.shields.io/badge/manifest-v2-white?labelColor=181818">
  <a href="https://github.com/liltaket/youtube-window-fullscreen/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/liltaket/youtube-window-fullscreen?color=white&labelColor=181818"></a>
</p>

<p align="center">
  <img src="docs/how-it-works.svg" alt="Normal fullscreen takes the whole monitor, window fullscreen only fills the browser window" width="820">
</p>

> *Svenska:* Tillägg för Firefox/Zen som lägger till en extra knapp i YouTube-spelaren. Den fyller webbläsarfönstret med videon i stället för hela skärmen, praktiskt på en ultrabred skärm när fönstret bara tar halva.

Made for ultrawide screens: tile the browser on half the monitor, press the button, and the video fills exactly that half. The normal fullscreen button is left alone.

## Features

- **A separate button** next to the normal fullscreen button, with a hover tooltip styled like YouTube's own (English or Swedish, following YouTube's language).
- **Exact fit.** Video, controls and progress bar fill the browser window, whatever size it has.
- **Shortcut:** `W` toggles (ignored while typing in the search box or comments, and with Ctrl/Alt/Shift/Meta held). `Esc` leaves.
- **Behaves.** Real fullscreen leaves window fullscreen, and so does navigating away from a watch page.
- **Two things hidden** that the author doesn't use: the theater mode button and ambient mode (the glow around the video). Delete the two blocks marked "Hide" in `content.css` to get them back.

## Install

The extension is unsigned, so Firefox needs one of these.

**Try it quickly (any Firefox-based browser)**

1. Open `about:debugging#/runtime/this-firefox`.
2. **Load Temporary Add-on…** and pick `manifest.json`. It stays until you restart the browser.

**Keep it (Zen, Firefox Developer Edition, Nightly, ESR)**

1. In `about:config`, set `xpinstall.signatures.required` to `false`.
2. Download the `.xpi` from the [latest release](https://github.com/liltaket/youtube-window-fullscreen/releases/latest), or build it: `zip -r youtube-window-fullscreen.xpi manifest.json content.js content.css icons`
3. In `about:addons`, use the gear menu → **Install Add-on From File…** and choose the `.xpi`.

Release builds of Firefox ignore that setting and need an extension signed on [addons.mozilla.org](https://addons.mozilla.org) (unlisted signing is enough).

Tested in Zen 1.25 (Firefox 161). It is Manifest V2 on purpose: with V3, Firefox does not grant the site permission automatically to a manually installed extension, so the button would not appear.

## How it works

Pure content script, no build step, no dependencies. `content.js` injects the button before YouTube's fullscreen button. When active it adds a class to `<html>`, and `content.css` pins `#movie_player` to the viewport. Ancestors of the player are marked so any `transform`, `contain` or `filter` that would trap a `position: fixed` element is neutralised while the mode is on. The tooltip is its own element, because YouTube only wires up tooltips for buttons that exist when the player starts.

## Permissions

Runs only on `https://www.youtube.com/*`. No extra permissions, no storage, nothing is sent anywhere.

## License

[MIT](LICENSE)
