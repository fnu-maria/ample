/**
 * locationAdapter.js
 * SDS Reference: 3.2.1.2 (LocationReading model) & 3.3 (External Interface Description)
 * Wraps the browser's geolocation API and handles permission states.
 */

class LocationAdapter {
    constructor() {
        this.watchId = null;
    }

    /**
     * Gets the user's current location once.
     */
    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                return reject(new Error("Geolocation is not supported by your browser."));
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve(this._formatReading(position));
                },
                (error) => {
                    // SDS 3.3: Handle denied/revoked permission and errors
                    reject(this._handleError(error));
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        });
    }

    /**
     * Starts continuously watching the user's location (for the detection service).
     */
    startWatching(onSuccess, onError) {
        if (!navigator.geolocation) {
            return onError("Geolocation is not supported.");
        }

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                onSuccess(this._formatReading(position));
            },
            (error) => {
                onError(this._handleError(error).message);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }

    /**
     * Stops watching location (SDS 3.2.1.1: Monitoring stops when permission is revoked)
     */
    stopWatching() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
    }

    /**
     * Formats the browser's response into our SDS LocationReading model.
     */
    _formatReading(position) {
        return {
            timestamp: position.timestamp,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy // In meters
        };
    }

    /**
     * Translates browser geolocation errors into user-friendly messages.
     */
    _handleError(error) {
        switch(error.code) {
            case error.PERMISSION_DENIED:
                return new Error("Location permission was denied. Please enable it in settings.");
            case error.POSITION_UNAVAILABLE:
                return new Error("Location information is unavailable.");
            case error.TIMEOUT:
                return new Error("The request to get your location timed out.");
            default:
                return new Error("An unknown error occurred while getting location.");
        }
    }
}

export const locationAdapter = new LocationAdapter();
