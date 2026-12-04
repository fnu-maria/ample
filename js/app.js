// Application entry point for the visit tracking app
//app.js
// Import necessary modules
import { mapAdapter } from './adapters/mapAdapter.js';
import { locationAdapter } from './adapters/locationAdapter.js';
import { visitController } from './controllers/visitController.js';
import { visitDetectionService } from './domain/visitDetectionService.js';
import { privacyService } from './domain/privacyService.js';
import { visitRepository } from './repositories/visitRepository.js';
import { historyView } from './presentation/historyView.js';
import { mapView } from './presentation/mapView.js';
import { visitDetailView } from './presentation/visitDetail.js';
import { socialService } from './domain/socialService.js';

let activeSuggestion = null;
let currentFormMode = 'create'; 
let currentEditingVisitId = null;
let currentPhotoBase64 = null; // Holds the image temporarily

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMapAndLocation();
    initDetectionTesting();
    initVisitForm();
    initPhotoUpload();
    initSettings();
    
    refreshUI();
});

async function refreshUI() {
    // 1. My visits
    const result = await visitRepository.getVisits();
    if (result.ok) {
        historyView.render(result.data, handleVisitSelection);
        mapView.renderMarkers(result.data, handleVisitSelection);
    }
    
    // 2. Friends' visits (Feed)
    const feedItems = socialService.getFeed();
    mapView.renderFriendMarkers(feedItems);
    
    // 3. Update Feed Tab
    renderFeed();

    // 4. Force the map to recalculate its size so markers appear correctly
    if (mapAdapter.map) {
        mapAdapter.map.invalidateSize();
    }
}

async function handleVisitSelection(visitId) {
    const result = await visitRepository.getVisitById(visitId);
    if (result.ok) { 
        currentFormMode = 'edit';
        currentEditingVisitId = visitId;
        
        // Set photo state for editing
        currentPhotoBase64 = (result.data.media && result.data.media.length > 0) ? result.data.media[0].mediaUri : null;
        
        visitDetailView.show(result.data);
        document.getElementById('btn-save-detail').textContent = "Update Visit";
    }
}
// Initialize navigation between map and settings views
function initNavigation() {
    const navs = {
        map: { btn: document.getElementById('nav-map'), view: document.getElementById('view-map') },
        feed: { btn: document.getElementById('nav-feed'), view: document.getElementById('view-feed') },
        settings: { btn: document.getElementById('nav-settings'), view: document.getElementById('view-settings') }
    };

    function switchTab(activeKey) {
        Object.keys(navs).forEach(key => {
            if (key === activeKey) {
                navs[key].btn.classList.add('active');
                navs[key].view.classList.remove('hidden');
            } else {
                navs[key].btn.classList.remove('active');
                navs[key].view.classList.add('hidden');
            }
        });
        
        if (activeKey === 'map' && mapAdapter.map) mapAdapter.map.invalidateSize();
        if (activeKey === 'feed') renderFeed(); // Render feed when tab is clicked
    }

    navs.map.btn.addEventListener('click', () => switchTab('map'));
    navs.feed.btn.addEventListener('click', () => switchTab('feed'));
    navs.settings.btn.addEventListener('click', () => switchTab('settings'));
}

function initMapAndLocation() {
    const mapErrorBanner = document.getElementById('map-error-banner');
    mapAdapter.init('map', () => mapErrorBanner.classList.remove('hidden'));

    locationAdapter.getCurrentPosition()
        .then((reading) => {
            // Center the map on the user's current location
            mapAdapter.centerMap(reading.latitude, reading.longitude, 16);
            L.circleMarker([reading.latitude, reading.longitude], { color: 'blue', radius: 8 })
             .addTo(mapAdapter.map).bindPopup("You are here");
        })
        .catch((error) => showToast(error.message, 'error'));
}

function initDetectionTesting() {
    visitDetectionService.setConfig({ dwellSeconds: 5, radiusMeters: 20 });
    const suggestionModal = document.getElementById('suggestion-modal');
    // Initialize visit detection testing
    visitController.startMonitoring((suggestion) => {
        activeSuggestion = suggestion;
        currentFormMode = 'create';
        currentEditingVisitId = null;
        currentPhotoBase64 = null;
        // Populate the suggestion modal with the detected visit information
        document.getElementById('suggestion-place-name').textContent = suggestion.placeName;
        document.getElementById('suggestion-time').textContent = `Detected at ${new Date(suggestion.firstSeenAt).toLocaleTimeString()}`;
        
        suggestionModal.classList.remove('hidden');

        document.getElementById('btn-dismiss-suggestion').onclick = () => {
            suggestionModal.classList.add('hidden');
            activeSuggestion = null;
        };

        document.getElementById('btn-confirm-suggestion').onclick = () => {
            suggestionModal.classList.add('hidden');
            openForm();
        };

        document.getElementById('btn-edit-suggestion').onclick = () => {
            suggestionModal.classList.add('hidden');
            openForm();
        };
    });
}

