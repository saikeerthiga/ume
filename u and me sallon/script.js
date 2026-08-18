// Set Current Year
document.getElementById('year').textContent = new Date().getFullYear();

// ========== Service Filter Tabs ==========
function filterServices(category) {
    const cards = document.querySelectorAll('.svc-card');
    const tabs = document.querySelectorAll('.svc-tab');
    const grid = document.getElementById('services-grid');

    // Update active tab
    tabs.forEach(t => t.classList.remove('active-tab'));
    document.querySelector(`[data-filter="${category}"]`).classList.add('active-tab');

    // Filter cards with fade effect
    cards.forEach(card => {
        const match = category === 'all' || card.dataset.category === category;
        if (match) {
            card.classList.remove('hidden-card');
            // Small delay for stagger feel
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            }, 30);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.92)';
            setTimeout(() => card.classList.add('hidden-card'), 350);
        }
    });

    // Maintain space-y-12 stack layout for side-by-side cards
    grid.className = 'space-y-12';
}


// Mobile Menu Drawer Logic
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const closeMenuBtn = document.getElementById('close-menu-btn');
const mobileDrawer = document.getElementById('mobile-drawer');

function openMenu() {
    mobileDrawer.classList.remove('translate-x-full');
}
function closeMenu() {
    mobileDrawer.classList.add('translate-x-full');
}

mobileMenuBtn.addEventListener('click', openMenu);
closeMenuBtn.addEventListener('click', closeMenu);

// Three.js Background Animation (Lightweight & Performant)
const initThreeJS = () => {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false }); // antialias false for performance on dense particles
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 40;

    // Particles Geometry
    const particlesGeometry = new THREE.BufferGeometry();
    
    // Adjust particle count based on screen size for performance
    const isMobile = window.innerWidth < 768;
    const particlesCount = isMobile ? 300 : 800; 
    
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);
    const sizesArray = new Float32Array(particlesCount);

    const colorGold = new THREE.Color('#D4AF37');
    const colorRose = new THREE.Color('#E8C39E');

    for(let i = 0; i < particlesCount * 3; i+=3) {
        // Spherical distribution
        const r = 80 * Math.cbrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);
        
        posArray[i] = r * Math.sin(phi) * Math.cos(theta);
        posArray[i+1] = r * Math.sin(phi) * Math.sin(theta);
        posArray[i+2] = r * Math.cos(phi);

        // Mix Gold and Rose Gold
        const mixedColor = colorGold.clone().lerp(colorRose, Math.random());
        colorsArray[i] = mixedColor.r;
        colorsArray[i+1] = mixedColor.g;
        colorsArray[i+2] = mixedColor.b;

        // Random sizing
        sizesArray[i/3] = Math.random() * (isMobile ? 1.5 : 2.0);
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));
    particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizesArray, 1));

    // Custom Shader Material for softer particles
    const material = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);

    // Mouse / Touch interaction variables
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    document.addEventListener('touchmove', (event) => {
        if(event.touches.length > 0) {
            mouseX = (event.touches[0].clientX - windowHalfX);
            mouseY = (event.touches[0].clientY - windowHalfY);
        }
    }, {passive: true});

    // Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Gentle drift upwards and rotation
        particlesMesh.rotation.y = elapsedTime * 0.03;
        particlesMesh.rotation.x = elapsedTime * 0.01;

        // Parallax effect based on mouse with smooth easing
        targetX = mouseX * 0.0005;
        targetY = mouseY * 0.0005;
        
        particlesMesh.rotation.y += 0.05 * (targetX - particlesMesh.rotation.y);
        particlesMesh.rotation.x += 0.05 * (targetY - particlesMesh.rotation.x);

        renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
};

// Initialize Three.js after load
window.addEventListener('load', initThreeJS);

// ========== Image Slider Logic ==========
const initSlider = () => {
    const wrapper = document.getElementById('slider-wrapper');
    if (!wrapper) return;

    const slides = wrapper.querySelectorAll('.slider-slide');
    const dots = wrapper.querySelectorAll('.slider-dot');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    const currentEl = document.getElementById('slider-current');
    const totalEl = document.getElementById('slider-total');
    const playBtn = document.getElementById('slider-play-btn');
    const playIcon = document.getElementById('play-icon');

    let currentIndex = 0;
    const totalSlides = slides.length;
    let isPlaying = true;
    let autoplayTimer = null;

    if (totalEl) totalEl.textContent = totalSlides;

    const outerBox = document.getElementById('slider-outer-box');
    const track = document.getElementById('slider-track');

    const goToSlide = (index) => {
        currentIndex = (index + totalSlides) % totalSlides;

        // Dynamic aspect ratio & container sizing switch
        const activeSlide = slides[currentIndex];
        const aspect = activeSlide ? (activeSlide.dataset.aspect || 'landscape') : 'landscape';

        if (outerBox && track) {
            if (aspect === 'landscape') {
                outerBox.className = 'max-w-5xl mx-auto transition-all duration-500 ease-in-out';
                track.className = 'aspect-[16/9] relative overflow-hidden bg-black transition-all duration-500 ease-in-out';
            } else {
                outerBox.className = 'max-w-md md:max-w-lg mx-auto transition-all duration-500 ease-in-out';
                track.className = 'aspect-[4/5] relative overflow-hidden bg-black transition-all duration-500 ease-in-out';
            }
        }

        slides.forEach((slide, i) => {
            if (i === currentIndex) {
                slide.classList.remove('opacity-0', 'pointer-events-none');
                slide.classList.add('opacity-100', 'z-10');
            } else {
                slide.classList.remove('opacity-100', 'z-10');
                slide.classList.add('opacity-0', 'pointer-events-none');
            }
        });

        dots.forEach((dot, i) => {
            if (i === currentIndex) {
                dot.classList.add('active-dot');
            } else {
                dot.classList.remove('active-dot');
            }
        });

        if (currentEl) currentEl.textContent = currentIndex + 1;
    };

    const nextSlide = () => goToSlide(currentIndex + 1);
    const prevSlide = () => goToSlide(currentIndex - 1);

    // Navigation buttons
    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

    // Dots navigation
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            goToSlide(i);
            resetAutoplay();
        });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            nextSlide();
            resetAutoplay();
        } else if (e.key === 'ArrowLeft') {
            prevSlide();
            resetAutoplay();
        }
    });

    // Touch Swipe Support
    let touchStartX = 0;
    let touchEndX = 0;

    wrapper.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    wrapper.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    const handleSwipe = () => {
        const diff = touchEndX - touchStartX;
        if (Math.abs(diff) > 40) {
            if (diff < 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            resetAutoplay();
        }
    };

    // Autoplay logic
    const startAutoplay = () => {
        if (!autoplayTimer && isPlaying) {
            autoplayTimer = setInterval(nextSlide, 5000);
        }
    };

    const stopAutoplay = () => {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    };

    const resetAutoplay = () => {
        stopAutoplay();
        if (isPlaying) startAutoplay();
    };

    // Hover pause
    wrapper.addEventListener('mouseenter', stopAutoplay);
    wrapper.addEventListener('mouseleave', () => {
        if (isPlaying) startAutoplay();
    });

    // Play/Pause button
    if (playBtn && playIcon) {
        playBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            if (isPlaying) {
                playIcon.className = 'fas fa-pause';
                startAutoplay();
            } else {
                playIcon.className = 'fas fa-play';
                stopAutoplay();
            }
        });
    }

    // Start initial autoplay
    startAutoplay();
};

