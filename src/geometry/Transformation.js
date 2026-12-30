import {Point} from './Point.js';

/**
 * Represents an affine transformation: a set of coefficients `a`, `b`, `c`, `d` for transforming a point of a
 * form `(x, y)` into `(a*x + b, c*y + d)` and doing the reverse. Used by Leaflet in its projections code.
 *
 * @example
 * ```js
 * const transformation = new Transformation(2, 5, -1, 10),
 * 	p = new Point(1, 2),
 * 	p2 = transformation.transform(p), //  new Point(7, 8)
 * 	p3 = transformation.untransform(p2); //  new Point(1, 2)
 * ```
 */
export class Transformation {
	/**
	 * Instantiates a Transformation object with the given coefficients.
	 * @overload
	 * @param {number} a
	 * @param {number} b
	 * @param {number} c
	 * @param {number} d
	 */
	/**
	 * Expects an coefficients array of the form `[a: Number, b: Number, c: Number, d: Number]`.
	 * @overload
	 * @param {[number, number, number, number]} coefficients
	 */
	/**
	 * @param {number | [number, number, number, number]} a
	 * @param {number} [b]
	 * @param {number} [c]
	 * @param {number} [d]
	 */
	constructor(a, b, c, d) {
		if (Array.isArray(a)) { [a, b, c, d] = a; }
		this._a = a;
		this._b = /** @type {number} */ (b);
		this._c = /** @type {number} */ (c);
		this._d = /** @type {number} */ (d);
	}

	/**
	 * Returns a transformed point, optionally multiplied by the given
	 * scale. Only accepts actual `Point` instances, not arrays.
	 * @param {Point} point
	 * @param {number} [scale]
	 */
	transform(point, scale) {
		return this._transform(point.clone(), scale);
	}

	// destructive transform (faster)
	/**
	 * @param {Point} point
	 * @param {number} [scale]
	 */
	_transform(point, scale) {
		point.x = transformCoord(point.x, this._a, this._b, scale ?? 1);
		point.y = transformCoord(point.y, this._c, this._d, scale ?? 1);
		return point;
	}

	/**
	 * Returns the reverse transformation of the given point, optionally divided
	 * by the given scale. Only accepts actual `Point` instances, not arrays.
	 * @param {Point} point
	 * @param {number} [scale]
	 */
	untransform(point, scale) {
		return new Point(
			untransformCoord(point.x, this._a, this._b, scale ?? 1),
			untransformCoord(point.y, this._c, this._d, scale ?? 1));
	}
}

/**
 * @param {number} value
 * @param {number} factor
 * @param {number} offset
 * @param {number} scale
 * @returns {number}
 * @requires scale !== 0 && !Number.isNaN(scale)
 * @ensures scaled: Object.is(result, scale * (factor * value + offset))
 */
function transformCoord(value, factor, offset, scale) {
	return (scale || 1) * (factor * value + offset);
}

/**
 * @param {number} value
 * @param {number} factor
 * @param {number} offset
 * @param {number} scale
 * @returns {number}
 * @requires scale !== 0 && !Number.isNaN(scale)
 * @ensures reverse: Object.is(result, (value / scale - offset) / factor)
 */
function untransformCoord(value, factor, offset, scale) {
	return (value / (scale || 1) - offset) / factor;
}
