# The illustrated answer scenes

`art.py` and `art2.py` hold the drawings as SVG, `gen_anim.py` how their parts move, `names.py` the
name each question's scene has in the app. To change a drawing:

1. `python3 -B build.py`, then open http://localhost:8096 in Chrome. It measures every shape, cuts the
   drawing into layers and writes `stageArt.json` here (the page then lists the layers; stop the script).
2. `python3 -B motion.py` writes `src/components/reveal/stageArt.json` and `stageMotion.ts`.

The thirteen scenes in `detailed/` are painted: `lib.py` has the brushes, `anim.py` the motions and each other file
one scene. `python3 -B detailed/paint.py` cuts them where something moves, writes the still parts to `assets/stage`
and `stageImages.ts`; then run `motion.py` as above. Their older versions in `art.py` are no longer used.

What a scene does when touched, and its words, are in `src/components/reveal/stages.tsx`. A new scene
also needs its name in the backend's `src/contracts/reveal.ts`.
