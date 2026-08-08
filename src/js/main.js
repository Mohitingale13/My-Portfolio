import '../css/style.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';


gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// Initialize Lenis for smooth scrolling (fixes touchpad jitter)
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

lenis.stop(); // Prevent scrolling during intro

const introTl = gsap.timeline({
    onComplete: () => {
        lenis.start(); // Allow scrolling after intro
        document.getElementById('preloader').style.pointerEvents = 'none';
    }
});

introTl
    // 1. Reveal words from bottom sequentially
    .to('.intro-word', {
        y: '0%',
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.2, // Increased stagger so they appear distinctly one after another
        delay: 0.2
    })
    // 2. Animate line in
    .to('#intro-line', {
        scaleX: 1,
        duration: 0.6,
        ease: 'power3.inOut'
    }, '-=0.2') // Start line a bit early as the last word is arriving
    // 3. Pause for a moment to let user read
    .to({}, { duration: 0.8 })
    // 4. Animate line out
    .to('#intro-line', {
        scaleX: 0,
        duration: 0.5,
        ease: 'power3.inOut'
    })
    // 5. Hide words by moving them up sequentially in the same order
    .to('.intro-word', {
        y: '-120%',
        duration: 0.6,
        ease: 'power3.in',
        stagger: 0.15
    }, '-=0.3')
    // 6. Slide preloader away
    .to('#preloader', {
        y: '-100%',
        duration: 1,
        ease: 'power3.inOut'
    }, '-=0.1')
    // 7. Fade in custom cursor
    .to('#cursor-dot, #cursor-circle', {
        opacity: 1,
        duration: 0.5,
        ease: 'power2.out'
    }, '-=0.5')
    // 8. Fade in scroll indicator
    .to('#scroll-indicator', {
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out'
    }, '-=0.2');

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);





// --- Custom Cursor Logic ---
const cursorDot = document.getElementById('cursor-dot');
const cursorCircle = document.getElementById('cursor-circle');

if (cursorDot && cursorCircle) {
    // Quick GSAP setters for maximum performance (avoids layout thrashing)
    const setDotX = gsap.quickSetter(cursorDot, "x", "px");
    const setDotY = gsap.quickSetter(cursorDot, "y", "px");

    window.addEventListener('mousemove', (e) => {
        // Move dot instantly
        setDotX(e.clientX);
        setDotY(e.clientY);

        // Move circle with a nice smooth trailing effect (restoring the distance)
        gsap.to(cursorCircle, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.4,
            ease: "power2.out"
        });
    });

    // Add slight hover effect for interactive elements
    const interactives = document.querySelectorAll('a, button, .interactive-element, .contact-input');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
            // Expand circle, add thick dark border and translucent fill
            gsap.to(cursorCircle, { 
                scale: 2.2, 
                backgroundColor: "rgba(17, 17, 17, 0.1)", 
                borderColor: "#111111", 
                borderWidth: "3px",
                duration: 0.3,
                ease: "back.out(1.5)"
            });
        });
        el.addEventListener('mouseleave', () => {
            // Revert to original teal ring
            gsap.to(cursorCircle, { 
                scale: 1, 
                backgroundColor: "rgba(17, 17, 17, 0)", 
                borderColor: "#439B9B", 
                borderWidth: "2px",
                duration: 0.3,
                ease: "power2.out",
                clearProps: "backgroundColor" // Cleans up inline background
            });
        });
    });
}

// --- Contact Form Logic ---
const openContactBtn = document.getElementById('open-contact-btn');
const cancelContactBtn = document.getElementById('cancel-contact-btn');
const contactFormContainer = document.getElementById('contact-form-container');

