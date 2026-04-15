document.addEventListener('DOMContentLoaded', () => {
    
    /* =========================================================================
       1. Preloader & Image Sequence Setup
       ========================================================================= */
    const frameCount = 40;
    const currentFrame = index => (
        `img/ezgif-72ede42761f65443-jpg/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
    );

    const images = [];
    const canvas = document.getElementById('hero-canvas');
    const context = canvas.getContext('2d');
    
    // Set internal canvas resolution to something high enough for premium feel
    canvas.width = 1920;
    canvas.height = 1080;

    let imagesLoaded = 0;
    const progressBar = document.getElementById('progress-bar');
    const loader = document.getElementById('loader');

    // Preload images
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);

        img.onload = () => {
            imagesLoaded++;
            // Update progress bar
            const prog = (imagesLoaded / frameCount) * 100;
            progressBar.style.width = `${prog}%`;

            if (imagesLoaded === frameCount) {
                // All images loaded
                setTimeout(() => {
                    loader.style.opacity = '0';
                    setTimeout(() => {
                        loader.style.display = 'none';
                        // Initial draw
                        drawFrame(0);
                    }, 800);
                }, 500); // slight delay to show 100%
            }
        };
    }

    // Draw frame keeping aspect ratio and covering the canvas like object-fit: cover
    function drawFrame(index) {
        if (!images[index] || !images[index].complete) return;
        
        const img = images[index];
        const canvasRatio = canvas.width / canvas.height;
        const imgRatio = img.width / img.height;
        
        let drawWidth = canvas.width;
        let drawHeight = canvas.height;
        let drawX = 0;
        let drawY = 0;

        if (canvasRatio > imgRatio) {
            // Canvas is wider, fit width
            drawHeight = canvas.width / imgRatio;
            drawY = (canvas.height - drawHeight) / 2;
        } else {
            // Image is wider, fit height
            drawWidth = canvas.height * imgRatio;
            drawX = (canvas.width - drawWidth) / 2;
        }

        context.fillStyle = '#000000';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // drawImage(image, dx, dy, dWidth, dHeight)
        context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    }

    /* =========================================================================
       2. Scroll Animation for the Image Sequence
       ========================================================================= */
    const heroContainer = document.getElementById('hero');
    
    window.addEventListener('scroll', () => {
        // Calculate scroll progress within the hero container
        const scrollTop = window.scrollY;
        const maxScroll = heroContainer.offsetHeight - window.innerHeight;
        
        if (maxScroll <= 0) return;

        // Progress goes from 0 to 1 as we scroll down the hero section
        let scrollFraction = scrollTop / maxScroll;
        // Clamp between 0 and 1
        scrollFraction = Math.max(0, Math.min(1, scrollFraction));
        
        // Map to frame index (0 to 39)
        const frameIndex = Math.floor(scrollFraction * (frameCount - 1));
        
        // Use requestAnimationFrame for smoother rendering
        requestAnimationFrame(() => drawFrame(frameIndex));
    });

    // Resize canvas adjustment
    window.addEventListener('resize', () => {
        // Redraw current frame on resize to prevent stretching if dimensions change
        // We set fixed internal resolution, CSS object-fit: cover handles the layout.
        // So we don't strictly need to resize canvas.width/height dynamically unless we want 
        // to optimize for smaller screens, but fixed 1920x1080 is fine for high quality.
        
        // Calculate current frame
        const scrollTop = window.scrollY;
        const maxScroll = heroContainer.offsetHeight - window.innerHeight;
        let scrollFraction = maxScroll > 0 ? scrollTop / maxScroll : 0;
        scrollFraction = Math.max(0, Math.min(1, scrollFraction));
        const frameIndex = Math.floor(scrollFraction * (frameCount - 1));
        drawFrame(frameIndex);
    });

    /* =========================================================================
       3. Intersection Observer (Fade in Elements)
       ========================================================================= */
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                // observer.unobserve(entry.target); // If we only want it to happen once
            } else {
                // Remove to allow re-trigger on scroll back up (premium feel)
                entry.target.classList.remove('appear');
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    /* =========================================================================
       4. FAQ Accordion
       ========================================================================= */
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            // Close all others
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.maxHeight = null;
                }
            });
            
            // Toggle current
            item.classList.toggle('active');
            const answer = item.querySelector('.faq-answer');
            if (item.classList.contains('active')) {
                answer.style.maxHeight = answer.scrollHeight + "px";
            } else {
                answer.style.maxHeight = null;
            }
        });
    });

});
