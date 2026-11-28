import type { MapPlace } from "@/game/types.ts";

export function WashMap({ places, selected, onPick }: { places: MapPlace[]; selected?: string; onPick?: (id: string) => void }) {
  return (
    <svg className="wash-map" viewBox="0 0 100 100" role="img" aria-label="Community water point map">
      <rect width="100" height="100" rx="8" className="map-ground" />
      <path d="M0 18c18 8 22 20 18 32S8 70 0 84V0z" className="map-river" />
      <path d="M20 8c16 18 18 28 8 48s6 28 18 40" className="map-path" />
      {places.map((place) => (
        <g key={place.id} transform={`translate(${place.x} ${place.y})`} onClick={() => onPick?.(place.id)} className={selected === place.id ? "pin on" : "pin"}>
          <circle r="6.2" />
          <text y="1.6" textAnchor="middle">{place.id}</text>
        </g>
      ))}
    </svg>
  );
}
