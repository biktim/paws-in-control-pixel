# Paws in Control — Blender

> English translation of [`blender/README.md`](../../blender/README.md).

The script in the `blender/` folder builds the 3D model of the office **from scratch with Blender's own tools**. It downloads nothing and does not connect to the internet.

| What is built | Contents |
| --- | --- |
| **Maquette** | The mandala office: rooms (with colored floors and names), walls, desks, the yin-yang garden, the walking ring, four paths, 640 trees, 360 bushes, 16 lanterns, 8 benches |
| **Trees** | The 6 species in the office side by side: olive, cypress, stone pine, round tree, cherry blossom, palm |
| **Cast** | 29 character figures with their clothes, names and roles |

Each one lives in its own collection ("Paws in Control — Maket", "— Ağaçlar", "— Kadro"). If you run the script again, only these collections are rebuilt; your own objects are not touched.

## 1. With Blender open (the easiest)

1. Open Blender (3.6 or newer; 4.x or 5.x recommended).
2. Switch to the **Scripting** tab at the top.
3. **Open** → `agent_ofis_blender.py` → **▶ Run Script**.
4. A few seconds later the maquette, the tree set and the cast are in the scene.

## 2. From the command line (without opening a window)

```bash
# build everything and save it as .glb
blender -b -P agent_ofis_blender.py -- --glb agent-ofis.glb

# maquette only, as a one-piece STL for 3D printing (diameter ≈ 200 mm)
blender -b -P agent_ofis_blender.py -- --maket --stl agent-ofis-maket.stl

# cast only, with a preview image
blender -b -P agent_ofis_blender.py -- --kadro --render kadro.png

# keep it as .blend
blender -b -P agent_ofis_blender.py -- --blend agent-ofis.blend
```

| Option | What it does |
| --- | --- |
| `--maket` / `--agaclar` / `--kadro` | Builds only the maquette / the trees / the cast (all three if none is given) |
| `--glb file.glb` | Saves what was built as `.glb` (Blender, Unity, Unreal, web) |
| `--stl file.stl` | Makes the maquette a single printable piece: walls get thicker, text and small decorations are left out |
| `--cap 200` | STL diameter, in millimetres |
| `--render file.png` | Takes a preview with Cycles (CPU) |
| `--blend file.blend` | Saves as `.blend` |

## 3. Getting a .glb from the office itself

In the 3D office, the right-hand panel has a **📦 Export 3D (.glb)** button. It downloads the office as it is at that moment (rooms, all furniture, trees, figures, cats, dogs) as a single `.glb` file. The file is prepared in the browser and is saved straight to this computer. In Blender it opens with **File → Import → glTF 2.0**.

| | Script (`agent_ofis_blender.py`) | .glb from the office |
| --- | --- | --- |
| Detail | A plain maquette, clean geometry | Every item in the office, one to one |
| Editing | Easy: few, tidy objects | Many objects (≈15,000 nodes) |
| 3D printing | Yes (`--stl`) | No |
| Size | A few MB | ≈ 20 MB |

## Notes

- The figures are original figures **inspired by** the characters; there are no costumes and no likenesses.
- The script carries, inside itself, the data generated from the layout of the 3D office. If rooms or the team change in the office, it is updated with the new release.
- The script was run end to end not in real Blender but in a test environment that imitates the Blender API, and the resulting model was checked visually. If you see an error message in Blender, please report its text as it is.
