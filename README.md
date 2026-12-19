# Magnet Rail Desk

[Play in English](https://0xroshii.github.io/magnet-rail-desk/) · [中文界面](https://0xroshii.github.io/magnet-rail-desk/?lang=zh-CN)

Help 18 commuters board at Dongmen Bridge before the third rail jam. Nine levels of puzzles cover 18 chapters of conversational Mandarin grammar.

## Play a shift

1. Read a passenger’s ticket. Tap two tiles in order to finish the sentence. For the nurse’s umbrella, choose 把 and 伞.
2. Check the preview, then press **Dispatch**. Tap a placed tile to lift it or use **Lift both** after a successful dispatch. Each placement, lift or undo costs one edit.
3. **Wait** refills your edits, but every remaining passenger loses patience. Gold tiles spend brass. Successful dispatches earn brass.

Press **1–5** to pick a tile, **Backspace** to undo the turn’s changes, and **Escape** to pause or resume.

## Levels

All nine levels are open from the start. Pick one on the cover's route strip, switch mid-shift from the chapter badge on the station board or the Pause menu, or press **Play Wave N** in the Guide. A shift that starts at a later level only counts the passengers still ahead, from 18 at Level 1 down to 2 at Level 9. Link to a level directly with `?wave=1` to `?wave=9`.

## Study Mode

Study Mode shows tone colors, English meanings and a live sentence blueprint. Expand the formula for a grammar tip. The **Guide** covers the five tones, tricky sounds and all nine sentence patterns. Turn on desk audio to hear examples if your browser has a local Mandarin voice.

Study Mode defaults to on in English and off in Chinese. Your choice is saved locally when browser storage is available. Use `?study=1` or `?study=0` to override the default. Pinyin stays visible in Study Mode and can be toggled separately when Study Mode is off.

## Run locally

Serve this directory with a static HTTP server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). The game loads its assets and language files from the same origin.

## Build a portable copy

Run the following command with Node.js 18 or later. It requires no packages.

```sh
node scripts/build-offline.mjs
```

Open `Magnet Rail Desk.html` directly in your browser. You can also pass an output path to the script. The file includes both languages, Study Mode, artwork, fonts and licenses.

## License

The code uses the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the fonts.
