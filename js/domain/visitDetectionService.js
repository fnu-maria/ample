/**
 * visitDetectionService.js
 * SDS Reference: 3.2.1 Location Monitoring and Visit Detection
 */

class VisitDetectionService {
    constructor() {
        // SDS 3.2.1.2: VisitDetectionConfig
        this.config = {
            radiusMeters: 50,       // Default radius
            dwellSeconds: 300,      // 5 minutes of staying in radius
            cooldownSeconds: 3600   // 1 hour cooldown before prompting same place again
        };
        
        this.currentCandidate = null;
        this.promptedCooldowns = new Map(); // Key: placeId, Value: timestamp
    }

    setConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }

    /**
     * SDS 3.2.1.2: processLocation(reading)
     */
    processLocation(reading, place) {
        // 1. Validate freshness and coordinates (SDS 3.2.1.3)
        if (!this._isValidReading(reading)) return null;
        if (!place) return null;

        // 2. Check cooldown for this specific place
        if (this._isInCooldown(place.placeId)) return null;

        // 3. Calculate distance
        const distance = this._calculateDistance(
            reading.latitude, reading.longitude, 
            place.latitude, place.longitude
        );

        // 4. Evaluate candidate
        if (distance <= this.config.radiusMeters) {
            // User is inside the radius
            if (!this.currentCandidate || this.currentCandidate.placeId !== place.placeId) {
                // New candidate tracking starts
                this.currentCandidate = {
                    placeId: place.placeId,
                    placeName: place.name,
                    firstSeenAt: reading.timestamp,
                    lastSeenAt: reading.timestamp,
                    state: 'tracking'
                };
            } else {
                // Update existing candidate
                this.currentCandidate.lastSeenAt = reading.timestamp;
            }

            // Check if dwell time is met
            const dwellTimeSeconds = (this.currentCandidate.lastSeenAt - this.currentCandidate.firstSeenAt) / 1000;
            
            if (dwellTimeSeconds >= this.config.dwellSeconds) {
                const suggestion = { ...this.currentCandidate, state: 'suggested', accuracy: reading.accuracy };
                this._startCooldown(place.placeId); 
                this.currentCandidate = null; 
                return suggestion;
            }
        } else {
            // User left the radius before dwell time was met. Reset (SDS 3.2.1.3)
            if (this.currentCandidate && this.currentCandidate.placeId === place.placeId) {
                this.currentCandidate = null;
            }
        }

        return null;
    }

    _isValidReading(reading) {
        if (!reading.timestamp || !reading.latitude || !reading.longitude) return false;
        
        const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
        if (reading.timestamp < fiveMinutesAgo) return false;

        if (reading.latitude < -90 || reading.latitude > 90) return false;
        if (reading.longitude < -180 || reading.longitude > 180) return false;

        return true;
    }

    _isInCooldown(placeId) {
        if (!this.promptedCooldowns.has(placeId)) return false;
        const lastPromptedAt = this.promptedCooldowns.get(placeId);
        const elapsedSeconds = (Date.now() - lastPromptedAt) / 1000;
        return elapsedSeconds < this.config.cooldownSeconds;
    }

    _startCooldown(placeId) {
        this.promptedCooldowns.set(placeId, Date.now());
    }

    _calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3; // Earth radius in meters
        const toRadians = (degrees) => degrees * (Math.PI / 180);

        const phi1 = toRadians(lat1);
        const phi2 = toRadians(lat2);
        const deltaPhi = toRadians(lat2 - lat1);
        const deltaLambda = toRadians(lon2 - lon1);
        // Haversine formula for CALCULATING DISTANCE between two points on the Earth's surface
        const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
                  Math.cos(phi1) * Math.cos(phi2) *
                  Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c; // Distance in meters
    }
}

export const visitDetectionService = new VisitDetectionService();
