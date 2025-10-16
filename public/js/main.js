// Load books when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadBooks();
});

async function loadBooks() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const booksContainer = document.getElementById('books-container');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        booksContainer.innerHTML = '';
        
        const response = await fetch('/api/books');
        if (!response.ok) {
            throw new Error('Failed to load books');
        }
        
        const books = await response.json();
        
        if (books.length === 0) {
            booksContainer.innerHTML = '<p style="text-align: center; color: #7f8c8d; font-size: 1.2rem; grid-column: 1 / -1;">No books available at the moment. Be the first to upload a book!</p>';
        } else {
            booksContainer.innerHTML = books.map(book => createBookCard(book)).join('');
        }
        
        loading.style.display = 'none';
    } catch (err) {
        loading.style.display = 'none';
        error.style.display = 'block';
        error.textContent = 'Error loading books: ' + err.message;
    }
}

function createBookCard(book) {
    const imageUrl = book.imageUrl || '';
    const imageDisplay = imageUrl ? 
        `<img src="${imageUrl}" alt="${book.title}" style="width: 100%; height: 100%; object-fit: cover;">` : 
        '📖';
    
    return `
        <div class="book-card">
            <div class="book-image">
                ${imageDisplay}
            </div>
            <div class="book-info">
                <h3 class="book-title">${escapeHtml(book.title)}</h3>
                <p class="book-author">by ${escapeHtml(book.author)}</p>
                <div class="book-price">$${book.price}</div>
                <span class="book-condition">${book.condition}</span>
                <a href="/details/${book._id}" class="view-details-btn">View Details</a>
            </div>
        </div>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}