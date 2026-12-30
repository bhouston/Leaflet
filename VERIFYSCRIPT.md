# VerifyScript contracts

This branch adds [VerifyScript](https://verifyscript.org) contracts to the geometry, projection, tile, zoom and animation calculations of Leaflet.

```sh
npx verifyscript@0.0.22 check --isolated \
  src/control/LayersControl.js \
  src/control/ScaleControl.js \
  src/core/Util.js \
  src/dom/DomEvent.js \
  src/dom/DomUtil.js \
  src/dom/PosAnimation.js \
  src/geo/LatLng.js \
  src/geo/crs/CRS.js \
  src/geo/crs/ProjectedCRS.js \
  src/geo/crs/SimpleCRS.js \
  src/geo/projection/SphericalMercatorProjection.js \
  src/geometry/Bounds.js \
  src/geometry/LineUtil.js \
  src/geometry/Point.js \
  src/geometry/PolyUtil.js \
  src/geometry/Transformation.js \
  src/layer/DivOverlay.js \
  src/layer/ImageOverlay.js \
  src/layer/Popup.js \
  src/layer/marker/Icon.js \
  src/layer/marker/Marker.Drag.js \
  src/layer/tile/GridLayer.js \
  src/layer/tile/TileLayer.js \
  src/layer/vector/CircleMarker.js \
  src/layer/vector/Path.js \
  src/layer/vector/Polygon.js \
  src/layer/vector/Renderer.js \
  src/layer/vector/SVG.js \
  src/map/Map.js \
  src/map/handler/DragHandler.js \
  src/map/handler/PinchZoomHandler.js \
  src/map/handler/ScrollWheelZoomHandler.js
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
