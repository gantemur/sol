# Ger sun clock · Гэрийн наран цаг

Status: alpha (v0.8.0).

Sunlight entering a Mongolian ger through the toono (the open crown ring of the
roof) makes a bright patch that travels across the roof poles, wall and floor
during the day. Herders traditionally read the time from it. This tool computes
the patch for any place and time and compares several ways of dividing the day
into the twelve animal hours.

Two versions share one light engine (`engine.js`) and stylesheet:

- **3D** (`index.html`, the default): an interactive 3D ger with shadows of
  the crown, roof flap and posts. Made by Khaschuluu.
- **2D** (`2d/`): the original flat drawings, a plan with the wall unfolded
  around the floor and an azimuthal view from the toono. Made by Ts. Gantumur.

A 2D | 3D switch in the header moves between them, and the language choice is
kept. Plain HTML, CSS and JavaScript with no build step and no libraries; the
folder works when copied on its own. Mongolian by default,
English with the selector or `?lang=en`.

## Use

- The large readout shows the current animal hour in the :40 convention, with
  clock time, date and place. Below the drawing, the time slider moves through
  the day and the day slider through the year (marks at the equinoxes and
  solstices); ▶ plays at the chosen speed (also backwards) and "Now" returns to
  the live clock. The page follows the real time until it is moved by hand.
- The table beside or below the drawing compares four readings of the twelve
  hours. Location (Ulaanbaatar, the 21 aimag centres, a few places abroad,
  or any latitude and longitude), extra lines, ger dimensions and the
  explanation are folded sections.
- Language: MN | EN toggle (also `?lang=en`), remembered as in other Sol tools.

## Drawing

![The crown casts a patterned shadow on the floor behind the right post in the 3D view, Ulaanbaatar, June 21 at 13:55](notes/ger-3d.png)

The sky strip maps azimuth from north through east, south and west back to
north. The dashed curve shows the Sun's daily arc above the horizon. On the
compass, the arrow points from the Sun toward the light patch and follows
the camera as it turns.

Three cameras share the same geometry, lighting and controls for time and place:

- **3D** (default, `?view=3d`): drag horizontally to orbit or vertically to
  tilt. Zoom with the wheel, pinch, or −/+ buttons. With the canvas focused,
  use the arrow keys and −/+. Home or ↺ resets the camera. The near wall and
  rafters fade to reveal the interior. The red threshold marks the door and
  the compass points north. The camera moves independently of the clock and
  door direction. Turn on the fixed sectors to see animal names.
- **From above** (`?view=plan`): a perspective camera above the crown. The
  floor meets the lower edge of the wall, and the wall head and rafters share
  one continuous eave. The roof poles are translucent.
- **From the toono** (`?view=toono`): a 180° equidistant fisheye looking
  down from the centre of the rim. The floor, wall and rafters extend out
  towards the rim. The arched frame is above the camera.

Extra lines, under "Нэмэлт шугам": roof poles (uni, on by default), and, off by
default: part names, the 12 fixed 30° sectors and the following.

- **This day's :40 sectors:** from sunrise to sunset, a line from the centre in
  the direction of the light at each :40 time (sunrise and sunset in orange),
  labelled on the floor.
- **This day's sunrise-based sectors:** daylight split into six equal parts,
  Rabbit beginning at sunrise (green, labelled on the floor). With the time
  fixed and the day slider moving, both kinds of sectors open and close with
  the seasons, for comparison with the fixed sectors.
- **This day's path of the light centre** traces the geometric ray through
  the crown centre, ignoring obstructions for this reference line.
- **Sundial lines** (true solar double-hour boundaries, Horse centred on noon):
  where each hour plane through the toono meets the ger. On the floor they are
  straight lines from the polar-axis foot near the door (dot). They continue up
  the wall and over the uni to the toono. Hours the Sun never reaches at that
  latitude are left out.

## The four hour readouts

1. **:40 convention:** Mouse 23:40–01:40, …, Horse 11:40–13:40 on the selected
   zone's clock, as in Mongolian dictionaries.
2. **True solar double hours:** Horse centred on apparent noon.
3. **Ger direction:** the sector of the 12 fixed 30° sectors in which the Sun
   stands, i.e. opposite the light patch (Sun east, patch west: Rabbit). These
   hours are unequal and seasonal.
4. **From sunrise:** daylight and night each divided into six, Rabbit beginning
   at sunrise and Rooster at sunset (geometric horizon). A hypothesis, not an
   attested convention.

## Model and assumptions

- Ger: flat floor, vertical cylindrical wall of radius R and height `wallH`,
  straight conical roof from the wall head to the toono rim at height `toonoH`.
  An idealized crown has two intersecting arches, an inner hoop and four
  diagonal braces on a shallow paraboloid. The two posts are cylinders. The
  crown proportions are illustrative. For the terminology see sections 3.6–3.9
  of the [draft Mongolian ger timber standard](https://www.mongolchamber.mn/resource/mongolchamber/File/2021/01/22/ty04e2xqg7zvo4nd/Монгол%20гэрийн%20мод%20стандарт%20санал.pdf#page=4).
- Light: `engine.js` traces the aperture outline to bound the area to draw.
  `light.js` clips each camera ray to the ger and its nearest post, then
  checks sunlight at the receiving surface against the frame, flap and posts.
  The cutaway keeps light on the near wall and roof visible. Scattering in
  air is approximated with samples along the visible segment. The stovepipe,
  furnishings and light through the door are omitted.

- Sun: NOAA/Meeus low-precision formulae (about 0.01° in declination, about a
  minute in time). Atmospheric refraction is ignored for the light patch.
- Sundial lines: for a fixed hour angle the patch centre lies in the plane
  through the toono centre that contains the Earth's axis direction, so on the
  floor the equal-hour lines are straight and pass through the point where that
  axis line meets the floor, `toonoH · cot(latitude)` south of the centre.

## Research notes

[notes/](notes/README.md) records what was learned while building the tool: the
:40 convention and longitude, the geometry of the light patch and the sundial
lines, and ger proportions with a proposed "small four" preset.

## References

- Traditional ger time-telling: e.g. descriptions of "гэрийн наран цаг" in Mongolian
  sources (light on the toono for Tiger–Rabbit, uni heads to wall head for
  Dragon–Snake, khoimor at noon for Horse), Buryat and Tuvan ethnography.
- J. Meeus, *Astronomical Algorithms*; NOAA solar calculator equations.
- Standard gnomonics of polar-axis sundials and nodus dials.

## Renaming

The tool name appears in `TOOL` near the top of `app.js` (and its `title`
dictionary entries), in `index.html` (`<title>`, `<h1>` and the analytics
`title`), in `tools.json` and in the Sol homepage card. Changing the folder name
(URL) also needs the analytics path and, for old links, a forwarding page.

## Verification

```sh
node toono/test-toono.cjs
node scripts/check-static.js
node scripts/test-static-check.js
node scripts/test-analytics.cjs
node scripts/test-homepage.cjs
```

## Credits and license

- Light engine, 2D version and research notes: Ts. Gantumur.
- 3D version (`ger3d.js`, `light.js` and the 3D parts of `app.js`, `index.html`,
  `style.css` and the tests): [Khaschuluu](https://github.com/khaschuluu),
  contributed in pull request #113.

MIT, see [LICENSE](LICENSE). Copyright 2026 Tsogtgerel Gantumur and 2026
Khaschuluu.
