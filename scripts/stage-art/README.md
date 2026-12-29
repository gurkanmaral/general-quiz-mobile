# The illustrated answer scenes

`art.py` and `art2.py` hold the drawings as SVG, `gen_anim.py` how their parts move, `names.py` the
name each question's scene has in the app. To change a drawing:

1. `python3 -B build.py`, then open http://localhost:8096 in Chrome. It measures every shape, cuts the
   drawing into layers and writes `stageArt.json` here (the page then lists the layers; stop the script).
2. `python3 -B motion.py` writes `src/components/reveal/stageArt.json` and `stageMotion.ts`.

What a scene does when touched, and its words, are in `src/components/reveal/stages.tsx`. A new scene
also needs its name in the backend's `src/contracts/reveal.ts`.
