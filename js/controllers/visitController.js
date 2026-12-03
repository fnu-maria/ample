/**
 * visitController.js
 */

import { locationAdapter } from '../adapters/locationAdapter.js';
import { visitDetectionService } from '../domain/visitDetectionService.js';
import { visitRepository } from '../repositories/visitRepository.js'; // NEW

class VisitController {
    constructor() {
        this.mockNearbyPlace = null; 
    }

    startMonitoring(onSuggestion) {
        locationAdapter.startWatching(
            (reading) => {
                if (!this.mockNearbyPlace) {
                    this.mockNearbyPlace = {
                        placeId: 'mock_place_123',
                        name: 'Cleveland Test Location (Simulated)',
                        latitude: reading.latitude,
                        longitude: reading.longitude
                    };
                }

                const suggestion = visitDetectionService.processLocation(reading, this.mockNearbyPlace);

                if (suggestion) {
                    suggestion.latitude = reading.latitude;
                    suggestion.longitude = reading.longitude;
                    onSuggestion(suggestion);
                    this.mockNearbyPlace = null; 
                }
            },
            (errorMsg) => {
                console.error("Location watch error:", errorMsg);
            }
        );
    }

    stopMonitoring() {
        locationAdapter.stopWatching();
    }

// SDS 2.2: updateVisit andles updating an existing visit
    async updateExistingVisit(visitId, updatedData) {
        return await visitRepository.updateVisit(visitId, updatedData);
    }
}

export const visitController = new VisitController();
