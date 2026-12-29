# Green University of Bangladesh (GUB) in 3D

An interactive 3D web model of the **Green University of Bangladesh** permanent campus at **Purbachal American City, Kanchan, Rupganj, Narayanganj**. Built with pure procedural Three.js inspired by the architecture and UI of [`UIU-3D`](https://github.com/jahidulislam42001/UIU-3D).

Runs directly in any modern browser on desktop or mobile — zero build step required.

## Features

- **Orbit & Zoom**: Drag to rotate, pinch or scroll to zoom.
- **8 Curated Camera Views**: Main field, From the air, GUB sign, Brick wing J, Marble steps, Garden plaza, Topiary GUB, and Main gate.
- **Time of Day**: Switch smoothly between **Morning**, **Afternoon**, **Sunset**, and **Night**. At night, interior windows, rooftop signs, marble step LEDs, street lamps, and palm uplights glow warmly.
- **Guided Tour**: Flies smoothly across all 8 views.
- **Walk Mode**: Explore on foot with **W A S D / Arrow keys** (or the on-screen touch joystick on mobile) with collision boundaries.
- **Place Names**: Toggle floating 3D landmark labels.
- **Dynamic Life**: Parallax 3D interior room shader behind glass curtain walls, swaying palm trees, animated GUB buses & cars on Purbachal Avenue, and walking students.

## What's in the Model

- **Main Academic Building (Block A)**: 6-storey exposed board-formed concrete & glass curtain-wall building, huge cantilevered flat roof on tall circular columns, cascading hanging vines, vertical side slits with the white **Green University** logo billboard, glowing rooftop **GREEN UNIVERSITY / GUB** sign, rooftop mast, AC units, and ground colonnade banner.
- **Red Brick Academic Wings (Building J & K)**: Curved-corner terracotta brick blocks, perforated brick jali ventilation screens, bamboo groves, green building plaques, and grey stone-paved walkways.
- **Grand White Marble Steps**: Stepped terrace plaza with warm night strip lights.
- **Curved Landscaped Garden Plaza**: Multi-level curved white concrete retaining walls, stone steps, flower beds (pink/orange/yellow), seating nooks, boulder feature, canopy trees, and twin palms.
- **Topiary `GUB` Hedge Sign**: Iconic raised white-bordered green hedge letters on the front lawn.
- **Campus Grounds & Surroundings**: Striped green football/cricket field with goalposts, royal palm rows in circular hedge planters with night uplights, main entrance gate, reflecting pond, under-construction expansion wing, Purbachal American City road & distant buildings.

## Run Locally

```bash
python -m http.server 8000 -d docs
```

Then open http://localhost:8000 in your browser.

## Deploy

The `docs/` folder has no build step — deploy it directly to **Vercel**, **Netlify**, or **GitHub Pages**.

---

*Independent fan-made 3D model. Not an official product of Green University of Bangladesh.*