if (openContactBtn && contactFormContainer && cancelContactBtn) {
    openContactBtn.addEventListener('click', () => {
        // Hide button and remove from flow
        gsap.to(openContactBtn, {
            opacity: 0,
            duration: 0.2,
            onComplete: () => {
                openContactBtn.style.pointerEvents = 'none';
                openContactBtn.style.display = 'none';
            }
        });

        // Show form morphing from button
        gsap.to(contactFormContainer, {
            display: "block",
            opacity: 1,
            scale: 1,
            duration: 0.4,
            delay: 0.1, // Wait just a moment for the button to disappear
            ease: "power3.out",
            onStart: () => {
                contactFormContainer.style.pointerEvents = 'auto';

                // Auto-scroll if the form extends below the viewport
                setTimeout(() => {
                    const rect = contactFormContainer.getBoundingClientRect();
                    const paddingBottom = 40;
                    if (rect.bottom > window.innerHeight) {
                        const scrollAmount = rect.bottom - window.innerHeight + paddingBottom;
                        if (typeof lenis !== 'undefined') {
                            lenis.scrollTo(window.scrollY + scrollAmount, { duration: 0.8 });
                        } else {
                            window.scrollBy({ top: scrollAmount, behavior: 'smooth' });
                        }
                    }
                }, 50);
            }
        });
    });

    cancelContactBtn.addEventListener('click', () => {
        // Hide form morphing back
        gsap.to(contactFormContainer, {
            opacity: 0,
            scale: 0.95,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => {
                contactFormContainer.style.pointerEvents = 'none';
                contactFormContainer.style.display = 'none';
            }
        });

        // Show button
        gsap.to(openContactBtn, {
            display: "block",
            opacity: 1,
            duration: 0.3,
            delay: 0.2, // Wait for the form to almost disappear
            onStart: () => {
                openContactBtn.style.pointerEvents = 'auto';
            }
        });
    });

    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-contact-btn');
    const statusText = document.getElementById('contact-form-status');

    if (form && submitBtn && statusText) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData(form);

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="animate-pulse">Sending...</span>';
            statusText.classList.add('hidden');

            try {
                const response = await fetch("https://formsubmit.co/ajax/mohitpraviningale13@gmail.com", {
                    method: "POST",
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    form.reset();
                    submitBtn.innerHTML = '<span>Sent!</span>';
                    submitBtn.classList.replace('bg-primary', 'bg-secondary');
                    statusText.textContent = "Your message was sent successfully.";
                    statusText.className = "mt-4 text-xs text-center text-secondary block";

                    setTimeout(() => {
                        cancelContactBtn.click();
                        setTimeout(() => {
                            submitBtn.disabled = false;
                            submitBtn.innerHTML = '<span>Send</span>';
                            submitBtn.classList.replace('bg-secondary', 'bg-primary');
                            statusText.classList.add('hidden');
                        }, 500);
                    }, 3000);
                } else {
                    throw new Error("Failed to send");
                }
            } catch (error) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Send</span>';
                statusText.textContent = "Oops! Something went wrong.";
                statusText.className = "mt-4 text-xs text-center text-primary block";
            }
        });
    }
}

// --- Resume Popup Logic ---
const resumeBtn = document.getElementById('resume-btn');
const closeResumeBtn = document.getElementById('close-resume-btn');
const resumePopup = document.getElementById('resume-popup');

let isResumeOpen = false;

if (resumeBtn && closeResumeBtn && resumePopup) {
    const openResume = () => {
        isResumeOpen = true;

        // Hide button but keep layout space
        gsap.to(resumeBtn, {
            opacity: 0,
            duration: 0.2,
            onComplete: () => {
                resumeBtn.style.pointerEvents = 'none';
            }
        });

        // Show popup overlaying the button area
        gsap.to(resumePopup, {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: "power3.out",
            onStart: () => {
                resumePopup.style.pointerEvents = 'auto';

                // Auto-scroll if the popup extends below the viewport
                setTimeout(() => {
                    const rect = resumePopup.getBoundingClientRect();
                    const paddingBottom = 40; // Extra padding for breathing room
                    if (rect.bottom > window.innerHeight) {
                        const scrollAmount = rect.bottom - window.innerHeight + paddingBottom;
                        if (typeof lenis !== 'undefined') {
                            lenis.scrollTo(window.scrollY + scrollAmount, { duration: 0.8 });
                        } else {
                            window.scrollBy({ top: scrollAmount, behavior: 'smooth' });
                        }
                    }
                }, 50);
            }
        });
    };

    const closeResume = () => {
        isResumeOpen = false;

        // Hide popup
        gsap.to(resumePopup, {
            opacity: 0,
            scale: 0.95,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => {
                resumePopup.style.pointerEvents = 'none';
            }
        });

        // Show button
        gsap.to(resumeBtn, {
            opacity: 1,
            duration: 0.3,
            delay: 0.1,
            onStart: () => {
                resumeBtn.style.pointerEvents = 'auto';
            }
        });
    };

    resumeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (isResumeOpen) {
            closeResume();
        } else {
            openResume();
        }
    });

    closeResumeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeResume();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (isResumeOpen && !resumePopup.contains(e.target) && !resumeBtn.contains(e.target)) {
            closeResume();
        }
    });
}

