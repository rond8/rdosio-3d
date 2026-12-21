# RDOSIO 3D

A lightweight, Blender-inspired 3D modeling and scene editor that runs entirely in the browser. No build step.

Live at https://3d.rdosio.shop

## Features

- Add Cube, Sphere, Cylinder, Cone, Torus and Plane
- Click to select in the viewport or the outliner
- Move, rotate and scale with on-screen gizmos or the properties panel
- Color, roughness, metalness and wireframe per object
- Directional and ambient light controls, soft shadows, perspective and orthographic cameras
- Import GLB, GLTF and OBJ, export GLB
- Save and load scene JSON, or keep a scene in browser storage
- Render Snapshot downloads the viewport as a PNG
- Undo and redo

## Shortcuts

| Key | Action |
| --- | --- |
| G or W | Move |
| R or E | Rotate |
| S | Scale |
| Q | Select tool |
| X or Delete | Delete |
| Shift+D | Duplicate |
| Ctrl+Z / Ctrl+Shift+Z | Undo / Redo |
| Ctrl+S | Save scene JSON |
| F | Frame selected |
| Esc | Deselect |

## Run locally

Serve the folder with any static server, for example `python3 -m http.server`, then open http://localhost:8000. Three.js loads from the jsDelivr CDN.

## Deploy

GitHub Pages, branch `main`, folder `/ (root)`. The `CNAME` file sets the custom domain `3d.rdosio.shop`.
