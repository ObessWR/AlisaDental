document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. HEADER SCROLL EFFECT
    // ==========================================
    const mainHeader = document.querySelector('.main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
    });

    // ==========================================
    // 2. MOBILE MENU TOGGLE
    // ==========================================
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    
    function toggleMobileMenu() {
        mobileMenuOverlay.classList.toggle('active');
        document.body.style.overflow = mobileMenuOverlay.classList.contains('active') ? 'hidden' : '';
    }
    
    if (menuToggle) menuToggle.addEventListener('click', toggleMobileMenu);
    if (mobileMenuClose) mobileMenuClose.addEventListener('click', toggleMobileMenu);
    if (mobileMenuOverlay) {
        mobileMenuOverlay.addEventListener('click', (e) => {
            if (e.target === mobileMenuOverlay) toggleMobileMenu();
        });
    }
    
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // ==========================================
    // 3. NAVIGATION ACTIVE STATES (SCROLLSPY)
    // ==========================================
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            // Adjust offset for sticky header height (approx 80px)
            if (window.scrollY >= (sectionTop - 120)) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // ==========================================
    // 4. SERVICES FILTER
    // ==========================================
    const filterButtons = document.querySelectorAll('.btn-filter');
    const serviceCards = document.querySelectorAll('.service-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            serviceCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.style.display = 'flex';
                    // Minor entrance animation
                    card.style.animation = 'scaleUp 0.3s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // ==========================================
    // 5. PRICE LIST TABS & LIVE SEARCH (GLOBAL)
    // ==========================================
    const priceTabs = document.querySelectorAll('.btn-price-tab');
    const pricePanels = document.querySelectorAll('.price-panel');
    const priceSearch = document.getElementById('priceSearch');
    const priceItems = document.querySelectorAll('.price-item');
    const priceNoResults = document.getElementById('priceNoResults');
    const priceTabsContainer = document.querySelector('.price-tabs');
    
    let lastActiveTabId = 'hygiene';

    // Tabs Switcher
    priceTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            priceTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const targetTab = tab.getAttribute('data-tab');
            lastActiveTabId = targetTab;
            
            pricePanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.getAttribute('id') === targetTab) {
                    panel.classList.add('active');
                }
            });
            
            // Clear search when switching tabs manually
            if (priceSearch.value !== '') {
                priceSearch.value = '';
                resetSearch();
            }
        });
    });

    // Live Search
    priceSearch.addEventListener('input', () => {
        const query = priceSearch.value.trim().toLowerCase();
        
        if (query.length > 0) {
            // We are searching globally. Hide tab navigation to display all matches
            priceTabsContainer.style.opacity = '0.5';
            priceTabsContainer.style.pointerEvents = 'none';
            
            let matchCount = 0;
            
            // Show all panels so we can search globally
            pricePanels.forEach(panel => {
                panel.classList.add('active');
                let panelHasMatches = false;
                
                const itemsInPanel = panel.querySelectorAll('.price-item');
                itemsInPanel.forEach(item => {
                    const itemName = item.querySelector('.price-info h4').textContent.toLowerCase();
                    const itemDesc = item.querySelector('.price-info p').textContent.toLowerCase();
                    
                    if (itemName.includes(query) || itemDesc.includes(query)) {
                        item.style.display = 'flex';
                        panelHasMatches = true;
                        matchCount++;
                    } else {
                        item.style.display = 'none';
                    }
                });
                
                // Hide entire panel if it contains no matches
                if (!panelHasMatches) {
                    panel.style.display = 'none';
                } else {
                    panel.style.display = 'flex';
                }
            });
            
            // Toggle No Results warning
            if (matchCount === 0) {
                priceNoResults.style.display = 'block';
            } else {
                priceNoResults.style.display = 'none';
            }
        } else {
            // Search is cleared
            resetSearch();
        }
    });
    
    function resetSearch() {
        priceTabsContainer.style.opacity = '1';
        priceTabsContainer.style.pointerEvents = 'auto';
        priceNoResults.style.display = 'none';
        
        pricePanels.forEach(panel => {
            panel.style.display = '';
            panel.classList.remove('active');
            
            // Restore active tab
            if (panel.getAttribute('id') === lastActiveTabId) {
                panel.classList.add('active');
            }
            
            // Restore all list items display state
            const items = panel.querySelectorAll('.price-item');
            items.forEach(item => {
                item.style.display = 'flex';
            });
        });
    }

    // ==========================================
    // 6. BEFORE/AFTER SLIDER (INTERACTIVE)
    // ==========================================
    const slider = document.getElementById('beforeAfterSlider');
    const afterImg = document.getElementById('afterImgContainer');
    const handle = document.getElementById('sliderHandle');
    
    if (slider && afterImg && handle) {
        let isDragging = false;
        
        function setSliderPosition(x) {
            const rect = slider.getBoundingClientRect();
            let position = ((x - rect.left) / rect.width) * 100;
            
            // Constrain between 0% and 100%
            if (position < 0) position = 0;
            if (position > 100) position = 100;
            
            // Update handle location
            handle.style.left = `${position}%`;
            // Update image clip path
            afterImg.style.clipPath = `polygon(${position}% 0, 100% 0, 100% 100%, ${position}% 100%)`;
        }
        
        // Mouse Events
        handle.addEventListener('mousedown', (e) => {
            isDragging = true;
            e.preventDefault();
        });
        
        window.addEventListener('mouseup', () => {
            isDragging = false;
        });
        
        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            setSliderPosition(e.clientX);
        });
        
        // Touch Events (for mobile)
        handle.addEventListener('touchstart', (e) => {
            isDragging = true;
        });
        
        window.addEventListener('touchend', () => {
            isDragging = false;
        });
        
        window.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            // Get touch location coordinate
            const touchX = e.touches[0].clientX;
            setSliderPosition(touchX);
        });
        
        // Click on slider wrapper to snap position
        slider.addEventListener('click', (e) => {
            if (e.target !== handle && !handle.contains(e.target)) {
                setSliderPosition(e.clientX);
            }
        });
    }

    // ==========================================
    // 7. TESTIMONIAL REVIEWS SLIDER
    // ==========================================
    const reviewSlides = document.querySelectorAll('.review-slide');
    const prevReviewBtn = document.getElementById('prevReview');
    const nextReviewBtn = document.getElementById('nextReview');
    const sliderDots = document.getElementById('sliderDots');
    
    let currentSlideIndex = 0;
    let autoSlideInterval;
    
    if (reviewSlides.length > 0) {
        // Create Navigation Dots dynamically
        reviewSlides.forEach((_, index) => {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => showSlide(index));
            sliderDots.appendChild(dot);
        });
        
        const dots = document.querySelectorAll('.dot');
        
        function showSlide(index) {
            reviewSlides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            currentSlideIndex = (index + reviewSlides.length) % reviewSlides.length;
            
            reviewSlides[currentSlideIndex].classList.add('active');
            dots[currentSlideIndex].classList.add('active');
            
            // Reset auto-timer
            startAutoSlide();
        }
        
        function nextSlide() {
            showSlide(currentSlideIndex + 1);
        }
        
        function prevSlide() {
            showSlide(currentSlideIndex - 1);
        }
        
        if (nextReviewBtn) nextReviewBtn.addEventListener('click', nextSlide);
        if (prevReviewBtn) prevReviewBtn.addEventListener('click', prevSlide);
        
        function startAutoSlide() {
            clearInterval(autoSlideInterval);
            autoSlideInterval = setInterval(nextSlide, 6000);
        }
        
        startAutoSlide();
    }

    // ==========================================
    // 8. FAQ ACCORDION
    // ==========================================
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const isActive = question.classList.contains('active');
            
            // Close all other active items
            faqQuestions.forEach(q => {
                q.classList.remove('active');
                const answer = q.nextElementSibling;
                if (answer && answer.classList.contains('faq-answer')) {
                    answer.style.maxHeight = null;
                } else {
                    // Handles the structured faq-item case
                    const parent = q.parentElement;
                    if (parent && parent.classList.contains('faq-item')) {
                        parent.querySelector('.faq-answer').style.maxHeight = null;
                    }
                }
            });
            
            // Toggle clicked item
            const answer = question.nextElementSibling;
            
            if (!isActive) {
                question.classList.add('active');
                
                if (answer && answer.classList.contains('faq-answer')) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                } else {
                    // Handles the structured faq-item case
                    const parent = question.parentElement;
                    if (parent && parent.classList.contains('faq-item')) {
                        const structAnswer = parent.querySelector('.faq-answer');
                        structAnswer.style.maxHeight = structAnswer.scrollHeight + 'px';
                        question.classList.add('active');
                    }
                }
            }
        });
    });

    // ==========================================
    // 9. GALLERY INTERACTIVE SLIDER & LIGHTBOX
    // ==========================================
    const galleryMainImg = document.getElementById('galleryMainImg');
    const galleryMainImgContainer = document.getElementById('galleryMainImgContainer');
    const galleryPrevBtn = document.getElementById('galleryPrevBtn');
    const galleryNextBtn = document.getElementById('galleryNextBtn');
    const galleryItems = document.querySelectorAll('.gallery-scroll .gallery-item');
    
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
    const lightboxNextBtn = document.getElementById('lightboxNextBtn');
    
    // Store image objects: src and alt captions
    const imagesData = [];
    galleryItems.forEach((item, index) => {
        const imgEl = item.querySelector('img');
        imagesData.push({
            src: imgEl.src,
            alt: imgEl.alt || `Фото ${index + 1}`
        });
        
        // Thumbnail click handler
        item.addEventListener('click', () => {
            setActiveGalleryIndex(index);
        });
    });
    
    let activeGalleryIndex = 0;
    
    function setActiveGalleryIndex(index) {
        // Wrap around index boundaries
        activeGalleryIndex = (index + imagesData.length) % imagesData.length;
        
        // Update active class on thumbnails
        galleryItems.forEach((item, idx) => {
            if (idx === activeGalleryIndex) {
                item.classList.add('active');
                // Scroll thumbnail into view smoothly
                item.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            } else {
                item.classList.remove('active');
            }
        });
        
        // Fade transition on main image
        if (galleryMainImg) {
            galleryMainImg.style.opacity = '0';
            setTimeout(() => {
                galleryMainImg.src = imagesData[activeGalleryIndex].src;
                galleryMainImg.alt = imagesData[activeGalleryIndex].alt;
                galleryMainImg.style.opacity = '1';
            }, 150);
        }
        
        // If Lightbox is open, update its content as well
        if (lightbox && lightbox.classList.contains('active')) {
            lightboxImg.src = imagesData[activeGalleryIndex].src;
            lightboxImg.alt = imagesData[activeGalleryIndex].alt;
            lightboxCaption.textContent = imagesData[activeGalleryIndex].alt;
        }
    }
    
    // Prev/Next handlers for main image
    if (galleryPrevBtn) {
        galleryPrevBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid triggering lightbox open
            setActiveGalleryIndex(activeGalleryIndex - 1);
        });
    }
    
    if (galleryNextBtn) {
        galleryNextBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid triggering lightbox open
            setActiveGalleryIndex(activeGalleryIndex + 1);
        });
    }
    
    // Swipe gestures support for main image (mobile)
    let touchStartX = 0;
    let touchEndX = 0;
    
    if (galleryMainImgContainer) {
        galleryMainImgContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        galleryMainImgContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipeGesture();
        }, { passive: true });
    }
    
    function handleSwipeGesture() {
        const swipeThreshold = 50; // min swipe distance in px
        if (touchStartX - touchEndX > swipeThreshold) {
            // Swiped Left -> Next
            setActiveGalleryIndex(activeGalleryIndex + 1);
        } else if (touchEndX - touchStartX > swipeThreshold) {
            // Swiped Right -> Prev
            setActiveGalleryIndex(activeGalleryIndex - 1);
        }
    }
    
    // Lightbox Open/Close
    if (galleryMainImg && lightbox) {
        galleryMainImg.addEventListener('click', () => {
            lightboxImg.src = imagesData[activeGalleryIndex].src;
            lightboxImg.alt = imagesData[activeGalleryIndex].alt;
            lightboxCaption.textContent = imagesData[activeGalleryIndex].alt;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
        
        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            lightboxImg.src = '';
        }
        
        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        
        lightbox.addEventListener('click', (e) => {
            // Close if clicking outside the image or close button
            if (e.target === lightbox || e.target === lightboxClose) {
                closeLightbox();
            }
        });
        
        // Lightbox arrows click
        if (lightboxPrevBtn) {
            lightboxPrevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                setActiveGalleryIndex(activeGalleryIndex - 1);
            });
        }
        
        if (lightboxNextBtn) {
            lightboxNextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                setActiveGalleryIndex(activeGalleryIndex + 1);
            });
        }
        
        // Keyboard arrow/escape controls
        window.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') setActiveGalleryIndex(activeGalleryIndex + 1);
            if (e.key === 'ArrowLeft') setActiveGalleryIndex(activeGalleryIndex - 1);
        });
    }

    // ==========================================
    // 10. DOCTORS CAROUSEL SLIDER
    // ==========================================
    const carouselContainer = document.getElementById('teamCarouselContainer');
    const carouselTrack = document.getElementById('teamCarouselTrack');
    const teamPrevBtn = document.getElementById('teamPrevBtn');
    const teamNextBtn = document.getElementById('teamNextBtn');
    const teamCards = document.querySelectorAll('.team-carousel-track .team-card');
    
    if (carouselTrack && teamCards.length > 0) {
        let currentCarouselIndex = 0;
        
        function getCardsVisibleCount() {
            const width = window.innerWidth;
            if (width > 1024) return 4; // desktop: 4 visible
            if (width > 480) return 2;  // tablet: 2 visible
            return 1;                   // mobile: 1 visible
        }
        
        function updateCarouselPosition() {
            const cardsVisible = getCardsVisibleCount();
            const maxIndex = Math.max(0, teamCards.length - cardsVisible);
            
            if (currentCarouselIndex > maxIndex) currentCarouselIndex = maxIndex;
            if (currentCarouselIndex < 0) currentCarouselIndex = 0;
            
            const cardWidth = teamCards[0].getBoundingClientRect().width;
            const gap = 24; // matches track gap
            
            const offset = currentCarouselIndex * (cardWidth + gap);
            carouselTrack.style.transform = `translateX(-${offset}px)`;
            
            // Enable/disable arrows
            if (teamPrevBtn) teamPrevBtn.disabled = currentCarouselIndex === 0;
            if (teamNextBtn) teamNextBtn.disabled = currentCarouselIndex === maxIndex;
        }
        
        if (teamNextBtn) {
            teamNextBtn.addEventListener('click', () => {
                currentCarouselIndex++;
                updateCarouselPosition();
            });
        }
        
        if (teamPrevBtn) {
            teamPrevBtn.addEventListener('click', () => {
                currentCarouselIndex--;
                updateCarouselPosition();
            });
        }
        
        // Recalculate layout on resize
        window.addEventListener('resize', () => {
            updateCarouselPosition();
        });
        
        // Swipe support on mobile/tablet for team carousel
        let teamTouchStartX = 0;
        let teamTouchEndX = 0;
        
        carouselContainer.addEventListener('touchstart', (e) => {
            teamTouchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        carouselContainer.addEventListener('touchend', (e) => {
            teamTouchEndX = e.changedTouches[0].screenX;
            handleTeamSwipe();
        }, { passive: true });
        
        function handleTeamSwipe() {
            const swipeThreshold = 50;
            if (teamTouchStartX - teamTouchEndX > swipeThreshold) {
                // Swipe Left -> Next
                const cardsVisible = getCardsVisibleCount();
                if (currentCarouselIndex < teamCards.length - cardsVisible) {
                    currentCarouselIndex++;
                    updateCarouselPosition();
                }
            } else if (teamTouchEndX - teamTouchStartX > swipeThreshold) {
                // Swipe Right -> Prev
                if (currentCarouselIndex > 0) {
                    currentCarouselIndex--;
                    updateCarouselPosition();
                }
            }
        }
        
        // Initial setup
        setTimeout(updateCarouselPosition, 200);
    }

    // ==========================================
    // 11. MODALS MANAGEMENT & FORM SUBMISSION
    // ==========================================
    const bookingModal = document.getElementById('bookingModal');
    const bookingModalClose = document.getElementById('bookingModalClose');
    const thanksModal = document.getElementById('thanksModal');
    const thanksModalClose = document.getElementById('thanksModalClose');
    
    const modalSourceService = document.getElementById('modalSourceService');
    const modalSourceDoctor = document.getElementById('modalSourceDoctor');
    const modalSelectionBadge = document.getElementById('modalSelectionBadge');
    const modalSelectionText = document.getElementById('modalSelectionText');
    
    // Open Booking Modal from CTA triggers
    document.body.addEventListener('click', (e) => {
        const trigger = e.target.closest('.open-booking-modal') || e.target.closest('#btnHeaderCta');
        if (!trigger) return;
        
        e.preventDefault();
        
        // Reset selections
        modalSourceService.value = '';
        modalSourceDoctor.value = '';
        modalSelectionBadge.style.display = 'none';
        
        // If triggered from Service Card
        const serviceName = trigger.getAttribute('data-service');
        if (serviceName) {
            modalSourceService.value = serviceName;
            modalSelectionText.textContent = `Услуга: ${serviceName}`;
            modalSelectionBadge.style.display = 'flex';
        }
        
        // If triggered from Doctor Card
        const doctorName = trigger.getAttribute('data-doctor');
        if (doctorName) {
            modalSourceDoctor.value = doctorName;
            modalSelectionText.textContent = `Врач: ${doctorName}`;
            modalSelectionBadge.style.display = 'flex';
        }
        
        // Open Modal
        openModal(bookingModal);
    });
    
    function openModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    if (bookingModalClose) {
        bookingModalClose.addEventListener('click', () => closeModal(bookingModal));
    }
    
    if (thanksModalClose) {
        thanksModalClose.addEventListener('click', () => closeModal(thanksModal));
    }
    
    // Close on overlay clicks
    [bookingModal, thanksModal].forEach(modal => {
        if (!modal) return;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });
    
    // Form submissions
    const heroForm = document.getElementById('heroAppointmentForm');
    const modalForm = document.getElementById('modalAppointmentForm');
    const contactForm = document.getElementById('contactAppointmentForm');
    
    [heroForm, modalForm, contactForm].forEach(form => {
        if (!form) return;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Extract values
            const formData = new FormData(form);
            const name = formData.get('name');
            const phone = formData.get('phone');
            const message = formData.get('message') || '';
            const service = formData.get('service') || formData.get('sourceService') || '';
            const doctor = formData.get('sourceDoctor') || '';
            
            // Console log simulation (could replace with real API / webhook call)
            console.log('--- ОТПРАВЛЕНА ЗАЯВКА НА ЗАКУПКУ ---');
            console.log('Имя:', name);
            console.log('Телефон:', phone);
            console.log('Услуга:', service);
            console.log('Врач:', doctor);
            console.log('Сообщение:', message);
            
            // Integrate with Yandex Metrika goals if script is loaded
            if (window.ym) {
                window.ym(98409641, 'reachGoal', 'zayavka');
            }
            
            // Close booking modal if open
            if (bookingModal.classList.contains('active')) {
                closeModal(bookingModal);
            }
            
            // Reset forms
            form.reset();
            
            // Show Thanks Modal
            openModal(thanksModal);
            
            // Auto hide thanks modal after 4 seconds
            setTimeout(() => {
                if (thanksModal.classList.contains('active')) {
                    closeModal(thanksModal);
                }
            }, 4000);
        });
    });

    // ==========================================
    // 11. PHONE INPUT MASK (SIMPLE VANILLA)
    // ==========================================
    const phoneInputs = document.querySelectorAll('.phone-mask');
    
    phoneInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
            
            if (!x[2]) {
                e.target.value = x[1] === '7' || x[1] === '8' ? '+7 (' : x[1] ? `+7 (${x[1]}` : '';
                return;
            }
            
            let val = '+7 (';
            if (x[1] === '7' || x[1] === '8') {
                val += x[2];
            } else {
                val += x[1] + x[2];
            }
            
            if (x[3]) val += `) ${x[3]}`;
            if (x[4]) val += `-${x[4]}`;
            if (x[5]) val += `-${x[5]}`;
            
            e.target.value = val.substring(0, 18);
        });
        
        input.addEventListener('keydown', (e) => {
            // If deleting selection or backspacing empty braces
            if (e.key === 'Backspace' && (input.value === '+7 (' || input.value.length <= 4)) {
                input.value = '';
            }
        });
    });
    
    // ==========================================
    // 12. FOOTER SERVICES LINKS SCROLL ACTION
    // ==========================================
    const footerServiceLinks = document.querySelectorAll('.footer-service-link');
    footerServiceLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const filterVal = link.getAttribute('data-filter');
            const targetButton = document.querySelector(`.btn-filter[data-filter="${filterVal}"]`);
            
            if (targetButton) {
                // Simulate click on filter button to update state before scroll
                targetButton.click();
            }
        });
    });
});
