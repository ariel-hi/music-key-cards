# Key signature finder

A small tool for preparing a music lesson or checking a practice note. Choose a major key, a relative minor or the number of sharps or flats. All three selectors address the same set of 15 signatures.

[Open the finder on CopySprig](https://copysprig.com/music-symbols/#key-cards) · [Get the offline HTML file](https://github.com/ariel-hi/music-key-cards/releases/download/v1.1.0/index.html)

The same three flats appear in E♭ major and C minor. I’m Ariel from CopySprig. In the practice deck you can try naming both keys before revealing the scales.

![Two views of the finder. Three flats give E-flat major and C natural minor. The five-sharp practice card reveals B major and G-sharp natural minor.](./key-signatures.jpg)

## Give a student one question

I made these three warm-ups for the [online finder](https://copysprig.com/music-symbols/#key-cards). Each opens on a treble staff with the scales hidden. Send just the question link, or pick the same signature in the offline file and cover the answers.

| Ask before revealing the scales | Check together |
| --- | --- |
| [Which major and natural minor scales use only white keys?](https://copysprig.com/music-symbols/#quiz-none) | [C major and A natural minor](https://copysprig.com/music-symbols/#key-none) |
| [Does the sharp on the top line affect the F in the bottom space?](https://copysprig.com/music-symbols/#quiz-1-sharp) | [Yes. Find F♯ in G major and E natural minor.](https://copysprig.com/music-symbols/#key-1-sharp) |
| [Four flats. Which note is the sixth step of the major scale?](https://copysprig.com/music-symbols/#quiz-4-flats) | [F. Start there to turn A♭ major into F natural minor.](https://copysprig.com/music-symbols/#key-4-flats) |

For a different pair, pick a signature online. **Copy quiz link** hides the answer and **Copy key link** shows it. The offline file works without these links.

## Try it

Pick **3 flats**. You can copy a single line or the full card.

```text
3 flats · B♭ E♭ A♭
E♭ major · E♭ F G A♭ B♭ C D E♭
C natural minor · C D E♭ F G A♭ B♭ C
```

The first row follows signature order. The other lines run from tonic to octave. The minor line uses natural minor. For example, a raised leading tone in harmonic minor would be written separately.

## Practice from memory

Choose **Practice 15 signatures**. If you see three flats, try naming both keys before you press **Reveal answer**. Compare your answer with the two scales. Each round covers all 15 signatures once. Press **Shuffle again** for a different order, or **Back to finder** to restore your original key.

## Run locally

Save index.html and open it in a browser. All the code and styles are in that single file. No server, internet connection, libraries, account, analytics or browser storage required. If the browser blocks clipboard writing, the requested text appears selected for manual copying.

Run `node --test test.mjs` with Node.js 20 or later to check all signatures, scale spellings, practice rounds and copy behavior. The tests use no packages.

Made by [CopySprig](https://copysprig.com/music-symbols/) at Edamame Makers with AI assistance. The MIT license covers the files here. CopySprig's separate site and branding are outside this repository.
