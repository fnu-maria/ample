/**
 * mapView.js
 * SDS Reference: 3.2.3 (Personal Map and Visit History)
 */

import { mapAdapter } from '../adapters/mapAdapter.js';

class MapView {
    constructor() {
        this.friendMarkersLayer = null;
    }

    /**
     * Renders map markers for valid user visits
     */
    renderMarkers(visits, onMarkerClick) {
        if (!mapAdapter.map || !mapAdapter.markersLayer) return;
        mapAdapter.markersLayer.clearLayers();

        visits.forEach(visit => {
            if (visit.latitude && visit.longitude) {
                const marker = L.marker([visit.latitude, visit.longitude]);
                marker.bindPopup(`<b>${visit.placeName}</b>`);
                marker.on('click', () => onMarkerClick(visit.visitId));
                mapAdapter.markersLayer.addLayer(marker);
            }
        });
    }

    /**
     * NEW: Renders markers for Friends' public visits with custom colors
     */
    renderFriendMarkers(feedItems) {
        if (!mapAdapter.map) return;
        
        // Create a layer group for friends if it doesn't exist
        if (!this.friendMarkersLayer) {
            this.friendMarkersLayer = L.layerGroup().addTo(mapAdapter.map);
        }
        
        this.friendMarkersLayer.clearLayers();

        feedItems.forEach(item => {
            if (item.latitude && item.longitude) {
                // Determine color based on owner
                let color = 'blue';
                if (item.owner.toLowerCase() === 'alex') color = 'red';
                if (item.owner.toLowerCase() === 'sarah') color = 'purple';

                // Create a custom colored circle marker
                const marker = L.circleMarker([item.latitude, item.longitude], {
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.7,
                    radius: 10
                });

                marker.bindPopup(`
                    <b>${item.placeName}</b><br>
                    <span style="color: #666; font-size: 0.9em;">Visited by ${item.owner}</span><br>
                    ${item.rating ? `⭐ ${item.rating}/5<br>` : ''}
                    ${item.notes ? `<em>"${item.notes}"</em>` : ''}
                `);

                this.friendMarkersLayer.addLayer(marker);
            }
        });
    }
}

export const mapView = new MapView();