# The illustrated answer scenes

`art.py` and `art2.py` hold the drawings as SVG, `gen_anim.py` how their parts move, `names.py` the
name each question's scene has in the app. To change a drawing:

1. `python3 -B build.py`, then open http://localhost:8096 in Chrome. It measures every shape, cuts the
   drawing into layers and writes `stageArt.json` here (the page then lists the layers; stop the script).
2. `python3 -B motion.py` writes `src/components/reveal/stageArt.json` and `stageMotion.ts`.

The scenes in `detailed/` use pictures made by Codex; motion, labels, maps, flags and scales are ours:

- `orders.py` says what each picture shows, `codex.py` has the Codex app draw them into `originals/` (not in git),
  `cut.py` trims them into `img/` and writes `sizes.json`.
  `extra.py` then makes the night ship, the wheat tuft and `anchors.json`.
- `scenes.py`, `scenes2.py` and `scenes3.py` put the pictures together with everything that moves, `lib.py` has the brushes, `anim.py` the motions.
- `python3 -B detailed/paint.py` cuts the scenes where something moves, writes the still parts to `assets/stage`
  and `stageImages.ts`; then run `motion.py` as above. The older versions in `art.py` are no longer used.

What a scene does when touched, and its words, are in `src/components/reveal/stages.tsx`. A new scene
also needs its name in the backend's `src/contracts/reveal.ts`.
