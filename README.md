# whatsapp-export

Export the open WhatsApp Web chat to a plain text file, straight from the browser console. No extension, no install.

This is a fork of [ahaerdy/whatsapp-export](https://github.com/ahaerdy/whatsapp-export), rewritten in English with changes to how history is loaded.

## What's different in this fork

- Jumps straight to the top of the chat to load older history.
- Waits longer before deciding there is nothing more to load (15 checks instead of 4).
- Shows a progress bar with elapsed time, message count and percentage.
- Saves a single `chat.txt`. The original's Markdown and HTML output is not included.

## When to use this

Use this when you want a text copy of a chat from WhatsApp Web on your computer.

Do not use it to get around Advanced Chat Privacy or any other export restriction.
If export is blocked in a chat, you can use this to scrape off the entire chat to keep a copy.

## Usage

1. Open [web.whatsapp.com](https://web.whatsapp.com) and open a chat.
2. Open the console (`F12`, or `Cmd+Option+J` in Chrome on Mac).
3. Paste the contents of `whatsapp_export.js` and press Enter. If Chrome blocks pasting, type `allow pasting` first.
4. Keep the tab visible until `chat.txt` downloads. Long chats can take several minutes.

To stop loading older history and save from that point, run:

```js
window.__stopExport = true
```

## How it works

WhatsApp Web only renders messages near the visible area, so the script works in two passes:

1. **Load:** jump to the top repeatedly until no new history appears.
2. **Collect:** scroll down once, saving each message in order without duplicates.

## Limitations

- It depends on WhatsApp Web's page structure, which can change and break the script.
- It can only export history that WhatsApp Web is able to load. Older messages may be available only on your phone.
- Media files are not downloaded. Text markers such as `[Image]` or `[Audio]` are added where detected.
- The "older messages" button is only recognised when WhatsApp is set to English.

## Privacy and responsible use

The script runs in your browser and sends no data anywhere. Always read a script before pasting it into your console. Exported chats contain other people's personal information, so store and share them with care.

This project is not affiliated with or endorsed by WhatsApp or Meta. Check that your use complies with the applicable terms of service.

## Credits and license

Based on [ahaerdy/whatsapp-export](https://github.com/ahaerdy/whatsapp-export). Distributed under the [MIT License](LICENSE).