window.addEventListener('load', () => {
    initSlider();
});

// VanillaTilt responsive init
if (window.matchMedia("(min-width: 768px)").matches) {
    VanillaTilt.init(document.querySelectorAll("[data-tilt]"));
} else {
    // Disable tilt on mobile for better scrolling experience
    document.querySelectorAll("[data-tilt]").forEach(el => {
        el.removeAttribute('data-tilt');
    });
}

// ========== Booking Form Logic ==========
const serviceData = {
    "Beauty Parlour & Skincare": [
        "Acne Treatments & Facials",
        "Spa Services & Massage",
        "Body Waxing",
        "Balayage & Blow Dry",
        "Hair Extensions & Styling",
        "Eyebrow Shaping & Threading",
        "Pedicure",
        "Perms & Conditioning"
    ],
    "Nail Salon": [
        "French & Men's Manicures",
        "Nail Art & Designs",
        "Acrylic & Stiletto Nails",
        "Nail Extensions",
        "Nail Cut, Filing & Repair",
        "Polish Removal & Changes"
    ],
    "Make-Up & Bridal Studio": [
        "Airbrush Make-up",
        "Bridal Make-up & Styling",
        "Beauty Makeovers",
        "Eye Make-up & Brow Shaping",
        "Special Occasion Makeup",
        "Men's Makeup",
        "Fashion Show & TV Make-up"
    ],
    "Barber & Men's Grooming": [
        "Beard Conditioning & Dyeing",
        "Hot Towel & Straight Razor Shave",
        "Buzz, Fade & Military Cuts",
        "Scissor Cut & Trims",
        "Scalp & Capillary Treatments",
        "Hair Colouring & Straightening",
        "Groom Packages & Kids Cuts"
    ]
};

function updateServiceOptions() {
    const categorySelect = document.getElementById('book-category');
    const serviceSelect = document.getElementById('book-service');
    if (!categorySelect || !serviceSelect) return;

    const selectedCategory = categorySelect.value;
    const services = serviceData[selectedCategory] || [];

    serviceSelect.innerHTML = '<option value="General Consultation">Select specific treatment...</option>';
    services.forEach(svc => {
        const option = document.createElement('option');
        option.value = svc;
        option.textContent = svc;
        serviceSelect.appendChild(option);
    });
}

function handleBookingSubmit(event) {
    event.preventDefault();

    const name = document.getElementById('book-name').value;
    const phone = document.getElementById('book-phone').value;
    const category = document.getElementById('book-category').value;
    const service = document.getElementById('book-service').value || 'General Consultation';
    const date = document.getElementById('book-date').value;
    const time = document.getElementById('book-time').value;
    const notes = document.getElementById('book-notes').value;

    // Show success alert
    const successAlert = document.getElementById('booking-success');
    if (successAlert) {
        successAlert.classList.remove('hidden');
    }

    // Format WhatsApp message
    let msg = `Hi U%26ME Salon! I would like to book an appointment.%0A%0A`;
    msg += `👤 *Name:* ${encodeURIComponent(name)}%0A`;
    msg += `📞 *Phone:* ${encodeURIComponent(phone)}%0A`;
    msg += `💅 *Category:* ${encodeURIComponent(category)}%0A`;
    msg += `✨ *Treatment:* ${encodeURIComponent(service)}%0A`;
    msg += `📅 *Date:* ${encodeURIComponent(date)}%0A`;
    msg += `⏰ *Time Slot:* ${encodeURIComponent(time)}%0A`;
    if (notes) {
        msg += `📝 *Notes:* ${encodeURIComponent(notes)}%0A`;
    }

    // Open WhatsApp after a brief delay
    setTimeout(() => {
        window.open(`https://wa.me/919092013656?text=${msg}`, '_blank');
    }, 1000);
}