function openForm() {
    visitDetailView.reset();
    document.getElementById('btn-save-detail').textContent = "Save Visit";
    
    // Default the Place Name to Cleveland if manually adding
    if (activeSuggestion) {
        document.getElementById('visit-place-name').value = activeSuggestion.placeName;
    } else {
        document.getElementById('visit-place-name').value = "Cleveland Location";
    }    
    
    // Set the dropdown to default public
    document.getElementById('visit-visibility').value = "public";
    
    document.getElementById('visit-detail-modal').classList.remove('hidden');
}

/**
 * Handles converting uploaded image to Base64 and previewing it
 */
function initPhotoUpload() {
    const photoInput = document.getElementById('visit-photos');
    const previewContainer = document.getElementById('photo-preview-container');
    const previewImg = document.getElementById('photo-preview-img');
    const btnRemove = document.getElementById('btn-remove-photo');

    photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                currentPhotoBase64 = event.target.result;
                previewImg.src = currentPhotoBase64;
                previewContainer.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    });

    btnRemove.addEventListener('click', () => {
        currentPhotoBase64 = null;
        previewImg.src = '';
        previewContainer.classList.add('hidden');
        photoInput.value = '';
    });
}

function initSettings() {
    const defaultVisibilitySelect = document.getElementById('default-visibility');
    // Initialize the default visibility select element with the current default visibility
    defaultVisibilitySelect.addEventListener('change', (e) => {
        const val = e.target.value;
        privacyService.setDefaultVisibility(val);
        showToast(`Default visibility set to ${val}`, 'info');
    });
}
// Initialize the visit form with event listeners and form handling
function initVisitForm() { 
    const form = document.getElementById('visit-detail-form');
    const btnCancel = document.getElementById('btn-cancel-detail');
    const ratingInput = document.getElementById('visit-rating');
    const ratingError = document.getElementById('rating-error');
    const btnDelete = document.getElementById('btn-delete-visit');

    btnCancel.addEventListener('click', () => {
        document.getElementById('visit-detail-modal').classList.add('hidden');
        visitDetailView.reset(); 
    });

    btnDelete.addEventListener('click', async () => {
        if (currentFormMode !== 'edit') return;
        if (confirm("Are you sure you want to delete this visit?")) {
            const result = await visitRepository.deleteVisit(currentEditingVisitId);
            if (result.ok) {
                showToast("Visit deleted.", "success");
                document.getElementById('visit-detail-modal').classList.add('hidden');
                visitDetailView.reset();
                currentEditingVisitId = null;
                refreshUI();
            } else {
                showToast(result.error, "error");
            }
        }
    });
    // Handle form submission for creating or updating a visit
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); 

        const ratingValue = ratingInput.value;
        if (ratingValue && (ratingValue < 1 || ratingValue > 5)) {
            ratingError.classList.remove('hidden');
            return;
        }
        ratingError.classList.add('hidden');

        // Prepare Media Array (SDS 2.1: VisitMedia)
        let mediaArray = [];
        if (currentPhotoBase64) {
            mediaArray.push({
                mediaId: 'media_' + Date.now(),
                mediaUri: currentPhotoBase64,
                createdAt: new Date().toISOString()
            });
        }

        const formData = {
            placeName: document.getElementById('visit-place-name').value || 'Unknown Place',
            rating: ratingInput.value || null,
            notes: document.getElementById('visit-notes').value || null,
            category: document.getElementById('visit-category').value || null,
            media: mediaArray,
            visibility: document.getElementById('visit-visibility').value 
        };

        let result;
        // Determine if we are creating a new visit or updating an existing one
        if (currentFormMode === 'create') {
            if (!activeSuggestion) return;
            const visitData = {
                ...formData,
                placeId: activeSuggestion.placeId,
                //placeName: activeSuggestion.placeName,
                visitedAt: activeSuggestion.firstSeenAt,
                latitude: activeSuggestion.latitude,
                longitude: activeSuggestion.longitude,
                source: 'auto-detected'
            };
            // Create a new visit with the collected data (SDS 4.1: Visit Details)
            result = await visitRepository.createVisit(visitData);
        } else {
            result = await visitController.updateExistingVisit(currentEditingVisitId, formData);
        }

        if (result.ok) {
            // Show a success toast message
            showToast(currentFormMode === 'create' ? "Visit saved!" : "Visit updated!", "success");
            document.getElementById('visit-detail-modal').classList.add('hidden');
            visitDetailView.reset();
            activeSuggestion = null;
            currentEditingVisitId = null;
            refreshUI(); 
            // Refresh the UI to reflect the changes
        } else {
            showToast(result.error, "error");
        }
    });
}
// Feed rendering function
function renderFeed() {
    const feedList = document.getElementById('feed-list');
    const emptyState = document.getElementById('feed-empty-state');
    if (!feedList) return; 

    const feedItems = socialService.getFeed();
    feedList.innerHTML = '';
    
    if (feedItems.length === 0) {
        emptyState.classList.remove('hidden');
        feedList.style.display = 'none';
    } else {
        emptyState.classList.add('hidden');
        feedList.style.display = 'block';
        
        feedItems.forEach(item => {
            const li = document.createElement('li');
            const date = new Date(item.visitedAt).toLocaleDateString();
            
            // Check if there is an image and a rating
            const imageHtml = (item.media && item.media.length > 0) 
                ? `<img src="${item.media[0].mediaUri}" style="width: 100%; max-height: 200px; object-fit: cover; border-radius: 8px; margin-top: 10px;">` 
                : '';
                
            const ratingHtml = item.rating 
                ? `<span style="color: #000000;"> ${item.rating}/5</span> | ` 
                : '';

            li.innerHTML = `
                <strong>${item.placeName}</strong><br>
                <span style="font-size: 0.85rem; color: #666;">Shared by ${item.owner} • ${date}</span><br>
                <div style="margin-top: 5px; font-size: 0.9rem;">
                    ${ratingHtml} ${item.notes || ''}
                </div>
                ${imageHtml}
            `;
            feedList.appendChild(li);
        });
    }
}

