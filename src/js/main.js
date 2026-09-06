import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js/+esm';
import { MotionPathPlugin } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/MotionPathPlugin.js/+esm';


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
            // Expand circle, add thick dark border and translucent fill (temporarily disable mix-blend-mode for original effect)
            const isMagnetic = el.classList.contains('magnetic-btn');
            const isProjectBtn = el.classList.contains('project-btn');
            const isInverting = true; // Apply the transparent inverting effect to all buttons!
            gsap.to(cursorCircle, {
                scale: 2.8,
                backgroundColor: isInverting ? "transparent" : "rgba(17, 17, 17, 0.1)",
                borderColor: isInverting ? "#ffffff" : "#111111",
                borderWidth: isInverting ? "2px" : "2px", // Slightly thicker for the pure inversion ring
                mixBlendMode: isInverting ? "difference" : "normal",
                duration: 0.3,
                ease: "back.out(1.5)"
            });
            // Keep dot visible but reset blend mode so it doesn't invert
            gsap.to(cursorDot, {
                mixBlendMode: "normal",
                backgroundColor: el.classList.contains('magnetic-btn') ? "#8B0000" : "#439B9B",
                duration: 0.3
            });
        });
        el.addEventListener('mouseleave', () => {
            // Revert to original ring
            gsap.to(cursorCircle, {
                scale: 1,
                backgroundColor: "rgba(17, 17, 17, 0)",
                borderColor: "#A74635",
                borderWidth: "2px",
                mixBlendMode: "difference",
                duration: 0.3,
                ease: "power2.out",
                clearProps: "backgroundColor"
            });
            gsap.to(cursorDot, {
                mixBlendMode: "difference",
                backgroundColor: "#A74635",
                duration: 0.3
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

                // Auto-scroll directly to the form so it is fully visible
                setTimeout(() => {
                    if (typeof lenis !== 'undefined') {
                        lenis.resize(); // Force recalculation of document height
                        lenis.scrollTo(contactFormContainer, { duration: 1.2, offset: -50 });
                    } else {
                        contactFormContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }, 100);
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
                resumePopup.style.visibility = 'visible';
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
                resumePopup.style.visibility = 'hidden';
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

// --- Hero Navigation Buttons Smooth Scroll ---
const heroConnectBtn = document.getElementById('hero-connect-btn');
if (heroConnectBtn) {
    heroConnectBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById('lets-connect');
        if (target) {
            if (typeof lenis !== 'undefined') {
                lenis.resize();
                lenis.scrollTo(target, { duration: 1.4, offset: -20 });
            } else {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
}

const viewProjectsBtn = document.getElementById('view-projects-btn');
if (viewProjectsBtn) {
    viewProjectsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById('p1');
        if (target) {
            if (typeof lenis !== 'undefined') {
                lenis.resize();
                lenis.scrollTo(target, { duration: 1.2, offset: -20 });
            } else {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
}

// --- Engineering Snapshot Stacked Carousel ---
const statusCardsData = [
    {
        title: "About Me",
        entity: "Army Brat. Builder.",
        copy: "I grew up moving between places, which taught me to adapt quickly and stay curious. That curiosity eventually led me to technology — from wondering how things work to wanting to build things myself.\n\nI like taking ideas from architecture to deployment: AI platforms, mobile products, real-world systems, and tools people can actually use.",
        badge: "About"
    },

    {
        title: "Impact",
        entity: "SHG Digital Record Platform",
        copy: "• 5 Self Help Groups\n• 50+ active users\n• English & Marathi\n• AI-powered workflows",
        badge: "Real Users"
    },

    {
        title: "Achievements",
        entity: "3× National Hackathon Winner",
        copy: "• Flipkart Grid — Round 2\n• National Prompt Engineering Winner\n• Built production-ready solutions under tight deadlines",
        badge: "Recognition"
    },

    {
        title: "Currently Building",
        entity: "MicroFlow",
        copy: "Production-grade ML experimentation platform powered by Agentic AI engineering co-pilots, FastAPI, and the Google Gemini API.",
        badge: "In Progress"
    }
];

const snapStack = document.getElementById('snap-stack');
const snapPrev = document.getElementById('snap-prev');
const snapNext = document.getElementById('snap-next');

if (snapStack) {
    // Generate Cards
    statusCardsData.forEach((data, index) => {
        const card = document.createElement('div');
        card.className = "snap-card absolute inset-0 bg-surface border border-border/70 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col justify-center cursor-pointer will-change-transform";
          card.style.willChange = "transform, opacity, z-index";
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-3 sm:mb-4">
                    <p class="text-[11px] sm:text-[13px] uppercase tracking-[0.15em] text-textMain font-bold" style="font-family: 'Cinzel', serif;">${data.title}</p>
                    <span class="rounded-full bg-surface/80 border border-border/50 px-2 sm:px-3 py-1 text-[9px] sm:text-[10px] text-primary uppercase tracking-widest font-mono shadow-sm shrink-0 ml-2">${data.badge}</span>
                </div>
                <h3 class="text-xl sm:text-2xl font-bold text-textMain leading-tight uppercase mt-2" style="font-family: 'Cinzel', serif;">${data.entity}</h3>
            </div>
            <p class="whitespace-pre-line text-[11px] sm:text-[13px] text-textMuted leading-relaxed mt-4 uppercase tracking-wider font-medium" style="font-family: 'Cinzel', serif;">${data.copy}</p>
        `;
        snapStack.appendChild(card);
    });

    const cards = Array.from(document.querySelectorAll('.snap-card'));
    let currentIndex = 0;
    const totalCards = cards.length;
    let autoPlayTimer;

    function updateStack(direction = 1) {
        cards.forEach((card, i) => {
            let diff = (i - currentIndex + totalCards) % totalCards;

            if (diff === 0) {
                // Front card: Active and fully visible
                if (direction === -1) {
                    // Flying in from bottom back to top
                    gsap.fromTo(card,
                        { x: 0, y: 120, scale: 0.95, opacity: 0.9, zIndex: 11 },
                        { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 10, duration: 0.8, ease: "power3.out", pointerEvents: 'auto' }
                    );
                } else {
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
                }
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
                if (direction === 1) {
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
                    // Going backwards: just move it silently to the back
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
        updateStack(1);
        resetAutoPlay();
    }

    function prevCard() {
        currentIndex = (currentIndex - 1 + totalCards) % totalCards;
        updateStack(-1);
        resetAutoPlay();
    }

    function resetAutoPlay() {
        clearTimeout(autoPlayTimer);
        // Give the "About Me" card (index 0) more time to read
        const delay = currentIndex === 0 ? 5000 : 4500;
        autoPlayTimer = setTimeout(nextCard, delay);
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

// --- Tech Stack Animations ---
const techCards = document.querySelectorAll('.tech-card');
if (techCards.length > 0) {
    gsap.from(techCards, {
        scrollTrigger: {
            trigger: "#tech-stack-section",
            start: "top 75%",
            toggleActions: "play none none reverse"
        },
        y: 60,
        opacity: 0,
        rotationX: -15,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        transformOrigin: "center bottom"
    });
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

    const isMobile = window.innerWidth < 1024;
    const mobileLeftX = Math.max(35, window.innerWidth * 0.18);
    const mobileRightX = Math.min(window.innerWidth - 35, window.innerWidth * 0.82);

    headings.forEach((heading, i) => {
        const coords = getCoords(heading);
        let targetX = coords.x - 40;
        const targetY = coords.y;

        // Force a pronounced zig-zag flight path across the screen on mobile/tablet
        if (isMobile) {
            targetX = (i % 2 === 0) ? mobileRightX : mobileLeftX;
        }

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


// --- Monte Carlo Simulation Logic ---
(function () {
    const TOTAL = 10000;
    const BATCH = 40; // points drawn per animation frame

    const canvas = document.getElementById('mcCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const piValueEl = document.getElementById('piValue');
    const nValueEl = document.getElementById('nValue');
    const errValueEl = document.getElementById('errValue');
    const progressFill = document.getElementById('progressFill');
    const runBtn = document.getElementById('runBtn');
    const card = document.getElementById('mcCard');

    if (!canvas) return; // Exit if not on page

    const W = canvas.width, H = canvas.height;
    const CX = W / 2, CY = H / 2;
    const R = W / 2 - 8;

    let inside = 0, total = 0, rafId = null, started = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function drawStatic() {
        ctx.clearRect(0, 0, W, H);

        // faint inner grid
        ctx.strokeStyle = 'rgba(44,90,138,0.35)';
        ctx.lineWidth = 1;
        const step = W / 8;
        for (let i = 1; i < 8; i++) {
            ctx.beginPath();
            ctx.moveTo(i * step, 0); ctx.lineTo(i * step, H);
            ctx.moveTo(0, i * step); ctx.lineTo(W, i * step);
            ctx.stroke();
        }

        // square bounds
        ctx.strokeStyle = 'rgba(159,184,207,0.55)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(CX - R, CY - R, R * 2, R * 2);

        // dashed inscribed circle
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#EAF3FB';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(CX, CY, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // center crosshair
        ctx.strokeStyle = 'rgba(159,184,207,0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(CX - 6, CY); ctx.lineTo(CX + 6, CY);
        ctx.moveTo(CX, CY - 6); ctx.lineTo(CX, CY + 6);
        ctx.stroke();
    }

    function plotPoint(px, py, isInside) {
        ctx.fillStyle = isInside ? '#F2B84B' : '#4E7AAE';
        ctx.globalAlpha = isInside ? 0.9 : 0.55;
        ctx.beginPath();
        ctx.arc(px, py, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    function updateReadout() {
        const estimate = total > 0 ? (4 * inside / total) : 0;
        const error = total > 0 ? Math.abs(estimate - Math.PI) / Math.PI * 100 : 0;
        piValueEl.textContent = total > 0 ? estimate.toFixed(5) : 'â€”';
        nValueEl.textContent = total.toLocaleString();
        errValueEl.textContent = total > 0 ? error.toFixed(2) + '%' : 'â€”';
        progressFill.style.width = (total / TOTAL * 100) + '%';
    }

    function step() {
        const batchSize = reducedMotion ? TOTAL : BATCH;
        for (let i = 0; i < batchSize && total < TOTAL; i++) {
            const x = Math.random() * 2 - 1;
            const y = Math.random() * 2 - 1;
            const isInside = (x * x + y * y) <= 1;
            if (isInside) inside++;
            total++;

            const px = CX + x * R;
            const py = CY + y * R;
            plotPoint(px, py, isInside);
        }
        updateReadout();

        if (total < TOTAL) {
            rafId = requestAnimationFrame(step);
        } else {
            runBtn.disabled = false;
            runBtn.textContent = 'Run again';
        }
    }

    function reset() {
        if (rafId) cancelAnimationFrame(rafId);
        inside = 0; total = 0;
        drawStatic();
        updateReadout();
    }

    function run() {
        reset();
        runBtn.disabled = true;
        runBtn.textContent = 'Running...';
        rafId = requestAnimationFrame(step);
    }

    runBtn.addEventListener('click', run);
    drawStatic();
    updateReadout();

    // Auto-run once when the widget scrolls into view
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !started) {
                    started = true;
                    run();
                    io.disconnect();
                }
            });
        }, { threshold: 0.4 });
        io.observe(card);
    }
})();

// --- Magnetic Button & Radial Fill Logic ---
const magneticWrappers = document.querySelectorAll('.magnetic-btn-wrapper');

magneticWrappers.forEach(wrapper => {
    const btn = wrapper.querySelector('.magnetic-btn');

    wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const x = e.clientX - rect.left; // x position within the element
        const y = e.clientY - rect.top;  // y position within the element

        // Update CSS variables for the radial fill center
        btn.style.setProperty('--x', `${x}px`);
        btn.style.setProperty('--y', `${y}px`);

        // Calculate magnetic pull (move button slightly towards mouse)
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const moveX = (x - centerX) * 0.4; // Magnetic strength (0.4)
        const moveY = (y - centerY) * 0.4;

        gsap.to(btn, {
            x: moveX,
            y: moveY,
            duration: 0.5,
            ease: "power2.out"
        });
    });

    wrapper.addEventListener('mouseleave', (e) => {
        // Snap back to original position
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "elastic.out(1, 0.3)" // Bouncy spring effect
        });

        // Set the exit point for the radial fill
        const rect = wrapper.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        btn.style.setProperty('--x', `${x}px`);
        btn.style.setProperty('--y', `${y}px`);
    });
});

// --- Project Image/Architecture Toggle Logic ---
function initProjectToggles() {
    const visualContainers = document.querySelectorAll('.project-visuals');
    
    visualContainers.forEach(container => {
        const previewBtn = container.querySelector('[data-target="preview"]');
        const archBtn = container.querySelector('[data-target="architecture"]');
        const pill = container.querySelector('.toggle-pill');
        
        const previewContent = container.querySelector('.preview-content');
        const archContent = container.querySelector('.architecture-content');
        
        if(!previewBtn || !archBtn || !pill || !previewContent || !archContent) return;
        
        previewBtn.addEventListener('click', () => {
            // Move pill to left
            pill.style.transform = 'translateX(0)';
            
            // Update text colors
            previewBtn.classList.add('text-primary');
            previewBtn.classList.remove('text-textMuted');
            archBtn.classList.add('text-textMuted');
            archBtn.classList.remove('text-primary');
            
            // Crossfade content
            previewContent.style.opacity = '1';
            previewContent.style.pointerEvents = 'auto';
            previewContent.classList.remove('absolute', 'top-0', 'left-0', 'w-full');
            previewContent.classList.add('relative');
            
            archContent.style.opacity = '0';
            archContent.style.pointerEvents = 'none';
            archContent.classList.remove('relative');
            archContent.classList.add('absolute', 'top-0', 'left-0', 'w-full');
        });
        
        archBtn.addEventListener('click', () => {
            // Move pill to right (assuming it takes up 50% width)
            pill.style.transform = 'translateX(100%)';
            
            // Update text colors
            archBtn.classList.add('text-primary');
            archBtn.classList.remove('text-textMuted');
            previewBtn.classList.add('text-textMuted');
            previewBtn.classList.remove('text-primary');
            
            // Crossfade content
            archContent.style.opacity = '1';
            archContent.style.pointerEvents = 'auto';
            archContent.classList.remove('absolute', 'top-0', 'left-0', 'w-full');
            archContent.classList.add('relative');
            
            previewContent.style.opacity = '0';
            previewContent.style.pointerEvents = 'none';
            previewContent.classList.remove('relative');
            previewContent.classList.add('absolute', 'top-0', 'left-0', 'w-full');
        });
    });
}

// Call on load
window.addEventListener('DOMContentLoaded', initProjectToggles);


// --- Generic Image Carousel Logic ---
function initCarousels() {
    const carousels = document.querySelectorAll('.project-carousel');
    carousels.forEach(carousel => {
        const track = carousel.querySelector('.carousel-track');
        const images = track.querySelectorAll('img');
        const prevBtn = carousel.querySelector('.carousel-prev');
        const nextBtn = carousel.querySelector('.carousel-next');
        const dotsContainer = carousel.querySelector('.carousel-dots');
        
        if (!track || images.length <= 1) {
            if(prevBtn) prevBtn.style.display = 'none';
            if(nextBtn) nextBtn.style.display = 'none';
            if(dotsContainer) dotsContainer.style.display = 'none';
            return;
        }
        
        let currentIndex = 0;
        
        // Create dots
        images.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.className = `w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === 0 ? 'bg-primary w-3' : 'bg-textMuted/50 cursor-pointer hover:bg-textMuted'}`;
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        });
        
        const dots = dotsContainer.querySelectorAll('div');
        
        function updateDots() {
            dots.forEach((dot, i) => {
                if (i === currentIndex) {
                    dot.className = 'w-3 h-1.5 rounded-full bg-primary transition-all duration-300';
                } else {
                    dot.className = 'w-1.5 h-1.5 rounded-full bg-textMuted/50 cursor-pointer hover:bg-textMuted transition-all duration-300';
                }
            });
        }
        
        function goToSlide(index) {
            currentIndex = index;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            updateDots();
        }
        
        prevBtn.addEventListener('click', () => {
            currentIndex = (currentIndex > 0) ? currentIndex - 1 : images.length - 1;
            goToSlide(currentIndex);
        });
        
        nextBtn.addEventListener('click', () => {
            currentIndex = (currentIndex < images.length - 1) ? currentIndex + 1 : 0;
            goToSlide(currentIndex);
        });
    });
}

window.addEventListener('DOMContentLoaded', initCarousels);
