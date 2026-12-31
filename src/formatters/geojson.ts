import { Formatter } from "./formatter";

type GeoJSONPolygonFeatureCollection = {
  type: "FeatureCollection";
  features: [
    {
      type: "Feature";
      properties: Record<string, never>;
      geometry: {
        type: "Polygon";
        coordinates: number[][][];
      };
    },
  ];
};

class GeoJSONFormatter extends Formatter {
  format(points: number[][]): GeoJSONPolygonFeatureCollection {
    return {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {},
          geometry: {
            type: "Polygon",
            coordinates: [points],
          },
        },
      ],
    };
  }
}

export { GeoJSONFormatter };
export type { GeoJSONPolygonFeatureCollection };