// --- Engineering Snapshot Stacked Carousel ---
const statusCardsData = [
    {
        title: "Currently Building",
        entity: "MicroFlow<br>🧠",
        copy: "ML experimentation platform with AI-powered analysis, RAG, and model interpretability.",
        badge: "Active"
    },
    {
        title: "Achievements",
        entity: "3× National Hackathon Winner",
        copy: "Also qualified for Flipkart Grid Round 2 and won a national Prompt Engineering competition.",
        badge: "Recognized"
    },
    {
        title: "Impact",
        entity: "50+ Active Users<br>🚀",
        copy: "SHG platform adopted by five Self Help Groups across rural Maharashtra.",
        badge: "Real Users"
    },
    {
        title: "Open Source",
        entity: "WorthIt<br>🛍️",
        copy: "Privacy-first Chrome extension that transforms online prices into hours of work across major Indian e-commerce sites.",
        badge: "Open Source"
    },
    {
        title: "Shipped Products",
        entity: "4 Production Projects<br>💻",
        copy: "Built and deployed software spanning AI platforms, browser extensions, mobile apps, and real-time systems.",
        badge: "Live"
    }
];

const snapStack = document.getElementById('snap-stack');
const snapPrev = document.getElementById('snap-prev');
const snapNext = document.getElementById('snap-next');

