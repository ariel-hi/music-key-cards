# Key signature finder

A small tool for preparing a music lesson or checking a practice note. Choose a major key, a relative minor or the number of sharps or flats. All three selectors address the same set of 15 signatures.

[Open the finder on CopySprig](https://copysprig.com/music-symbols/#key-cards) · [Get the offline HTML file](https://github.com/ariel-hi/music-key-cards/releases/download/v1.1.0/index.html)

The same three flats appear in E♭ major and C minor. I’m Ariel from CopySprig. In the practice deck you can try naming both keys before revealing the scales.

![Two views of the finder. Three flats give E-flat major and C natural minor. The five-sharp practice card reveals B major and G-sharp natural minor.](./key-signatures.jpg)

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
