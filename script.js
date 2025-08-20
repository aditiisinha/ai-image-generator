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

    const API_KEY = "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"; // Hugging Face API key
    const baseSize = 512; // Add a base size for scaling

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
        "A giant turtle carrying a village on its back in the ocean"
    ];

    // Theme Management
    const currentTheme = localStorage.getItem('theme') || (prefersDarkScheme.matches ? 'dark' : 'light');

    if (currentTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    // Toggle theme
    themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-theme');
        themeIcon.classList.toggle('fa-moon', !isDark);
        themeIcon.classList.toggle('fa-sun', isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    // Listen for system theme changes (if no user preference set)
    prefersDarkScheme.addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            document.body.classList.toggle('dark-theme', e.matches);
            themeIcon.classList.toggle('fa-moon', !e.matches);
            themeIcon.classList.toggle('fa-sun', e.matches);
        }
    });

    // Aspect Ratio Helper
    const getImagesDimensions = (aspectRatio) => {
        const [width, height] = aspectRatio.split(':').map(Number);
        const scaleFactor = baseSize / Math.sqrt(width * height);

        let calculatedWidth = Math.round(scaleFactor * width);
        let calculatedHeight = Math.round(scaleFactor * height);

        calculatedWidth = Math.floor(calculatedWidth / 16) * 16;
        calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

        return { width: calculatedWidth, height: calculatedHeight };
    };

    // Validate model name format
    const validateModelName = (modelName) => {
        // Basic validation for model name format
        if (!modelName || typeof modelName !== 'string' || !modelName.includes('/')) {
            throw new Error('Invalid model name format. Expected format: organization/model-name');
        }
        return modelName.trim();
    };

    // Image Generation Function
    const generateImages = async (selectedModel, imageCount, aspectRatio, prompt) => {
        const validatedModel = validateModelName(selectedModel);
        const MODEL_URL = `https://api-inference.huggingface.co/models/${validatedModel}`;
        const { width, height } = getImagesDimensions(aspectRatio);

        const imagePromises = Array.from({ length: imageCount }, async (_, i) => {
            const imgCard = document.getElementById(`img-card-${i}`);
            const statusText = imgCard?.querySelector('.status-text');
            
            try {
                if (!API_KEY) {
                    throw new Error('API key is not configured');
                }

                statusText.textContent = 'Generating...';
                
                const response = await fetch(MODEL_URL, {
                    headers: {
                        Authorization: `Bearer ${API_KEY}`,
                        "Content-Type": "application/json",
                        "x-use-cache": "false"
                    },
                    method: "POST",
                    body: JSON.stringify({
                        inputs: prompt,
                        parameters: { 
                            width: Math.min(width, 1024), // Limit max dimensions
                            height: Math.min(height, 1024)
                        },
                        options: {
                            wait_for_model: true,
                            use_cache: false
                        }
                    })
                });

                if (!response.ok) {
                    let errorMessage = `Failed to generate image (HTTP ${response.status})`;
                    try {
                        const errorData = await response.json();
                        if (errorData.estimated_time) {
                            errorMessage += `\nModel is loading. Try again in ${Math.ceil(errorData.estimated_time)} seconds.`;
                        } else if (response.status === 404) {
                            errorMessage = `Model '${validatedModel}' not found or not accessible.\nPlease check the model name and your API key permissions.`;
                        } else {
                            errorMessage = errorData.error || errorData.message || errorMessage;
                        }
                    } catch (e) {
                        errorMessage += `: ${response.statusText || 'Unknown error'}`;
                    }
                    throw new Error(errorMessage);
                }

                if (!response.headers.get('content-type')?.includes('image')) {
                    const errorData = await response.text();
                    throw new Error(`Unexpected response format: ${errorData.substring(0, 100)}`);
                }

                const blob = await response.blob();
                const imageUrl = URL.createObjectURL(blob);
                const img = imgCard.querySelector('img');
                
                // Preload image
                await new Promise((resolve) => {
                    img.onload = resolve;
                    img.onerror = () => resolve();
                    img.src = imageUrl;
                });
                
                imgCard.classList.remove('loading');
                const statusContainer = imgCard.querySelector('.status-container');
                if (statusContainer) {
                    statusContainer.style.display = 'none';
                }

                // Add download functionality
                const downloadBtn = imgCard.querySelector('.btn-download');
                downloadBtn.addEventListener('click', () => {
                    const a = document.createElement('a');
                    a.href = imageUrl;
                    a.download = `generated-image-${i + 1}.png`;
                    a.click();
                });

                // Copy to clipboard functionality
                const copyBtn = imgCard.querySelector('.btn-copy');
                copyBtn.addEventListener('click', async () => {
                    try {
                        const response = await fetch(imageUrl);
                        const blob = await response.blob();
                        await navigator.clipboard.write([
                            new ClipboardItem({ [blob.type]: blob })
                        ]);
                        alert('Image copied to clipboard!');
                    } catch (err) {
                        alert('Failed to copy image.');
                    }
                });
            } catch (error) {
                console.error("Error generating image:", error);
                if (imgCard) {
                    imgCard.classList.remove('loading');
                    if (statusText) {
                        statusText.textContent = `Error: ${error.message || 'Failed to generate image'}`;
                    }
                }
            }
        });

        await Promise.allSettled(imagePromises);
    };

    // Create Image Cards
    const createImageCards = (selectedModel, imageCount, aspectRatio, prompt) => {
        galleryGrid.innerHTML = "";

        for (let i = 0; i < imageCount; i++) {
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
                </div>
            `;

            galleryGrid.appendChild(imgCard);
        }

        generateImages(selectedModel, imageCount, aspectRatio, prompt);
    };

    // Form Submission Handler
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

    // Add form event listener
    if (promptForm) {
        promptForm.addEventListener('submit', handleFormSubmit);
    }

    // Random Prompt Button
    promptBtn.addEventListener('click', () => {
        const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
        promptInput.value = prompt;
        promptInput.focus();
    });
});
