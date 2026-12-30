import {Point} from './Point.js';

/** @import {PointExpression, PointTuple} from './Point.js' */

/** @typedef {PointTuple[]} BoundsLiteral */

/**
 * A `Bounds`, or an array of the points it should contain (usually two opposite corners).
 * @typedef {Bounds | PointExpression[]} BoundsExpression
 */

/**
 * Represents a rectangular area in pixel coordinates.
 *
 * @example
 * ```js
 * const p1 = new Point(10, 10),
 * p2 = new Point(40, 60),
 * bounds = new Bounds(p1, p2);
 * ```
 *
 * All Leaflet methods that accept `Bounds` objects also accept them in a simple Array form (unless noted
 * otherwise), so the bounds example above can be passed like this:
 *
 * ```js
 * otherBounds.intersects([[10, 10], [40, 60]]);
 * ```
 *
 * Note that `Bounds` does not inherit from Leaflet's `Class` object, which means new classes can't inherit from it,
 * and new methods can't be added to it with the `include` function.
 */
export class Bounds {
	/**
	 * Creates a Bounds object from two corners coordinate pairs.
	 * @overload
	 * @param {PointExpression} corner1
	 * @param {PointExpression} corner2
	 */
	/**
	 * Creates a Bounds object from the given array of points.
	 * @overload
	 * @param {BoundsExpression} points
	 */
	/**
	 * Creates an empty Bounds object, to be filled with [`extend`](#bounds-extend).
	 * @overload
	 */
	/**
	 * @param {any} [a]
	 * @param {PointExpression} [b]
	 */
	constructor(a, b) {
		if (!a) { return; }

		if (a instanceof Bounds) {
			// We can use the same object, no need to clone it
			// eslint-disable-next-line no-constructor-return
			return a;
		}

		const points = b ? [a, b] : a;
		for (const point of points) {
			this.extend(point);
		}
	}

	/**
	 * Extends the bounds to contain the given point or bounds.
	 * @param {PointExpression | BoundsExpression} obj
	 */
	extend(obj) {
		let min2, max2;
		if (!obj) { return this; }

		if (isPointExpression(obj)) {
			min2 = max2 = new Point(obj);
		} else {
			({min: min2, max: max2} = new Bounds(obj));
			if (!min2) { return this; }
		}

		if (!this.min) {
			/**
			 * The top left corner of the rectangle.
			 * @type {Point}
			 */
			this.min = min2.clone();
			/**
			 * The bottom right corner of the rectangle.
			 * @type {Point}
			 */
			this.max = max2.clone();
		} else {
			this.min.x = Math.min(min2.x, this.min.x);
			this.max.x = Math.max(max2.x, this.max.x);
			this.min.y = Math.min(min2.y, this.min.y);
			this.max.y = Math.max(max2.y, this.max.y);
		}
		return this;
	}

	/**
	 * Returns the center point of the bounds.
	 * @param {boolean} [round]
	 */
	getCenter(round) {
		return new Point(
			middle(this.min.x, this.max.x),
			middle(this.min.y, this.max.y), round);
	}

	/** Returns the bottom-left point of the bounds. */
	getBottomLeft() {
		return new Point(this.min.x, this.max.y);
	}

	/** Returns the top-right point of the bounds. */
	getTopRight() {
		return new Point(this.max.x, this.min.y);
	}

	/** Returns the top-left point of the bounds (i.e. [`this.min`](#bounds-min)). */
	getTopLeft() {
		return this.min; // left, top
	}

	/** Returns the bottom-right point of the bounds (i.e. [`this.max`](#bounds-max)). */
	getBottomRight() {
		return this.max; // right, bottom
	}

	/** Returns the size of the given bounds */
	getSize() {
		return this.max.subtract(this.min);
	}

	/**
	 * Returns `true` if the rectangle contains the given point or bounds.
	 * @param {PointExpression | BoundsExpression} obj
	 */
	contains(obj) {
		let min, max;

		if (isPointExpression(obj)) {
			min = max = new Point(obj);
		} else {
			({min, max} = new Bounds(obj));
		}

		return rangeContains(this.min.x, this.max.x, min.x, max.x) &&
		       rangeContains(this.min.y, this.max.y, min.y, max.y);
	}

