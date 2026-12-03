/**
 * visitRepository.js
 * Responsibilities:
 * - CRUD operations for Visits and VisitMedia (SDS 2.2)
 * - Must be the ONLY route for persistent data changes (SDS 3.1)
 */

import { socialService } from '../domain/socialService.js';

const STORAGE_KEY = 'ample_visits';

class VisitRepository {
    constructor() {}

    /**
     * Generates a unique storage key based on the logged-in user
     * (e.g., 'ample_visits_alex')
     */
    _getKey() {
        const user = socialService.getCurrentUser();
        return user ? `${STORAGE_KEY}_${user}` : STORAGE_KEY;
    }

    _generateId() {
        return 'visit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Retrieves visits for the current user.
     * Merges hardcoded seed visits (for Alex/Sarah) with their locally saved visits.
     */
    async getVisits() {
        try {
            const data = localStorage.getItem(this._getKey());
            const localVisits = data ? JSON.parse(data) : [];
            
            // Get hardcoded visits (if this user has any, like Alex or Sarah)
            const seedVisits = socialService.getUserVisits();
            
            // Combine them so the UI can display both
            return { ok: true, data: [...seedVisits, ...localVisits] };
        } catch (error) {
            console.error("Failed to load visits");
            return { ok: false, error: "Could not load visit history." };
        }
    }

    async getVisitById(visitId) {
        try {
            const { ok, data } = await this.getVisits();
            if (!ok) throw new Error();
            const visit = data.find(v => v.visitId === visitId);
            if (!visit) return { ok: false, error: "Visit not found." };
            return { ok: true, data: visit };
        } catch (error) {
            return { ok: false, error: "Could not load visit details." };
        }
    }

    async createVisit(visitData) {
        try {
            if (!visitData.visitedAt || !visitData.latitude || !visitData.longitude) {
                return { ok: false, error: "Missing required visit fields." };
            }

            // We only save the new visits to localStorage, not the seed ones
            const data = localStorage.getItem(this._getKey());
            const localVisits = data ? JSON.parse(data) : [];

            const newVisit = {
                visitId: this._generateId(),
                userId: socialService.getCurrentUser(),
                ...visitData,
                createdAt: new Date().toISOString(),
                confirmationStatus: 'confirmed',
                visibility: visitData.visibility || 'private', 
                media: visitData.media || [] 
            };

            localVisits.push(newVisit);
            localStorage.setItem(this._getKey(), JSON.stringify(localVisits));
            
            return { ok: true, data: newVisit };
        } catch (error) {
            return { ok: false, error: "Failed to save visit. Please try again." };
        }
    }

    async updateVisit(visitId, updatedFields) {
        try {
            const data = localStorage.getItem(this._getKey());
            let localVisits = data ? JSON.parse(data) : [];

            const index = localVisits.findIndex(v => v.visitId === visitId);
            
            if (index === -1) {
                // NOTE: If the user tries to edit a HARDCODED seed visit (like Alex's Gochujang),
                // it won't be in localVisits. demo purposes only.
                return { ok: false, error: "Cannot edit hardcoded demo visits. (Or visit not found)" };
            }

            localVisits[index] = { ...localVisits[index], ...updatedFields };
            localStorage.setItem(this._getKey(), JSON.stringify(localVisits));
            
            return { ok: true, data: localVisits[index] };
        } catch (error) {
            return { ok: false, error: "Failed to update visit." };
        }
    }

    async deleteVisit(visitId) {
        try {
            const data = localStorage.getItem(this._getKey());
            let localVisits = data ? JSON.parse(data) : [];

            // Prevent deleting hardcoded seed visits
            const isSeedVisit = visitId.startsWith('v_alex_') || visitId.startsWith('v_sarah_');
            if (isSeedVisit) {
                 return { ok: false, error: "Cannot delete hardcoded demo visits." };
            }

            const filteredVisits = localVisits.filter(v => v.visitId !== visitId);
            localStorage.setItem(this._getKey(), JSON.stringify(filteredVisits));
            
            return { ok: true };
        } catch (error) {
            return { ok: false, error: "Failed to delete visit." };
        }
    }
}

export const visitRepository = new VisitRepository();