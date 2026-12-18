import type { Market, MarketId } from './api/types';

export const MARKETS: Record<MarketId, Market> = {
  seattle: {
    id: 'seattle',
    name: 'Seattle area',
    state: 'WA',
    center: [-122.3415, 47.7557], // Shoreline
    zoom: 15,
    areas: ['Shoreline', 'North Seattle', 'Bellevue'],
    allLabel: 'All of King County',
    transitLabel: 'Light rail',
    searchHint: 'Search an address in King County, e.g. 1021 NE 182nd St, Shoreline',
  },
  bay: {
    id: 'bay',
    name: 'SF Bay Area',
    state: 'CA',
    center: [-122.3255, 37.563], // San Mateo
    zoom: 15,
    areas: ['San Francisco', 'San Mateo', 'Redwood City', 'Daly City', 'San Jose'],
    allLabel: 'All Bay Area markets',
    transitLabel: 'Caltrain / BART',
    searchHint: 'Search an address in San Francisco, San Mateo or San Jose',
  },
};

export const MARKET_LIST: Market[] = [MARKETS.seattle, MARKETS.bay];
