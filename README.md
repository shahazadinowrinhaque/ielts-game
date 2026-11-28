# IELTS Quest

A mobile-first game for Sohag's IELTS Academic sitting on 11 December 2026, target band 7.0. Four regions — Speaking Mountains, Listening River, Reading Forest, Writing Castle — with short trails, stars, a daily streak, quests, a shop, and a pass-and-play duel. The built-in bank works with no network. Claude marks speaking and writing, and can deal fresh items, when you add your own Anthropic key.

## Run it

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:47321](http://127.0.0.1:47321). The dev server binds to `0.0.0.0` on port 47321.

```bash
npm test      # game rules
npm run build # typecheck and write dist/
npm run preview
```

## Deploy as a static site

`npm run dev` stays at `/`. `npm run build` writes `dist/` with Vite `base` set to `/ielts-game/`, which is what the GitHub Pages project site needs. The PWA manifest `start_url` and `scope` use that same path, and the service worker falls back to `/ielts-game/index.html`.

**GitHub Pages.** Push `main` to `shahazadinowrinhaque/ielts-game`. The workflow `.github/workflows/pages.yml` builds and deploys with GitHub Actions. In the repo, open Settings → Pages and set the source to **GitHub Actions** (not a branch). The public URL is [https://shahazadinowrinhaque.github.io/ielts-game/](https://shahazadinowrinhaque.github.io/ielts-game/).

**A domain root** (Netlify, Cloudflare Pages, or your own host): the production build expects to live under `/ielts-game/`. To publish at `/` instead, change `pagesBase` in `vite.config.ts` to `/` and rebuild. Serve `dist` over HTTPS so the microphone works.

On Android Chrome, open the menu and choose **Install app** or **Add to Home screen**. The manifest name is IELTS Quest.

## Add a Claude API key

1. Create a key at [console.anthropic.com](https://console.anthropic.com). Put a spend limit on it. A key in a browser can be read by any script on the page.
2. In the game, open **You**.
3. Paste the key. It is stored only in `localStorage` on that phone, never in this repo, and it is left out of progress export.
4. Save. The default model is `claude-sonnet-5-5`. You can change the model id in the same screen.

The app calls `https://api.anthropic.com/v1/messages` from the browser and sends `anthropic-dangerous-direct-browser-access: true`. There is no backend.

## What is saved

Progress (stars, XP, coins, streak, quests, shop, band meters, settings) lives in `localStorage` under `ielts-quest-save-v1`. **You → Export JSON** downloads it. **Import** restores a file. The API key is a separate entry and is not in the export.

## Offline bank and Claude

Every trail and the duel packs are in the app. You can finish a day with airplane mode on.

With a key, Claude can:

- score a speaking transcript (fluency and coherence, lexical resource, grammar, an estimated band, one strength, one fix, a Band 7 rewrite, and a short Bangla note)
- mark a Task 1 or Task 2 against the four writing criteria, with mistake highlights and a model paragraph
- deal a fresh speaking set, listening dialogue, reading passage, or Task 2 prompt

If the key is missing, the request fails, or the reply is not valid JSON, the round still finishes on the offline coach. Speaking and writing bands from the offline coach are a practice estimate, not an examiner score.

## Phone notes

- Speaking uses the Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`) in Chrome, with a typing box if the mic is missing or the words come out wrong. The examiner is read with `speechSynthesis`.
- Chrome only allows the mic on `https://` or `localhost`. A plain `http://` LAN address will fall back to typing.
- Text-to-speech quality depends on the voices installed on the phone. If there is no voice, the script is shown on screen.
- Sessions are shortened on purpose (a cue card, a few questions, a 7-minute essay). They are practice, not a full mock.
- Pronunciation is not scored. A transcript cannot hear it, and the report says so.
- Chart numbers in Writing Task 1 are fictional practice data.
- Passages are original. They are not copied from a published IELTS book.
