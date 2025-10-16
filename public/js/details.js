// Load book details when page loads
document.addEventListener('DOMContentLoaded', function() {
    const bookId = getBookIdFromUrl();
    if (bookId) {
        loadBookDetails(bookId);
    } else {
        showError('Invalid book ID');
    }
});

function getBookIdFromUrl() {
    const path = window.location.pathname;
    const parts = path.split('/');
    return parts[parts.length - 1];
}

async function loadBookDetails(bookId) {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const bookDetails = document.getElementById('book-details');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        bookDetails.style.display = 'none';
        
        const response = await fetch(`/api/books/${bookId}`);
        if (!response.ok) {
            throw new Error('Book not found');
        }
        
        const book = await response.json();
        
        // Populate book details
        document.getElementById('book-title').textContent = book.title;
        document.getElementById('book-author').textContent = `by ${book.author}`;
        document.getElementById('book-price').textContent = `$${book.price}`;
        document.getElementById('book-condition').textContent = book.condition;
        document.getElementById('book-description').textContent = book.description;
        document.getElementById('seller-name').textContent = book.sellerName;
        document.getElementById('seller-email').textContent = book.sellerEmail;
        document.getElementById('seller-phone').textContent = book.sellerPhone;
        
        // Set book image
        const bookImage = document.getElementById('book-image');
        if (book.imageUrl) {
            bookImage.innerHTML = `<img src="${book.imageUrl}" alt="${book.title}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 10px;">`;
        } else {
            bookImage.innerHTML = '📖';
        }
        
        // Update page title
        document.title = `${book.title} - Book Exchange`;
        
        // Hide sold button if book is not available
        const soldBtn = document.getElementById('sold-btn');
        if (!book.isAvailable) {
            soldBtn.style.display = 'none';
            const contactInfo = document.querySelector('.contact-info');
            contactInfo.innerHTML = '<h3>This book has been sold</h3><p>Thank you for your interest!</p>';
        }
        
        loading.style.display = 'none';
        bookDetails.style.display = 'block';
    } catch (err) {
        loading.style.display = 'none';
        error.style.display = 'block';
        error.textContent = 'Error loading book details: ' + err.message;
    }
}

async function markAsSold() {
    const bookId = getBookIdFromUrl();
    const soldBtn = document.getElementById('sold-btn');
    
    if (!confirm('Are you sure you want to mark this book as sold?')) {
        return;
    }
    
    try {
        soldBtn.disabled = true;
        soldBtn.textContent = 'Marking as sold...';
        
        const response = await fetch(`/api/books/${bookId}/sold`, {
            method: 'PUT'
        });
        
        if (!response.ok) {
            throw new Error('Failed to mark book as sold');
        }
        
        // Update UI
        soldBtn.style.display = 'none';
        const contactInfo = document.querySelector('.contact-info');
        contactInfo.innerHTML = '<h3>This book has been sold</h3><p>Thank you for using Book Exchange!</p>';
        
        alert('Book marked as sold successfully!');
    } catch (err) {
        alert('Error marking book as sold: ' + err.message);
        soldBtn.disabled = false;
        soldBtn.textContent = 'Mark as Sold';
    }
}