window.loginUser = function() {
    const username = document.getElementById('authUser').value;
    if (!username) return;
    
    socialService.login(username);
    
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('profile-name').textContent = `👤 ${username.charAt(0).toUpperCase() + username.slice(1)}`;
    document.getElementById('btn-logout').style.display = 'block'; // Show logout button
    
    showToast(`Logged in as ${username}`, 'success');
    
    if (mapAdapter.map) mapAdapter.map.invalidateSize();
    
    const pendingReq = socialService.getPendingRequestForCurrentUser();
    if (pendingReq) {
        document.getElementById('requester-name').textContent = pendingReq.from.charAt(0).toUpperCase() + pendingReq.from.slice(1);
        document.getElementById('friend-request-modal').classList.remove('hidden');
    }

    refreshUI(); 
};

// Add the event listeners for the request modal
document.getElementById('btn-accept-request').addEventListener('click', () => {
    const fromUser = document.getElementById('requester-name').textContent.toLowerCase();
    socialService.acceptFriendRequest(fromUser);
    document.getElementById('friend-request-modal').classList.add('hidden');
    showToast(`You are now friends with ${fromUser}!`, 'success');
      refreshUI(); 
});

document.getElementById('btn-decline-request').addEventListener('click', () => {
    document.getElementById('friend-request-modal').classList.add('hidden');
    showToast(`Request declined.`, 'info');
});

// --- LOGOUT LOGIC ---
document.getElementById('btn-logout').addEventListener('click', () => {
    socialService.logout();
    document.getElementById('authScreen').classList.remove('hidden');
    document.getElementById('profile-name').textContent = "Not Logged In";
    document.getElementById('btn-logout').style.display = 'none';
    document.getElementById('friend-search-input').value = '';
    // Clear any existing data from map and lists
    mapView.renderMarkers([], () => {});
    mapView.renderFriendMarkers([]);
    historyView.render([], () => {});
    renderFeed();
    
    showToast("Logged out successfully.", "info");
});

// --- FRIEND SEARCH LOGIC ---
document.getElementById('btn-search-friend').addEventListener('click', () => {
    const searchInput = document.getElementById('friend-search-input').value.trim();
    if (!searchInput) return;

    // Check if the user exists in our system
    if (socialService.getAvailableUsers().includes(searchInput.toLowerCase())) {
        document.getElementById('search-requester-name').textContent = searchInput;
        document.getElementById('add-friend-modal').classList.remove('hidden');
    } else {
        showToast(`User "${searchInput}" not found.`, "error");
    }
});

document.getElementById('btn-cancel-add-friend').addEventListener('click', () => {
    document.getElementById('add-friend-modal').classList.add('hidden');
});

document.getElementById('btn-send-request').addEventListener('click', () => {
    const targetUser = document.getElementById('search-requester-name').textContent;
    
    const result = socialService.sendFriendRequest(targetUser);
    
    if (result.ok) {
        showToast(result.message, "success");
        document.getElementById('add-friend-modal').classList.add('hidden');
        document.getElementById('friend-search-input').value = '';
    } else {
        showToast(result.error, "error");
    }
});
// Handle Manual Add Visit Button
document.getElementById('btn-manual-add').addEventListener('click', () => {
    // Clear any active suggestion since this is manual
    activeSuggestion = null; 
    currentFormMode = 'create';
    currentEditingVisitId = null;
    currentPhotoBase64 = null;
    
    // Use the user's current location if available, otherwise use CSU
    locationAdapter.getCurrentPosition()
        .then((reading) => {
            activeSuggestion = {
                placeId: 'manual_place',
                placeName: '',
                firstSeenAt: Date.now(),
                latitude: reading.latitude,
                longitude: reading.longitude
            };
            openForm();
        })
        .catch(() => {
            // If location fails, default to Cleveland coordinates
            activeSuggestion = {
                placeId: 'manual_place',
                placeName: '',
                firstSeenAt: Date.now(),
                latitude: 41.5015,
                longitude: -81.6750
            };
            openForm();
        });
});

// Toast notification function
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    // Add toast to the container
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}