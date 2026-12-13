# Roadmap

- [x] Conversation screen: describe the problem, send photos, record beeps, several conversations kept on the device.
- [x] Phone–PC pairing: the PC page shows only a code like PC-450910, changing every 30 seconds; the phone types it and the PC allows the connection.
- [x] Commands found in the assistant's answers can be sent from the phone to the connected PC, which shows them ready to copy and run.
- [ ] Commands running by themselves on the PC: waits on a program installed on the PC, built outside this web app; a website cannot run commands.
- [ ] Beep recording was tested with simulated sound only, not with a real microphone and a real PC.
- [x] Solutions area: one page listing the common problems, each with its own step-by-step page.
- [x] Video for "tela-azul" (38.8 s, pt-BR narration, physical steps only), asset `tela-azul-voz.mp4`, shown on its page.
- [ ] The other 7 solution videos, same look and narrated (template in /mnt/documents/videos/modelo-animacao/, voice Gemini TTS "Sulafat", model google/gemini-3.1-flash-tts-preview). User chose (2026-12-10): one video at a time, stop when credits run out (4.4 left at start). Done: nao-liga (39.8 s, asset nao-liga-voz.mp4, on its page; one video cost about 1.7 credits). Remaining order: bips, esquentando (physical), then lento, limpar-memoria, travando, sem-internet (teach on the PC itself when possible, physical only when there is no other way). After each: review frames/audio, `lovable-assets create`, set `video` in solutions.ts, check the page.
- [x] Terms of use and privacy pages, plus the warning that the site cannot solve 100% of problems (home and conversation screens).
- [x] Terms/privacy show the owner's name, e-mail and phone (`src/lib/contact.ts`, section "Responsável e contato").
- [ ] Publish settings read 2026-12-11: site not published and visibility private (named people only); the user wants it open to everyone — needs their decision/republish. Privacy page has one sentence about sign-in cookies to remove once the site is public.
- [ ] Backup AIs: chain built and tested (built-in → Gemini → Groq → OpenRouter). Waits on the user's keys (GOOGLE_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY); once added, test each provider for real and confirm its default model id (Gemini and Groq ids unverified).
- [x] Chat linked to Soluções: asking for a video or solution makes the assistant send its card (video when it exists); notice that only the existing videos are available so far, on Soluções, on solutions without video and in the assistant's answers.
- [ ] Request 2026-12-13: settings screen with theme (system / black / white, black by default), composer with add photo + take photo + record beeps, account with e-mail and password only, "super secure". User answered: account REQUIRED — nobody talks to the assistant without signing in (gate in the UI and in /api/chat).