	/**
	 * Returns `true` if the rectangle intersects the given bounds. Two
	 * bounds intersect if they have at least one point in common.
	 * @param {BoundsExpression} bounds
	 */
	intersects(bounds) {
		bounds = new Bounds(bounds);

		const min = this.min,
		max = this.max,
		min2 = bounds.min,
		max2 = bounds.max,
		xIntersects = rangesIntersect(min.x, max.x, min2.x, max2.x),
		yIntersects = rangesIntersect(min.y, max.y, min2.y, max2.y);

		return xIntersects && yIntersects;
	}

	/**
	 * Returns `true` if the rectangle overlaps the given bounds.
	 * Two bounds overlap if their intersection is an area.
	 * @param {BoundsExpression} bounds
	 */
	overlaps(bounds) {
		bounds = new Bounds(bounds);

		const min = this.min,
		max = this.max,
		min2 = bounds.min,
		max2 = bounds.max,
		xOverlaps = rangesOverlap(min.x, max.x, min2.x, max2.x),
		yOverlaps = rangesOverlap(min.y, max.y, min2.y, max2.y);

		return xOverlaps && yOverlaps;
	}

	/** Returns `true` if the bounds are properly initialized. */
	isValid() {
		return !!(this.min && this.max);
	}


	/**
	 * Returns bounds created by extending or retracting the current bounds by a given ratio in each direction. For
	 * example, a ratio of 0.5 extends the bounds by 50% in each direction. Negative values will retract the bounds.
	 * @param {number} bufferRatio
	 */
	pad(bufferRatio) {
		const min = this.min,
		max = this.max,
		heightBuffer = bufferSize(min.x, max.x, bufferRatio),
		widthBuffer = bufferSize(min.y, max.y, bufferRatio);


		return new Bounds(
			new Point(min.x - heightBuffer, min.y - widthBuffer),
			new Point(max.x + heightBuffer, max.y + widthBuffer));
	}


	/**
	 * Returns `true` if the rectangle is equivalent to the given bounds.
	 * @param {BoundsExpression} [bounds]
	 */
	equals(bounds) {
		if (!bounds) { return false; }

		bounds = new Bounds(bounds);

		return this.min.equals(bounds.getTopLeft()) &&
			this.max.equals(bounds.getBottomRight());
	}
}

/**
 * @param {PointExpression | BoundsExpression} obj
 * @returns {obj is PointExpression}
 */
function isPointExpression(obj) {
	return obj instanceof Point || (Array.isArray(obj) ? obj.length > 0 && typeof obj[0] !== 'object' : 'x' in obj);
}

// calculations on one axis, shared with `LatLngBounds`

/**
 * Whether the first range contains the second one.
 * @param {number} min
 * @param {number} max
 * @param {number} min2
 * @param {number} max2
 * @returns {boolean}
 * @ensures exact: result === (min <= min2 && max2 <= max)
 */
export function rangeContains(min, max, min2, max2) {
	return min2 >= min && max2 <= max;
}

/**
 * Whether two ranges have at least one value in common.
 * @param {number} min
 * @param {number} max
 * @param {number} min2
 * @param {number} max2
 * @returns {boolean}
 * @requires min <= max && min2 <= max2
 * @ensures separated: result === !(max < min2 || max2 < min)
 */
export function rangesIntersect(min, max, min2, max2) {
	return max2 >= min && min2 <= max;
}

/**
 * Whether two ranges have more than one value in common.
 * @param {number} min
 * @param {number} max
 * @param {number} min2
 * @param {number} max2
 * @returns {boolean}
 * @requires min <= max && min2 <= max2
 * @ensures length: result === (min < max && min2 < max2 && min < max2 && min2 < max)
 */
export function rangesOverlap(min, max, min2, max2) {
	return Math.max(min, min2) < Math.min(max, max2);
}

/**
 * The middle of a range.
 * @param {number} min
 * @param {number} max
 * @returns {number}
 * @requires -1e9 <= min && min <= max && max <= 1e9
 * @ensures center: withinMidpoint(result, min, max, 1e-6)
 */
export function middle(min, max) {
	return (min + max) * 0.5;
}

/**
 * How far `pad` moves both edges of a range outwards, or inwards if negative.
 * @param {number} min
 * @param {number} max
 * @param {number} ratio
 * @returns {number}
 * @requires -1e100 <= min && min <= max && max <= 1e100
 * @requires -1 <= ratio && ratio <= 100
 * @ensures extends: implies(ratio >= 0, result >= 0)
 * @ensures retracts: implies(ratio <= 0, result <= 0)
 */
export function bufferSize(min, max, ratio) {
	return Math.abs(min - max) * ratio;
}
