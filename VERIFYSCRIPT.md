# VerifyScript contracts

This branch adds [VerifyScript](https://verifyscript.org) contracts to the geometry, projection, tile, zoom and animation calculations of Leaflet.

```sh
npm run verify
```

The check verifies 67 functions with no diagnostics. It takes about ten minutes.

VerifyScript cannot check the methods of most Leaflet classes, because their constructors return an existing object or read inherited options. The branch therefore moves calculations into small functions in the same file. The public methods use them. For example, `Bounds.contains` and `LatLngBounds.contains` both use `rangeContains`.

The contracts cover:

- points, bounds, transformations, line clipping and the area of polygons
- distances, the scale and zoom conversions of the coordinate systems, and the wrapping of longitudes
- the tiles that cover a range of pixels, tile zoom levels, subdomains and the stacking order of levels
- the zoom that fits bounds, the offset that keeps a view inside its limits, and pan and flight durations
- the arithmetic of popups, overlays, icons, markers, the scale control, wheel and pinch zoom

`@numeric int` marks a function whose contract covers whole pixels or tiles only.

A `@requires` clause that names an unusual limit, such as `duration !== 0`, marks input for which the code does not keep its promise.
