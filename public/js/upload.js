// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('upload-form');
    form.addEventListener('submit', handleSubmit);
});

async function handleSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Convert price to number
    data.price = parseFloat(data.price);
    
    const success = document.getElementById('success');
    const error = document.getElementById('error');
    const submitBtn = form.querySelector('.submit-btn');
    
    try {
        // Hide previous messages
        success.style.display = 'none';
        error.style.display = 'none';
        
        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.textContent = 'Uploading...';
        
        const response = await fetch('/api/books', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to upload book');
        }
        
        const book = await response.json();
        
        // Show success message
        success.style.display = 'block';
        success.textContent = 'Book uploaded successfully! You can view it on the home page.';
        
        // Reset form
        form.reset();
        
        // Scroll to success message
        success.scrollIntoView({ behavior: 'smooth' });
        
    } catch (err) {
        error.style.display = 'block';
        error.textContent = 'Error uploading book: ' + err.message;
        
        // Scroll to error message
        error.scrollIntoView({ behavior: 'smooth' });
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.textContent = 'Upload Book';
    }
}