/**
 * privacyService.js
 * SDS Reference: 3.2.4 Privacy and Social Sharing
 */
class PrivacyService {
    constructor() {
        // Default to private (SDS 4.1)
        this.defaultVisitVisibility = 'private'; 
    }

    setDefaultVisibility(visibility) {
        this.defaultVisitVisibility = visibility;
    }

    getDefaultVisibility() {
        return this.defaultVisitVisibility;
    }

    /**
     * SDS 3.2.4.2: canViewVisit()
     * Since we don't have social features yet, only the owner can view it.
     */
    canViewVisit(visit, viewerId = 'owner') {
        if (visit.visibility === 'private') return viewerId === 'owner';
        if (visit.visibility === 'friends') return viewerId === 'owner' || viewerId === 'friend';
        return false;
    }
}

export const privacyService = new PrivacyService();
