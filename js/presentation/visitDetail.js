/**
 * visitDetail.js
 * SDS 4.1 (Visit Details screen)
 */

class VisitDetailView {
    constructor() {
        this.modal = document.getElementById('visit-detail-modal');
        this.form = document.getElementById('visit-detail-form');
        this.title = document.getElementById('detail-modal-title');
        this.btnDelete = document.getElementById('btn-delete-visit');
        
        this.previewContainer = document.getElementById('photo-preview-container');
        this.previewImg = document.getElementById('photo-preview-img');
        this.photoInput = document.getElementById('visit-photos');
    }

    /**
     * Opens the detail view for an existing visit
     */
    show(visit) {
        document.getElementById('visit-place-name').value = visit.placeName || '';
        // Populate form fields
        document.getElementById('visit-notes').value = visit.notes || '';
        document.getElementById('visit-rating').value = visit.rating || '';
        document.getElementById('visit-category').value = visit.category || '';
                // Set title to Place Name
        this.title.textContent = visit.placeName || 'Visit Details';
        
         // Show delete button because we are editing an existing visit
        this.btnDelete.style.display = 'block';
       
        // Show photo if it exists (SDS 2.1: VisitMedia)
        if (visit.media && visit.media.length > 0) {
            this.previewImg.src = visit.media[0].mediaUri;
            this.previewContainer.classList.remove('hidden');
        } else {
            this.previewImg.src = '';
            this.previewContainer.classList.add('hidden');
        }
        
        this.modal.classList.remove('hidden');
    }
    
    reset() {
        this.form.reset();
        document.getElementById('visit-place-name').value = '';
        this.title.textContent = 'Visit Details';
        this.btnDelete.style.display = 'none';
        this.previewImg.src = '';
        this.previewContainer.classList.add('hidden');
        this.photoInput.value = ''; // clear file input
    }
}


export const visitDetailView = new VisitDetailView();
