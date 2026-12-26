# Skrch · Back to Wuling

[Explore the lake](https://tillerion.github.io/WulingWebsite/) · [Building Wuling](https://tillerion.github.io/WulingWebsite/#notes/wuling) · [Profile](https://tillerion.github.io/WulingWebsite/#profile) · [简体中文](README.md)

![A patrol boat on the lake below Wuling](images/home.webp)

In Arknights: Endfield I like to follow the water to the old dam and look back at the city. I built this personal site to keep that view close. Wait for the boat or click the distant tower to fly across the lake and orbit the jade dragon.

## Explore

Click the ring to open the dial. Drag the rim, scroll or use the arrow keys to select a section. Click the center to enter and press Esc to go back. The links on the left take you straight to the content.

| [Projects](https://tillerion.github.io/WulingWebsite/#projects/exam/0) | [Notes](https://tillerion.github.io/WulingWebsite/#notes) | [Photos](https://tillerion.github.io/WulingWebsite/#photos) |
| --- | --- | --- |
| ![Project desk](images/projects.webp) | ![Reading room](images/notes.webp) | ![Viewfinder](images/photos.webp) |
| ExamNotebook and Code Palette | Making software and building Wuling | Four travel albums |

Open the pass from the avatar for updates, bookmarks and game IDs. Music starts on request. Settings include separate audio controls and reduced motion.

<details>
<summary>Dial, city, tower and pass</summary>

![Dial](images/wheel.webp)
![City](images/city.webp)
![Tower](images/dragon.webp)
![Profile](images/pass.webp)

</details>

## Run locally

Run `python -m http.server 8000 --bind 127.0.0.1` at the repository root and open [localhost](http://127.0.0.1:8000/) in a desktop browser with WebGL. No build step is required.

- The [catalog](content/catalog.js) contains published items, media references, the profile and the playlist. Redeploy the static site after edits.
- The [lake](src/home.js) combines Blender renders with WebGL. The [city tour](src/journey.js) loads the flight video and Three.js tower on demand.
- After editing visitor scripts or styles, run `node tests/version-assets.mjs --write` with Node.js 22 or later to refresh references in the home page. Album content changes alone need no refresh.
- Run `node --test tests/catalog.test.mjs tests/warm.test.mjs` to check content references, asset versions and background loading.

## Credits

An unofficial fan project inspired by [YHMX](https://yhmx6.github.io/YHMX/). Game screenshots are from Arknights: Endfield. Music and cover art come from MSR soundtrack releases. The player lists the artists. All game, artwork and music rights remain with their respective owners.

Licenses for [Three.js](assets/world/LICENSES.txt), [Outfit](assets/ui/OFL.txt), [Lucide](src/lib/lucide-LICENSE.txt), [markdown-it](src/lib/markdown-it-LICENSE.txt) and [highlight.js](src/lib/LICENSE) are included.
