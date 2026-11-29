# Key sound samples: sources

All sources are on freesound.org and carry the **Creative Commons 0 (CC0 1.0, public domain dedication)** licence.
Evidence: each sound page (fetched 2026-11-29) shows the "Creative Commons 0" licence block ("You can copy, modify,
distribute and perform the sound, even for commercial purposes, all without asking permission") linking to
http://creativecommons.org/publicdomain/zero/1.0/ , and that is the only licence link on the page.
Downloads are the freesound HQ preview MP3s (cdn.freesound.org/previews/...), stored in `raw/`.

Cut times below are in seconds of the decoded preview MP3. Each cut starts 3 ms before the transient,
has a 1 ms fade-in and a fade-out over the last ~35-40% (max 40 ms), mono 44.1 kHz, LAME 96 kbps CBR.
Loudness: each family's gain is set so its press RMS over the first 50 ms equals Brown's press (-31.7 dBFS);
the same gain is applied to that family's release, so each family keeps its natural press/release ratio.

## Blue (clicky)

- Source: https://freesound.org/people/EricsSoundschmiede/sounds/382057/ - "Mechanical Keyboard 'Cherry Blue Switches'"
- Author: EricsSoundschmiede (2017-02-26). Description: "a Cherry Keyboard with Blue Switches". 24-bit 44.1 kHz stereo WAV original.
- Licence: CC0 1.0 (licence block + link to creativecommons.org/publicdomain/zero/1.0/ on the page).
- Raw: raw/blue_erics.mp3 (preview https://cdn.freesound.org/previews/382/382057_1106446-hq.mp3)
- press.mp3: 30.272-30.352 s (80 ms), loud click (peak -3.9 dBFS before gain).
- release.mp3: 30.352-30.440 s (88 ms), the softer hit 80 ms after the press (peak -12.6 dBFS before gain). Gain -8.12 dB.
- Caveat: typing at normal speed, so the clips are short (next key follows ~170 ms after the press); the press/release pairing is inferred from the envelope (loud then softer hit), not documented by the author.
- Other CC0 Blue candidates checked: simeonradivoev 638035 (phone lapel mic), piotrkier 583926, jameslovescode 400699, rhinenux 631609.

## Brown (tactile) - loudness reference

- Source press: https://freesound.org/people/Foxfire-/sounds/570754/ - "Keyboard - Press down"
- Source release: https://freesound.org/people/Foxfire-/sounds/570755/ - "Keyboard - Key release"
- Author: Foxfire- (2021-05-10). Description: "A clear tap of a single key ... I do not release the key" / "A soft release of a key ... Mechanical switch, Cherry MX Browns."
- Licence: CC0 1.0 on both pages.
- Raw: raw/brown_press.mp3, raw/brown_release.mp3 (previews 570/570754_12873144-hq.mp3 and 570/570755_12873144-hq.mp3)
- press.mp3: 0.097-0.300 s of 570754 (203 ms).
- release.mp3: 0.137-0.330 s of 570755 (193 ms). Gain 0 dB.
- Note: the release is recorded ~19 dB quieter than the press (peak -33 dBFS); it may need a boost at playback if it should be audible.
- Other CC0 Brown candidates: NickTHH 432432, majod 400167, Seth_Makes_Sounds 618064, eclectic-kitty 757638.
  Rejected: bangcorrupt 833612 (CC0 badge but description says "free for non-commercial use" - conflicting).

## Red (linear)

- Source: https://freesound.org/people/handygaber/sounds/499773/ - "Keyboard clicking typing Cherry Red Mechanical"
- Author: handygaber (2019-12-23). Description: "Typing on a mechanical keyboard with Cherry Red switches. Corsair K95. High Quality RAW recording 24bit 96KHz".
- Licence: CC0 1.0.
- Raw: raw/red_handygaber.mp3 (preview https://cdn.freesound.org/previews/499/499773_3236898-hq.mp3)
- press.mp3: 80.28-80.435 s (155 ms; contains the strike plus a second transient 30 ms later, read as bottom-out).
- release.mp3: 80.435-80.585 s (150 ms), isolated hit decaying to the noise floor. Gain -1.35 dB.
- Caveat: pairing inferred from the envelope during continuous typing.
- Other CC0 Red candidates: IRF1010N 583085 (Gateron Red), SamsterBirdies 489422 (Gateron Red), 7empest 866643.

## Thock (deep, lubed)

- No CC0 recording explicitly labelled "thock" with a foam-modded board was found (the only CC0 "Thock" hit,
  dr19 703351, is a pumpkin being tapped - rejected).
- Used instead: https://freesound.org/people/Reina0613/sounds/709460/ - "Mechanical keyboard typing sounds"
- Author: Reina0613 (2023-11-08). Description: "ikki68 Aurora keyboard that was custom built and the hand-lubed switches
  inside are WS Brown tactile switches. Recorded using a Zoom H8. No licenses to this, feel free to use without credit." Tag: "creamy".
- Licence: CC0 1.0 (licence block) + the author's own "no licenses" statement.
- Raw: raw/thock_reina.mp3 (preview https://cdn.freesound.org/previews/709/709460_13652097-hq.mp3)
- press.mp3: 6.168-6.298 s (130 ms).
- release.mp3: 6.306-6.480 s (174 ms), cleanly isolated. Gain +22.73 dB (quiet recording; noise floor raised to about -50 dBFS).
- Caveat: switches are lubed tactiles in a custom board, not linears; judge by ear whether it reads as "thock".
  Alternative CC0: zrrion 665075 (wax/Krytox-lubed Gateron Yellow linears, vintage Technics board) - raw/thock_zrrion.mp3,
  rejected for now because the typing is too fast to isolate a clean press/release pair.
