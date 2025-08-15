// Theme Toggle Functionality
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const themeToggle = document.querySelector('.theme-toggle');
    const themeIcon = themeToggle.querySelector('i');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const promptForm = document.querySelector('.prompt-form');
    const promptBtn = document.querySelector('.prompt-btn');
    const promptInput = document.querySelector('.prompt-input');
    const modelSelect = document.querySelector('#model-select');
    const imageCountSelect = document.querySelector('#image-count-select');
    const aspectRatioSelect = document.querySelector('#aspect-ratio-select');
    const galleryGrid = document.querySelector('.gallery-grid');

    // Example prompts for random prompt button
    const examplePrompts = [
        "A magic forest with glowing plants and fairy homes among giant mushrooms",
        "An old steampunk airship floating through golden clouds at sunset",
        "A future Mars colony with glass domes and gardens against red mountains",
        "A dragon sleeping on gold coins in a crystal cave",
        "An underwater kingdom with merpeople and glowing coral buildings",
        "A floating island with waterfalls pouring into clouds below",
        "A witch's cottage in fall with magic herbs in the garden",
        "A robot painting in a sunny studio with art supplies around it",
        "A magical library with floating glowing books and spiral staircases",
        "A Japanese shrine during cherry blossom season with lanterns and misty mountains",
        "A cosmic beach with glowing sand and an aurora in the night sky",
        "A medieval marketplace with colorful tents and street performers",
        "A cyberpunk city with neon signs and flying cars at night",
        "A peaceful bamboo forest with a hidden ancient temple",
        "A giant turtle carrying a village on its back in the ocean",
    ];
    
    // Theme Management
    const currentTheme = localStorage.getItem('theme') || 
                        (prefersDarkScheme.matches ? 'dark' : 'light');
    
    // Apply the current theme
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    }
    
    // Toggle theme on button click
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        
        // Update icon
        const isDark = document.body.classList.contains('dark-theme');
        themeIcon.classList.toggle('fa-moon', !isDark);
        themeIcon.classList.toggle('fa-sun', isDark);
        
        // Save preference to localStorage
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
    
    const createImageCards = (selectedModel, imageCount, aspectRatio, prompt) => {
        // Clear existing content
        galleryGrid.innerHTML = "";
        
        // Create and append new image cards
        for(let i = 0; i < imageCount; i++) {
            const imgCard = document.createElement('div');
            imgCard.className = 'img-card loading';
            imgCard.id = `img-card-${i}`;
            imgCard.style.aspectRatio = aspectRatio;
            
            imgCard.innerHTML = `
                <div class="status-container">
                    <div class="spinner small"></div>
                    <span class="status-text">Generating image ${i + 1}...</span>
                </div>
                <img src="" alt="${prompt}" class="result-img" loading="lazy">
                <div class="img-overlay">
                    <button class="btn-download" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="btn-copy" title="Copy to clipboard">
                        <i class="far fa-copy"></i>
                    </button>
                </div>`;
            
            galleryGrid.appendChild(imgCard);
        }
    }
    // Form Handling
    const handleFormSubmit = (e) => {
        e.preventDefault();

        const selectedModel = modelSelect.value;
        const imageCount = parseInt(imageCountSelect.value);
        const aspectRatio = aspectRatioSelect.value || '1/1';
        const prompt = promptInput.value.trim();

        if (!prompt) {
            alert('Please enter a prompt before generating images');
            return;
        }

        console.log('Generating images with:', { selectedModel, imageCount, aspectRatio, prompt });
        createImageCards(selectedModel, imageCount, aspectRatio, prompt);
    };
    
    // Add form submit event listener
    if (promptForm) {
        promptForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Random prompt button
    promptBtn.addEventListener('click', () => {
        const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
        promptInput.value = prompt;
        promptInput.focus();
    });

    // Form submission
    promptForm.addEventListener('submit', handleFormSubmit);
    
    // Listen for system theme changes
    prefersDarkScheme.addListener((e) => {
        if (!localStorage.getItem('theme')) { // Only if user hasn't set a preference
            document.body.classList.toggle('dark-theme', e.matches);
            themeIcon.classList.toggle('fa-moon', !e.matches);
            themeIcon.classList.toggle('fa-sun', e.matches);
        }
    });
});
