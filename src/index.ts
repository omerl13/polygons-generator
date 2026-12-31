import { FormatterMapper, PolygonFormat } from "./formatters/mapper";
import type { GeoJSONPolygonFeatureCollection } from "./formatters/geojson";

const RAD_TO_DEG = 180 / Math.PI;
const DEG_TO_RAD = Math.PI / 180;
const R_EARTH_KM = 6371;

/** Result type produced by each built-in format. */
type FormatResult<F extends PolygonFormat> = F extends PolygonFormat.GeoJSON
  ? GeoJSONPolygonFeatureCollection
  : F extends PolygonFormat.WKT | PolygonFormat.Path
    ? string
    : number[][];

type Options<F extends PolygonFormat = PolygonFormat.Raw, R = FormatResult<F>> = {
  format?: F;
  randomize?: boolean;
  customFormatter?: (points: number[][]) => R;
};

class PolygonGenerator<F extends PolygonFormat = PolygonFormat.Raw, R = FormatResult<F>> {
  #format: PolygonFormat;
  #randomize: boolean;
  #customFormatter: Options<F, R>["customFormatter"];

  constructor({ format, customFormatter, randomize }: Options<F, R> = {}) {
    if (customFormatter !== undefined && typeof customFormatter !== "function") {
      throw new TypeError("customFormatter must be a function");
    }
    this.#format = format ?? PolygonFormat.Raw;
    this.#randomize = randomize ?? true;
    this.#customFormatter = customFormatter;
  }

  generate(lat: number, lon: number, radius: number, pointsNum = 10): R {
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      throw new RangeError(`lat must be a finite number between -90 and 90, got ${lat}`);
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      throw new RangeError(`lon must be a finite number between -180 and 180, got ${lon}`);
    }
    if (!Number.isFinite(radius) || radius < 0) {
      throw new RangeError(`radius must be a finite number >= 0, got ${radius}`);
    }
    if (!Number.isInteger(pointsNum) || pointsNum < 3) {
      throw new RangeError(`pointsNum must be an integer >= 3, got ${pointsNum}`);
    }

    const latRad = lat * DEG_TO_RAD;
    const lonRad = lon * DEG_TO_RAD;
    const radiusToEarth = radius / R_EARTH_KM;
    const sinRadius = Math.sin(radiusToEarth);
    const cosRadius = Math.cos(radiusToEarth);
    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);

    const transform = this.#randomize
      ? this.#tunedRandomize(radius, pointsNum)
      : (x: number) => x;

    const points: number[][] = [];

    for (let i = 0; i < pointsNum; i++) {
      const bearing = DEG_TO_RAD + (2 * Math.PI * -i) / pointsNum;
      const newLat = Math.asin(sinLat * cosRadius + cosLat * sinRadius * Math.cos(bearing));
      const newLon = lonRad + Math.atan2(Math.sin(bearing) * sinRadius * cosLat, cosRadius - sinLat * Math.sin(newLat));
      points.push([transform(newLon * RAD_TO_DEG), transform(newLat * RAD_TO_DEG)]);
    }
    points.push(points[0]);
    return this.#formatResults(points);
  }

  #formatResults(results: number[][]): R {
    if (this.#customFormatter) {
      return this.#customFormatter(results);
    }

    return FormatterMapper.getFormatter(this.#format).format(results) as R;
  }

  #tunedRandomize(radius: number, pointsNum: number): (x: number) => number {
    const tuneBy = radius / (50 * pointsNum);
    return (x: number) => {
      return x + this.#randomBetween(-tuneBy, tuneBy);
    };
  }

  #randomBetween(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }
}

export { PolygonGenerator, PolygonFormat };
export type { Options, FormatResult, GeoJSONPolygonFeatureCollection };
