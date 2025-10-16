// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contact-form');
    form.addEventListener('submit', handleSubmit);
});

async function handleSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    const success = document.getElementById('success');
    const error = document.getElementById('error');
    const submitBtn = form.querySelector('.submit-btn');
    
    try {
        // Hide previous messages
        success.style.display = 'none';
        error.style.display = 'none';
        
        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to send message');
        }
        
        const result = await response.json();
        
        // Show success message
        success.style.display = 'block';
        success.textContent = result.message || 'Message sent successfully! We\'ll get back to you soon.';
        
        // Reset form
        form.reset();
        
        // Scroll to success message
        success.scrollIntoView({ behavior: 'smooth' });
        
    } catch (err) {
        error.style.display = 'block';
        error.textContent = 'Error sending message: ' + err.message;
        
        // Scroll to error message
        error.scrollIntoView({ behavior: 'smooth' });
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
    }
}