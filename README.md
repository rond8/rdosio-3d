# RDOSIO 3D

A friendly, green 3D modeling and scene editor that runs entirely in your browser. No build step, no sign-up.

Live at https://3d.rdosio.shop

## Features

- 23 one-click shapes: Cube, Rounded cube, Sphere, Cylinder, Cone, Torus, Plane, Capsule, Pyramid, Icosphere, Diamond, Dodecahedron, Torus knot, Spring, Stairs, Arrow, Gear, Dome, Pipe, Cross, Star, Heart and Ramp
- Shape settings: sliders for roundness, smoothness, sides, teeth, coils, steps, wall thickness and more
- Transform shape: twist, bend, taper, wave and puff-to-ball sliders on any shape, plus "Change into" to turn it into another shape while keeping its color and place
- Lattice modifier: wrap any shape in a 2, 3 or 4 point cage and drag the yellow dots to bend it like clay
- Bezier curve: a smooth tube you shape by dragging green points, with thickness, corners, pointed ends, closed loop, and add or remove points
- Engineering: choose units (mm, cm, m, inch), type exact width, depth and height, see volume, surface area, mass (16 material densities or your own) and center of mass, show dimension labels, drop to floor and center on origin
- Measure tool: click two points (with snap to corners) for the distance and the X, Y and Z parts
- Build: a Build panel with walls (plain, with a door opening, with a window opening), floor, column, stairs, gable and hip roofs, fence, door, window, tree, table, chair, bed and sofa, plus ready-made Room and House you can Separate and edit
- Draw walls: click corners on the ground to draw walls with set height and thickness, snap to a grid, hold Shift for straight angles, type an exact length, click the first corner again to close the room and add a floor
- Copy up one level for multi-storey buildings, footprint area in Engineering, and Concrete, Plaster and Roof tile looks
- Section cut: slice the whole scene open along X, Y or Z to see inside
- Set your own move, rotate and scale snap steps; STL files are saved in millimeters using your unit
- Click to select, then Move, Rotate or Scale with on-screen gizmos or typed values
- Snap to grid, World or Local axes, keep-proportions scaling, Drop to floor, Reset
- Look presets (Matte, Plastic, Metal, Gold, Chrome, Glass, Glow), color swatches, opacity, glow, wireframe
- Sun and ambient light, soft shadows, reflections, background colors, dark and light theme
- Front, Side, Top and 3D view buttons, perspective and orthographic cameras
- Import GLB, GLTF, OBJ and STL (or drop a file on the scene); export GLB, OBJ and STL
- Render picture as PNG at 1x, 2x or 3x, with optional transparent background
- Save and open scene files, browser save slot, and automatic session restore
- 3D text (any words, size, thickness), lamps and spotlights with color, brightness and shadows, and textures: 16 built-in ones (checker, stripes, dots, tiles, bricks, wood, marble, concrete, grass, sand, brushed metal, fabric, carbon fiber, camo, water, rust) or your own image, with tiling and bumpiness
- Tools: flip, mirror copy, make copies in a line or a circle, align and space picked objects evenly, move picked objects together
- Cameras and video: add a Camera, Look through it (pick 16:9, 9:16, square and more), Render or Record from it, and animate it with keys. Add a Video screen from any MP4 or WebM that plays on a plane and follows the timeline
- Stick objects together: Shift+drag a box, Ctrl+A, Shift+click or Pick more to choose several, Join (Ctrl+G) makes them one object that moves, turns and animates as one; Separate (Ctrl+Shift+G) splits it again
- 3D animation: press Animate for a timeline. Add keys for position, rotation, scale, color and opacity (or let Auto-key do it), scrub, play, loop, drag keys to retime, choose Smooth, Linear, Step or Curve (smoothest through many keys) motion
- Animation effects: one click adds Spin, Bounce, Float, Swing, Orbit, Flip, Drop and bounce, Fade in or out, Rise up, Pop in, Shrink away, Blink, Pulse, Heartbeat, Jelly wobble, Shake or Rainbow colors to the selected object, plus Camera orbit and Camera move in for cameras
- Clear and reset: Clear animation (selected or all), Reset look, Reset world, Reset view, plus New scene
- Lock objects with the padlock in the list so they cannot be moved or picked by accident
- World: gradient sky, fog and a solid ground plane
- Record the animation as a WebM video, or export an animated GLB (moves, spins and scales) for other 3D tools
- Undo and redo, rename and hide objects in the list, first-run guide

Move around freely: right-drag or middle-drag to move the view, scroll to zoom toward the pointer, double-click to travel to a spot, or press the arrow keys (with nothing selected). The grid and shadows follow you.

## Shortcuts

| Key | Action |
| --- | --- |
| G or W | Move |
| R or E | Rotate |
| S | Scale |
| Q | Select tool |
| X or Delete | Delete |
| Shift+D | Duplicate |
| Arrow keys, PgUp, PgDn | Nudge (Shift for bigger steps) |
| 1 / 3 / 7 / 0 | Front / Side / Top / 3D view |
| 5 | Perspective or orthographic |
| N | Open or close the animation timeline |
| Space | Play or pause |
| K | Add key |
| , and . | Previous and next frame |
| Home / End | Jump to start or end |
| Ctrl+Z / Ctrl+Shift+Z | Undo / Redo |
| Ctrl+S | Save scene file |
| F | Frame selected |
| ? | Help |
| Esc | Deselect |

## Run locally

Serve the folder with any static server, for example `python3 -m http.server`, then open http://localhost:8000. Three.js loads from the jsDelivr CDN.

## Deploy

GitHub Pages, branch `main`, folder `/ (root)`. The `CNAME` file sets the custom domain `3d.rdosio.shop`.
