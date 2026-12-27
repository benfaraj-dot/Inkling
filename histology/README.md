# Histology Tools

Six study trainers for histology, built from two slide sets: a handbook of epithelial, glandular and connective tissues with blood cells, and a deck on staining.

**Open it:** https://benfaraj-dot.github.io/Inkling/histology/

| Trainer | What it asks |
| --- | --- |
| Tissue atlas | Name the tissue, gland or cell from its picture, or find the picture from a name |
| Look alikes | Tell two similar slides apart |
| Slide labels | Name the covered labels |
| Sites and functions | Match a feature, a location or a job to its tissue |
| Stain atlas | Dyes, targets, colors and methods |
| Put in order | Protocols, epidermis layers and the cell cycle |

Each trainer opens on its notes. **Learn** corrects at once and brings misses back. **Test** is timed and saves the corrections for the end. Progress stays in the browser it was made in.

## Changing it

There is no build step. Edit a file, commit, and GitHub Pages updates in a minute or two.

| File | Holds |
| --- | --- |
| `js/data.js` | All study content: tissues, look alikes, labels, stains, questions |
| `js/quiz.js` | Builds questions, checks answers, schedules reviews, search |
| `js/app.js` | Pages, rounds and controls |
| `js/motion.js`, `js/viewer.js` | Movement, swiping and the zoom viewer |
| `css/style.css` | All styling |
| `sw.js` | Offline copy. Raise `VERSION` after changing pictures or fonts |

To run it on a computer: `python3 -m http.server` in this folder, then open `http://localhost:8000`.

## Credits

Set in Latin Modern (GUST Font License). The slide pictures belong to their original owners and are here for personal study.
