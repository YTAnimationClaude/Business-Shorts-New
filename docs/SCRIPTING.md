# Writing a script

Rules distilled from `docs/research/shorts-research.md` and from the two reference videos (which narrate
at about 185-210 words per minute with short, dry sentences).

## Shape (140-150 words, 45-52 seconds)

1. **Hook, 0-3 s.** One sentence that would work as a title: a contradiction, a near-death, a big number
   or "nobody believed". It must be true and the video must pay it off. The first frame is already a
   finished, exciting picture.
2. **Setup, 3-10 s.** Who, when, where, with one concrete image (three engineers, a Denny's booth).
3. **Problem.** What went wrong, in pictures a twelve-year-old can follow. One technical idea at most.
4. **Turn.** The decision or the stroke of luck. Slow down here: this is where bubbles and pauses go.
5. **Payoff.** The number that proves it worked.
6. **Loop line.** The last sentence is unfinished and runs grammatically into the first one
   ("Because he never forgot that..." -> "The first five-trillion-dollar company was once saved by Sega.").
   The last frame equals the first frame.

Chain beats with "but" and "so", never "and then". No greeting, no recap, no call to action.

## Sentences

- 6-12 words. Active verbs. Rounded numbers. One name per sentence.
- Say years, names and amounts that the picture can show.
- Present nothing as a verbatim quote unless a source has those words.
- Avoid present-tense claims that can go stale ("the world's most valuable company"); prefer milestones
  ("the first five-trillion-dollar company").

## `script.json`

```json
{ "title": "...", "voice": "am_michael", "speed": 1.25,
  "pronounce": { "Irimajiri": "ˌɪɹimɑːdʒˈɪɹi" },
  "lines": [ { "id": "L1", "text": "The *first* ... by *Sega*.", "say": "optional respelling for the voice", "gap": 0.2 } ] }
```

- One line per sentence group that belongs to one beat. `id`s are what scenes use for timing.
- `*word*` highlights that word in the captions (two or three per line: the number, the name, the twist).
- `say` replaces the text for the voice only (write years out: "nineteen ninety-three").
- `pronounce` maps a word to IPA when the voice gets a name wrong. Check with
  `kokoro.tokenizer.phonemize(word, 'en-us')` and listen for it in the Whisper print-out of `tools/tts.py`.
- `gap` is the pause after the line in seconds (0.12-0.3; longer before a reveal).
- Target 170-180 words per minute overall; `tools/tts.py` prints the figure.
