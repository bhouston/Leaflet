import {CRS, binaryLog} from './CRS.js';
import {LonLatProjection} from '../projection/LonLatProjection.js';
import {Transformation} from '../../geometry/Transformation.js';

/** @import {LatLng} from '../LatLng.js' */

/**
 * A simple CRS that maps longitude and latitude into `x` and `y` directly. May be used for maps of flat surfaces
 * (e.g. game maps). Note that the `y` axis should still be inverted (going from bottom to top). `distance()` returns
 * simple euclidean distance.
 */
export class SimpleCRS extends CRS {
	static projection = LonLatProjection;
	static transformation = /* @__PURE__ */ new Transformation(1, 0, -1, 0);

	/**
	 * @param {number} zoom
	 * @returns {number}
	 * @requires Number.isFinite(zoom)
	 * @ensures zero: implies(zoom === 0, result === 1)
	 * @ensures positive: result >= 0
	 */
	static scale(zoom) {
		// eslint-disable-next-line prefer-exponentiation-operator -- the verifier knows `Math.pow`
		return Math.pow(2, zoom);
	}

	/**
	 * @param {number} scale
	 * @returns {number}
	 * @requires scale >= 0
	 * @ensures zero: implies(scale === 1, result === 0)
	 * @ensures larger: implies(scale >= 1, result >= 0)
	 * @ensures smaller: implies(scale <= 1, result <= 0)
	 */
	static zoom(scale) {
		return binaryLog(scale);
	}

	/**
	 * @param {{lat: number, lng: number}} latlng1
	 * @param {{lat: number, lng: number}} latlng2
	 * @returns {number}
	 * @requires Number.isFinite(latlng1.lat) && Number.isFinite(latlng1.lng) && Number.isFinite(latlng2.lat) && Number.isFinite(latlng2.lng)
	 * @ensures valid: result >= 0
	 */
	static distance(latlng1, latlng2) {
		const dx = latlng2.lng - latlng1.lng,
		dy = latlng2.lat - latlng1.lat;

		return Math.sqrt(dx * dx + dy * dy);
	}

	static infinite = true;
}
