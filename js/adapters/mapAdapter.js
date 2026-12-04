/**
 * mapAdapter.js
 * SDS Reference: 3.1 (Development view - adapters/map)
 * SDS Reference: 3.2.3.1 (Handle map tiles failure)
 */

class MapAdapter {
    constructor() {
        this.map = null;
        this.markersLayer = null;
        this.defaultCenter = [41.5015, -81.6750]; // Cleveland State University - DEFAULT
        this.defaultZoom = 14;
    }

    /**
     * Initializes the Leaflet map inside the given HTML element ID
     */
    init(containerId, onError) {
        if (this.map) return;

        // Create map instance
        this.map = L.map(containerId).setView(this.defaultCenter, this.defaultZoom);

        // Add OpenStreetMap tiles
        const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors' // SDS 1.4: Attribution rule
        });

        // SDS 4.1: If map cannot load, interface provides retry feedback
        tileLayer.on('tileerror', () => {
            if (onError) onError();
        });

        tileLayer.addTo(this.map);

        // Create a layer group to hold our visit markers
        this.markersLayer = L.layerGroup().addTo(this.map);
    }
    /**
     * Centers the map on specific coordinates
     */
    centerMap(lat, lng, zoom = 15) {
        if (this.map) {
            this.map.setView([lat, lng], zoom);
        }
    }
}
// Export a single instance
export const mapAdapter = new MapAdapter();