if (snapStack) {
    // Generate Cards
    statusCardsData.forEach((data, index) => {
        const card = document.createElement('div');
        card.className = "snap-card absolute inset-0 glass-surface border border-border/70 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col justify-between cursor-pointer";
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-3 sm:mb-4">
                    <p class="text-[11px] sm:text-[13px] uppercase tracking-[0.15em] text-textMain font-bold" style="font-family: 'Cinzel', serif;">${data.title}</p>
                    <span class="rounded-full bg-surface/80 border border-border/50 px-2 sm:px-3 py-1 text-[9px] sm:text-[10px] text-primary uppercase tracking-widest font-mono shadow-sm shrink-0 ml-2">${data.badge}</span>
                </div>
                <h3 class="text-xl sm:text-2xl font-bold text-textMain leading-tight uppercase mt-2" style="font-family: 'Cinzel', serif;">${data.entity}</h3>
            </div>
            <p class="text-[11px] sm:text-[13px] text-textMuted leading-relaxed mt-4 uppercase tracking-wider font-medium" style="font-family: 'Cinzel', serif;">${data.copy}</p>
        `;
        snapStack.appendChild(card);
    });

    const cards = Array.from(document.querySelectorAll('.snap-card'));
    let currentIndex = 0;
    const totalCards = cards.length;
    let autoPlayTimer;

    function updateStack() {
        cards.forEach((card, i) => {
            let diff = (i - currentIndex + totalCards) % totalCards;

            if (diff === 0) {
                // Front card: Active and fully visible
                gsap.to(card, {
                    x: 0,
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    zIndex: 10,
                    duration: 0.8,
                    ease: "power3.out",
                    pointerEvents: 'auto'
                });
            } else if (diff === 1) {
                // Second card: Peeking out top-right
                gsap.to(card, {
                    x: 14,
                    y: -14,
                    scale: 0.95,
                    opacity: 1,
                    zIndex: 9,
                    duration: 0.8,
                    ease: "power3.out",
                    pointerEvents: 'none'
                });
            } else if (diff === 2) {
                // Third card: Peeking further top-right
                gsap.to(card, {
                    x: 28,
                    y: -28,
                    scale: 0.9,
                    opacity: 1,
                    zIndex: 8,
                    duration: 0.8,
                    ease: "power3.out",
                    pointerEvents: 'none'
                });
            } else if (diff === totalCards - 1) {
                // Card that just left the front
                gsap.to(card, {
                    keyframes: [
                        // Step 1: Drop straight down
                        {
                            x: 0,
                            y: 120,       // Drops down (increase this if you want it to fall further)
                            scale: 0.95,
                            opacity: 0.9, // Stays mostly visible while dropping
                            zIndex: 11,   // Keeps it ABOVE the stack while falling
                            duration: 0.4,
                            ease: "power2.out"
                        },
                        // Step 2: Loop back behind the stack
                        {
                            x: 42,        // Matches your hidden back card X position
                            y: -42,       // Matches your hidden back card Y position
                            scale: 0.85,  // Shrinks to the back card size
                            opacity: 0,   // Fades out as it tucks away
                            zIndex: 1,    // Drops BEHIND all other cards
                            duration: 0.4,
                            ease: "power2.inOut"
                        }
                    ],
                    pointerEvents: 'none'
                });
            } else {
                // Hidden back cards: Move them to the back of the stack invisibly
                gsap.to(card, {
                    x: 42,
                    y: -42,
                    scale: 0.85,
                    opacity: 0,
                    zIndex: 1,
                    duration: 0.8,
                    ease: "power3.out",
                    pointerEvents: 'none'
                });
            }
        });
    }

    function nextCard() {
        currentIndex = (currentIndex + 1) % totalCards;
        updateStack();
        resetAutoPlay();
    }

    function prevCard() {
        currentIndex = (currentIndex - 1 + totalCards) % totalCards;
        updateStack();
        resetAutoPlay();
    }

    function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextCard, 3500); // Auto-advance every 3.5s
    }

    // Event Listeners
    if (snapNext) snapNext.addEventListener('click', (e) => { e.stopPropagation(); nextCard(); });
    if (snapPrev) snapPrev.addEventListener('click', (e) => { e.stopPropagation(); prevCard(); });
    snapStack.addEventListener('click', nextCard);

    // Initial render
    updateStack();

    // Wait for the 4s preloader to finish before starting autoplay
    setTimeout(() => {
        resetAutoPlay();
    }, 4000);
}

// --- Flight Path Animation ---
function initFlightPath() {
    const plane = document.getElementById('plane-follower');
    const planeInner = document.getElementById('plane-inner');
    const startBtn = document.getElementById('view-projects-btn');
    const headings = document.querySelectorAll('.project-heading');

    if (!plane || !planeInner || !startBtn || headings.length === 0) return;

    if (plane.flightScrollTrigger) {
        plane.flightScrollTrigger.kill();
    }
    gsap.killTweensOf(plane);

    const getCoords = (el) => {
        const rect = el.getBoundingClientRect();
        return {
            x: rect.left + window.scrollX + (rect.width / 2),
            y: rect.top + window.scrollY + (rect.height / 2)
        };
    };

    const startRect = startBtn.getBoundingClientRect();
    // Top right corner of the button
    const startX = startRect.right + window.scrollX;
    const startY = startRect.top + window.scrollY;

    gsap.set(plane, {
        x: startX,
        y: startY,
        xPercent: -50,
        yPercent: -50,
        rotation: -45,
        opacity: 1
    });

    planeInner.style.transform = 'rotate(45deg)';

    const tl = gsap.timeline({
        id: "flightTimeline"
    });

    let previousX = startX;
    let previousY = startY;
    let totalDistance = 0;

    headings.forEach((heading, i) => {
        const coords = getCoords(heading);
        const targetX = coords.x - 40;
        const targetY = coords.y;

        const distance = targetY - previousY;
        const isFlyingRight = targetX > previousX;
        const maxRotation = isFlyingRight ? 60 : 120;

        const label = "segment" + i;
        tl.add(label, totalDistance);

        // By setting duration to exact pixel distance, 1s of timeline = 1px of scroll
        tl.fromTo(plane, { y: previousY }, { y: targetY, ease: "none", duration: distance }, label);
        tl.fromTo(plane, { x: previousX }, { x: targetX, ease: "sine.inOut", duration: distance }, label);

        const startRot = (i === 0) ? -45 : 90;
        tl.fromTo(plane,
            { rotation: startRot },
            {
                keyframes: {
                    "50%": { rotation: maxRotation, ease: "sine.out" },
                    "100%": { rotation: 90, ease: "sine.in" }
                },
                duration: distance
            },
            label
        );

        previousX = targetX;
        previousY = targetY;
        totalDistance += distance;
    });

    // Fly off screen after the last project
    const finalX = previousX + (previousX > window.innerWidth / 2 ? 600 : -600);
    const finalRot = previousX > window.innerWidth / 2 ? 45 : 135;
    const flyOffDistance = 600;
    const flyOffLabel = "flyOff";

    tl.add(flyOffLabel, totalDistance);
    tl.fromTo(plane, { y: previousY }, { y: previousY + flyOffDistance, ease: "none", duration: flyOffDistance }, flyOffLabel);
    tl.fromTo(plane, { x: previousX }, { x: finalX, ease: "power1.in", duration: flyOffDistance }, flyOffLabel);
    tl.fromTo(plane, { rotation: 90 }, { rotation: finalRot, ease: "power1.in", duration: flyOffDistance }, flyOffLabel);
    tl.fromTo(plane, { opacity: 1 }, { opacity: 0, ease: "power2.in", duration: flyOffDistance }, flyOffLabel);

    totalDistance += flyOffDistance;

    const st = ScrollTrigger.create({
        trigger: document.body,
        start: () => `top+=${startY} center`,
        end: () => `top+=${startY + totalDistance} center`,
        scrub: 1,
        animation: tl,
        id: "flightTrigger",
        onUpdate: (self) => {
            if (self.progress <= 0.001) {
                // Plane is fully parked at origin. Force face forward.
                planeInner.style.transform = 'rotate(45deg)';
            } else if (self.direction === -1) {
                planeInner.style.transform = 'rotate(225deg)';
            } else {
                planeInner.style.transform = 'rotate(45deg)';
            }
        }
    });

    plane.flightScrollTrigger = st;
}

// Initialize when layout is fully rendered
window.addEventListener('load', () => {
    // Small delay to ensure Lenis and layout shifts are resolved
    setTimeout(initFlightPath, 100);
});

// Handle Resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        initFlightPath();
    }, 200);
});
