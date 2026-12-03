/**
 * historyView.js
 * SDS Reference: 4.1 (Visit History screen)
 */

class HistoryView {
    constructor() {
        this.listElement = document.getElementById('history-list');
        this.emptyState = document.getElementById('history-empty-state');
    }

    /**
     * Renders the list of visits
     * @param {Array} visits - Array of Visit objects from the repository
     * @param {Function} onSelectVisit - Callback when a row is clicked
     */
    render(visits, onSelectVisit) {
        // Clear current list
        this.listElement.innerHTML = '';

        if (visits.length === 0) {
            this.emptyState.classList.remove('hidden');
            this.listElement.classList.add('hidden');
            return;
        }

        // Hide empty state, show list
        this.emptyState.classList.add('hidden');
        this.listElement.classList.remove('hidden');

        // Sort visits by newest first (SDS 4.1: "normally most recent first")
        const sortedVisits = [...visits].sort((a, b) => b.visitedAt - a.visitedAt);

        sortedVisits.forEach(visit => {
            const li = document.createElement('li');
            
            // Format date
            const dateStr = new Date(visit.visitedAt).toLocaleString([], { 
                dateStyle: 'medium', timeStyle: 'short' 
            });

            // Show rating if it exists
            const ratingStr = visit.rating ? `⭐ ${visit.rating}/5` : 'No rating';
            const visibilityStr = visit.visibility === 'private' ? '🔒 Private' : '🌍 Public';

            li.innerHTML = `
                <strong>${visit.placeName || 'Unknown Place'}</strong><br>
                <span style="font-size: 0.85rem; color: #666;">${dateStr}</span><br>
                <span style="font-size: 0.85rem;">${ratingStr} | ${visibilityStr}</span>
            `;

            li.addEventListener('click', () => {
                onSelectVisit(visit.visitId);
            });

            this.listElement.appendChild(li);
        });
    }
}

export const historyView = new HistoryView();
