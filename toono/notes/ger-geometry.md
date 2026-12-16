# Ger dimensions

## What the tool uses now

The presets in `engine.js`, shared by the 2D and 3D versions, are rough
estimates made when the tool was written, not taken from a source. They
are under review (see below).

| Preset | Floor diameter | Wall | Toono height | Toono diameter | Uni |
| --- | --- | --- | --- | --- | --- |
| 4 khana | 4.6 m | 1.45 m | 2.3 m | 1.2 m | 60 |
| 5 khana | 5.4 m | 1.5 m | 2.45 m | 1.3 m | 81 |
| 6 khana | 6.2 m | 1.55 m | 2.6 m | 1.4 m | 96 |

Only the floor radius, wall height, toono height and toono diameter affect
the light. The uni count is used only for drawing.

## What the sources say

**Draft Mongolian ger timber standard** («Монгол гэрийн мод стандарт
санал», Mongolian National Chamber of Commerce and Industry, 2021), Table 1.
Values as extracted from the PDF, in mm (the table is labelled cm). To be
verified against the document.

| | 3–4 khana | 5 khana | 6 khana | 8+ khana |
| --- | --- | --- | --- | --- |
| Toono diameter | 1250 | 1400 | 1500 | 1600 |
| Floor diameter | 5300 | 6200 | 6600 | 6800 |
| Uni length | 2000 | 2300 | 2450 | 2600 |
| Column height | 2200 | 2350 | 2500 | 2550 |

The standard gives a four-stave door of 1450 × 1050 mm and notes that the
5-khana door height may equal the toono diameter. It gives no wall height
or toono height by size.

**Other sources for a five-khana ger:**

| Source | Floor | Toono | Height | Wall or door |
| --- | --- | --- | --- | --- |
| Draft standard | 6.2 m | 1.4 m | column 2.35 m | door 1.45 m |
| Badarch 2017, Fig. 1 | 6.2 m | 1.56 m | crown top 2.72 m | 1.55 m |
| mongoliabusiness.mn | 6.1 m | 1.5 m | column 2.36 m | 1.5 m |
| Mauvieux et al. 2014, after Couchaux 2011 | 5.8 m | — | maximum 2.30 m | minimum 1.50 m |

The same manufacturer lists a 4-khana ger at 4.9 m with a 1.4 m toono and
64 uni, and 6-khana gers at 6.5 m or 7.3 m (two pages differ) with a 1.8 m
toono. Mauvieux et al. give 81 uni for a five-khana ger.

**Conclusions.**

- A five-khana ger is about 6.1–6.2 m across, with a toono of 1.4–1.56 m.
  The tool's 5-khana preset is too narrow.
- Heights differ: a column of about 2.35 m in the standard and the
  manufacturer's list, a crown top of 2.72 m in Badarch.
- Which surface the light falls on depends only on proportions. The patch
  leaves the floor for the wall below a solar altitude of 42° in the tool's
  preset, 41° in Badarch's ger and about 37° with the standard's
  proportions. It leaves the wall for the uni below about 19°, 20° and 16°.

## A traditional rule of proportions

A 2010 post on the Ари-Мгл blog takes the toono diameter D as the unit and
gives: the door equals the toono diameter, the column is 1.5 times the door
height, the floor diameter is 4D, the uni is three toono radii (1.5D), and
each khana has 14–16 heads. It names the "small four" (four khana of 14
heads, 60 uni) as the ger that matches the sun clock exactly.

- Read as "door width = D", the rules do not fit together: the floor and
  column already fix the roof, and a uni of 1.5D would leave it almost flat.
  Real doors are also narrower than the toono.
- Read as "door height = D", as the draft standard's footnote suggests, the
  rules fit with an ordinary toono ring (about 0.09D, 13 cm for D = 1.5 m)
  and a roof slope of about 20°. With D = 1.5 m they give floor 6.0 m,
  column 2.25 m and uni 2.25 m, within about 4% of the standard's 5-khana
  values. This reading is an interpretation.

## The uni count

- With 60 evenly spaced uni, each animal sector of 30° holds 5 uni, and one
  uni corresponds to 24 minutes in the fixed sectors, the same as the Indian
  and Tibetan time unit (ghaṭikā, chu tshod).
- A door of width D in a floor of 4D spans 2·arcsin(1/4) ≈ 29° of the ring,
  about one sector. Four khana of 14 heads give 56 uni, and about 4 over the
  door make 60. This suggests each khana keeps all its heads at the joins,
  but practice has not been checked.

## References

- Draft Mongolian ger timber standard (2021):
  <https://www.mongolchamber.mn/resource/mongolchamber/File/2021/01/22/ty04e2xqg7zvo4nd/Монгол%20гэрийн%20мод%20стандарт%20санал.pdf>.
- A. Badarch, "An elementary thermal analysis of a Mongolian Ger by the
  lattice Boltzmann method", *13th International Conference of Technology
  and Innovation "Khureltogoot-2017"*, pp. 88–91. Cites P. Dorj, *Design of
  small geothermal heating systems and power generators for rural consumers
  in Mongolia*, United Nations University (2001), for ger sizes.
- B. Mauvieux, A. Reinberg, Y. Touitou, *Chronobiology International* 31
  (2014) 151–156: <https://doi.org/10.3109/07420528.2014.874801>. Cites
  D. Couchaux, *Habitats nomades* (2011), and D. Maidar (1980) on ger
  architecture.
- mongoliabusiness.mn ger specifications:
  [4 khana](https://mongoliabusiness.mn/?p=3464),
  [5 khana](https://mongoliabusiness.mn/?p=3407),
  [6 khana](https://mongoliabusiness.mn/?p=3460),
  [overview](https://mongoliabusiness.mn/buy-mongolian-yurt/).
- Ари-Мгл blog, September 2010:
  <https://arimgl.blogspot.com/2010/09/blog-post_08.html>.
