# Parrot Post · The idiom school

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/123ed07456106a4f752c0a22c584e8cadd2db6a8/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

You are Mithu's teacher. Pick a meaning and an example for a Hindi saying, give the parrot a new situation, then see whether your teaching stuck. A mismatched example can send a postcard to the wrong address. Reteach it and try again.

![Desktop screenshot of Parrot Post](evidence/Parrot-Post-Desktop.png)

### Play
**[Open the game](https://provop.github.io/parrot-post-idiom-school/app/)** · [Offline edition](https://provop.github.io/parrot-post-idiom-school/Parrot-Post-Preview.html)
- **Fastest:** download and open **Parrot-Post-Preview.html** in a browser, not inside an attachment viewer. It contains all art, scripts, styling and the Hindi font. No servers, accounts, internet, installation or credits needed. Live sign-in is deliberately disabled here.
- **Source version:** from this folder run `python3 -m http.server 8765 --bind 127.0.0.1 --directory app`, then open http://127.0.0.1:8765/ in a modern browser. The files run as a normal static website; no runtime dependencies.
- Pick one of three illustrated-postcard lessons: “a cumin seed in a camel’s mouth,” “something dark in the lentils,” or “two targets with one arrow.” Teach with two cards; test against one of four sets of original scenes. A local pupil follows the example when your clues conflict. Collect three stamps; refreshing intentionally clears the session. This is a teaching game, not persistent model training.

### Two deliberately different pupils
**Offline practice** is a transparent deterministic simulation. The teacher's selected cards change its answer. Nothing leaves the device, including the Hindi typeface. The app is not storing free text, grades or recordings.

**Live pupil (hosted source only, optional)** integrates [Pollinations Pay/BYOP](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md) and provider model `openai/gpt-5.4-nano`. The model receives the selected idiom, literal gloss, chosen meaning/example and three fresh options. The expected answer isn't provided. Only a single uppercase A, B or C (with optional whitespace) is accepted; other outputs do not appear in the interface. No tools, streaming, retries or model fallback. It may get the teaching wrong; that is part of the game. The app asks for no profile, usage, keys or machines permissions.

1. An eligible account holder must explicitly choose **Live pupil → Continue to Pollinations**. The consent request is limited to this one model, one day, with a **requested $0.01 allowance**. The provider allows people to adjust these restrictions and a request's final price may exceed its preflight estimate. This is **not** a free-use or final-cost guarantee. Users under 16 are directed to offline practice.
2. A fresh S256 PKCE handshake and state check return a scoped bearer to this tab. It is not embedded, printed, put in a callback URL or written into persistent storage. Only transient verifier/state metadata is retained in sessionStorage across the redirect; it's consumed once, cleared on return, and rejected after ten minutes. The access token stays in memory only; reload or disconnect forgets it. Provider-side revocation is separate and available in the account dashboard.
3. A live guess runs only after pressing **Ask live pupil · 1 request**. The app first checks public model metadata for the exact ID, `paid_only:false` and the chat endpoint. If this cannot be verified, it refuses to send a model request. The model accepts Quest balance; depending on the account the user authorizes, paid balance may also be used. Each connection allows at most three attempts that reached the generation endpoint; failed sent requests can still count. Completion allowance: 256 tokens. There is no automatic retry.
4. Hosted copies should use HTTPS. Test the provider-backed flow on the final app origin with the owner's express permission before any public submission. No generated output, account sign-in, charged request, registration, reward or catalog acceptance is claimed for this release.

### Reproduce the checks
- Node 22+ (Node 24 tested): `node --test tests/unit.cjs`. Covers all lesson/scene sets, divergent clues, output validation, one-use OAuth callback, narrow grant, credit-safe preflight and error paths. All remote responses are in-memory fixtures.
- Python 3: `python3 build.py` recreates the single-file, offline-only artifact with exact inline content hashes; remote connections are forbidden in its Content Security Policy.
- Optional test tooling only: install Playwright and Chromium, then `node tests/preview.cjs`. Set `CHROME_BIN` to an installed Chrome/Chromium executable if needed. Uses a fresh offline browser and captures 16:9 desktop and mobile-viewport screenshots. Nothing is sent to Pollinations.
- Independent browser pass: `node tests/independent.cjs` (see its header for browser binary settings). All external OAuth, catalog and model traffic in this suite is served from local fixtures, not the provider. Confirmed consent denial, success, canceled/failed requests, credit gating, three-send cap and disconnect.
- See `evidence/` for observed results; the UI was not run on physical Android/iOS hardware. No real OAuth grant or model call was attempted.

### Source map and credits
- `app/core.js`: three idioms, meanings, original teaching/destination scenarios, practice logic and bounded model input.
- `app/pay.js`: OAuth code/PKCE and Quest-model checks. `app/ui.js`: game states, consent, cancellation and accessibility. `app/index.html` and `app/style.css`: original vector bird illustration, layout and type.
- Font: Noto Sans Devanagari (Google, SIL OFL 1.1). Original font and full notice are in `app/hindi.ttf` and `app/FONT-LICENSE.txt`. The notice is embedded in the downloadable HTML as a template. No remote webfonts or analytics.
- **AI assistance:** AI agents generated this implementation, illustrative artwork, original example text and tests and performed local QA. The game uses Pollinations for optional live inference, not for asset generation.

### What is verified?
The default and downloadable offline modes, three lessons, mobile layout, consent handling and capped model request flow were tested in Chromium with local fixtures. **Real OAuth sign-in, account entitlements and actual model responses remain unverified.** The optional live flow is not needed to play. Do not use anyone else's account or assume live calls are free.
 
Created for [Teach the AI #24039](https://github.com/pollinations/pollinations/issues/24039). This repository and the playable demo are not a submitted or accepted catalog entry, and no reward has been claimed. The service is optional and this project is not an official Pollinations product.
