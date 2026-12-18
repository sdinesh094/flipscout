import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import type {
  ExpressionSpecification,
  FilterSpecification,
  GeoJSONSource,
  StyleSpecification,
} from 'maplibre-gl';
import type { MapLayer, ParcelCollection } from '../api/types';

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;

/** Satellite with labels when a MapTiler key is set, otherwise OpenStreetMap streets. */
function baseStyle(): string | StyleSpecification {
  if (MAPTILER_KEY) return `https://api.maptiler.com/maps/hybrid/style.json?key=${MAPTILER_KEY}`;
  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors',
      },
    },
    layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
  };
}

export const LAYER_COLORS = { low: '#F97316', mid: '#FACC15', high: '#22C55E' };

function colorFor(layer: MapLayer): ExpressionSpecification {
  return [
    'interpolate',
    ['linear'],
    ['coalesce', ['get', layer], 0],
    0, LAYER_COLORS.low,
    50, LAYER_COLORS.mid,
    100, LAYER_COLORS.high,
  ];
}

function selectedFilter(id: string | null): FilterSpecification {
  return ['==', ['get', 'id'], id ?? ''];
}

export interface MapViewProps {
  /** [lng, lat] */
  center: [number, number];
  zoom: number;
  parcels: ParcelCollection;
  layer?: MapLayer;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  label?: string;
}

export function MapView({ center, zoom, parcels, layer = 'flipScore', selectedId = null, onSelect, label }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);

  // Keep the latest props in refs so the map's 'load' and click handlers see current values.
  const latest = useRef({ parcels, layer, selectedId, onSelect });
  latest.current = { parcels, layer, selectedId, onSelect };

  // Create the map once.
  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: baseStyle(),
      center,
      zoom,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      const { parcels: data, layer: lyr, selectedId: sel } = latest.current;
      map.addSource('parcels', { type: 'geojson', data });
      map.addLayer({
        id: 'parcels-fill',
        type: 'fill',
        source: 'parcels',
        paint: { 'fill-color': colorFor(lyr), 'fill-opacity': 0.45 },
      });
      map.addLayer({
        id: 'parcels-line',
        type: 'line',
        source: 'parcels',
        paint: { 'line-color': colorFor(lyr), 'line-width': 1.5 },
      });
      map.addLayer({
        id: 'parcels-selected',
        type: 'line',
        source: 'parcels',
        filter: selectedFilter(sel),
        paint: { 'line-color': '#FFFFFF', 'line-width': 3 },
      });

      map.on('click', 'parcels-fill', (e) => {
        const id = e.features?.[0]?.properties?.id;
        if (typeof id === 'string') latest.current.onSelect?.(id);
      });
      map.on('mouseenter', 'parcels-fill', () => {
        map.getCanvas().style.cursor = latest.current.onSelect ? 'pointer' : '';
      });
      map.on('mouseleave', 'parcels-fill', () => {
        map.getCanvas().style.cursor = '';
      });
      readyRef.current = true;
    });

    return () => {
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // Center and zoom changes are handled by the fly-to effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    (map.getSource('parcels') as GeoJSONSource | undefined)?.setData(parcels);
  }, [parcels]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    map.setPaintProperty('parcels-fill', 'fill-color', colorFor(layer));
    map.setPaintProperty('parcels-line', 'line-color', colorFor(layer));
  }, [layer]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    map.setFilter('parcels-selected', selectedFilter(selectedId));
  }, [selectedId]);

  useEffect(() => {
    mapRef.current?.flyTo({ center, zoom, essential: true });
  }, [center[0], center[1], zoom]);

  return <div ref={containerRef} className="map" role="region" aria-label={label ?? 'Map'} />;
}
