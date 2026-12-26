# Justin S Sharon, one lap

My portfolio as a 3D race lap. Scroll to put on the helmet and get in the car, then hold the mouse to drive. Each garage in the pit lane is a job or project. After that come my certificates, skills, recognition and contact details.

There is also a plain reading version: open **Let's talk**, then **Read the portfolio as a page**.

## Run it
Serve the folder with any web server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000

## Files
| File | What it is |
|---|---|
| `index.html` | Page and styles |
| `src/words.js` | Every word on the page |
| `src/app.js` | The 3D scenes and the drive, built with Three.js |
| `lap.min.js` | The built version the page loads |
| `open.bin`, `driver.bin`, `world.bin` | 3D models |
| `*.mp4`, `p_*.jpg` | Project recordings and their posters |

## Host it on Netlify
Connect this repository. Leave the build command empty and set the publish directory to `.`

## Code

`lap.min.js` is built from `src/app.js` (with three.js 0.170 and `src/words.js` bundled in) using esbuild. The opening scene loads from `open.bin` and `driver.bin`; the track follows from `world.bin` while the opening is on screen.
