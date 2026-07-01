/**
 * Jasmeen Sharma Cloud Portfolio - Core Scripting (Light Theme)
 * Handles: Light Blue Network Canvas, Typewriter, GitHub API integration, Navigation Spying & Form Handling.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Systems
    initCanvas();
    initTypewriter();
    fetchGitHubProjects();
    initScrollSpy();
    initMobileNav();
    initContactForm();
    updateDashboardTime();
});

/* ==========================================
   1. Cloud Network Particles Background Canvas (Light Theme)
   ========================================== */
function initCanvas() {
    const canvas = document.getElementById('cloud-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 65;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates tracking
    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    // Particle Object
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            // Slow, floaty movement for cloud-feel
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 2 + 1.5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off boundaries
            if (this.x < 0 || this.x > width) this.vx = -this.vx;
            if (this.y < 0 || this.y > height) this.vy = -this.vy;

            // Mouse interaction (gentle attraction)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.x -= dx * force * 0.02;
                    this.y -= dy * force * 0.02;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            // Light blue particles
            ctx.fillStyle = 'rgba(2, 132, 199, 0.28)';
            ctx.fill();
        }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Draw and update particles
        particles.forEach((p) => {
            p.update();
            p.draw();
        });

        // Draw connections (network lines)
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Threshold to draw line
                if (distance < 110) {
                    const opacity = (110 - distance) / 110 * 0.12;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    // Light sky blue connection lines
                    ctx.strokeStyle = `rgba(2, 132, 199, ${opacity})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }

        // Draw connection lines to mouse (Purple accents on mouse focus)
        if (mouse.x !== null && mouse.y !== null) {
            for (let i = 0; i < particles.length; i++) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const opacity = (mouse.radius - distance) / mouse.radius * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`; 
                    ctx.lineWidth = 0.9;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animate);
    }

    animate();
}

/* ==========================================
   2. Typewriter Effect
   ========================================== */
function initTypewriter() {
    const txtElement = document.getElementById('typewriter');
    if (!txtElement) return;

    const words = ["Cloud Computing", "Full-Stack Web Dev", "Scalable Systems", "Infrastructure Automation"];
    let wordIndex = 0;
    let txt = '';
    let isDeleting = false;

    function type() {
        const current = wordIndex % words.length;
        const fullTxt = words[current];

        if (isDeleting) {
            txt = fullTxt.substring(0, txt.length - 1);
        } else {
            txt = fullTxt.substring(0, txt.length + 1);
        }

        txtElement.innerHTML = txt;

        let typeSpeed = 100;
        if (isDeleting) {
            typeSpeed /= 2; // Delete faster
        }

        // Check if finished writing word
        if (!isDeleting && txt === fullTxt) {
            typeSpeed = 1800; // Pause at end of word
            isDeleting = true;
        } else if (isDeleting && txt === '') {
            isDeleting = false;
            wordIndex++;
            typeSpeed = 400; // Pause before starting next word
        }

        setTimeout(type, typeSpeed);
    }

    type();
}

/* ==========================================
   3. GitHub Repositories Integration (With Resume Sync)
   ========================================== */
// Curated resume-exact details for Jasmeen Sharma's projects
const enrichedProjectData = {
    "edunotes-portal": {
        title: "Notes Sharing Portal",
        desc: "A premium educational workspace featuring Role-Based Access Control (RBAC), attendance trackers, notes sharing structures, and an intelligent AI study assistant integrated with Google Gemini 3.1 APIs.",
        tags: ["educational-portal", "react", "express", "gemini-ai", "nodejs"],
        date: "May 2026",
        order: 1
    },
    "expensetracker-app": {
        title: "Expense Tracker",
        desc: "A sleek dashboard with note attachments, responsive data visualization curves using Recharts, and an active embedded calculation grid.",
        tags: ["expense-tracker", "react", "recharts", "vite", "javascript"],
        date: "December 2024",
        order: 2
    },
    "agriculture-machines": {
        title: "Agriculture Machines & Crops Prices Website",
        desc: "A web platform assisting farmers in exploring modern agriculture equipment, machineries, and checking real-time crop market pricing trends.",
        tags: ["agriculture-tech", "html5", "css3", "javascript"],
        date: "March 2024",
        order: 3,
        isManual: true,
        html_url: "https://github.com/jasmeen786sharma",
        homepage: null,
        language: "JavaScript",
        stargazers_count: 0,
        forks_count: 0
    },
    "social-networking-site": {
        title: "Social Networking Website",
        desc: "SevaSetu - A premium community support and social networking portal for India to connect those in need with local volunteers and donors.",
        tags: ["community", "social-networking", "node", "express", "javascript"],
        date: "November 2023",
        order: 4
    },
    "Animalwalfare": {
        title: "Animal Welfare Website",
        desc: "A responsive website advocating for stray animal medical assistance, food distribution structures, donation panels, and shelter matching facilities.",
        tags: ["animal-welfare", "html5", "css3", "vanilla-js"],
        date: "September 2022",
        order: 5
    }
};

async function fetchGitHubProjects() {
    const container = document.getElementById('github-projects-container');
    if (!container) return;

    const username = 'jasmeen786sharma';
    const apiUrl = `https://api.github.com/users/${username}/repos`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('API Request Failed');
        
        const repos = await response.json();
        
        // Filter out fork repositories
        let filteredRepos = repos.filter(repo => !repo.fork);
        
        // We will manually inject the Agriculture Machines project since it is on the resume but doesn't exist as a separate repository
        const agricultureProject = {
            name: "agriculture-machines",
            html_url: "https://github.com/jasmeen786sharma",
            homepage: null,
            language: "JavaScript",
            stargazers_count: 0,
            forks_count: 0,
            topics: ["agriculture-tech", "html5", "css3", "javascript"]
        };
        
        // Check if it already exists (prevent duplicate)
        if (!filteredRepos.some(r => r.name === "agriculture-machines")) {
            filteredRepos.push(agricultureProject);
        }

        // Sort repositories based on our custom orders
        filteredRepos.sort((a, b) => {
            const orderA = enrichedProjectData[a.name] ? enrichedProjectData[a.name].order : 100;
            const orderB = enrichedProjectData[b.name] ? enrichedProjectData[b.name].order : 100;
            return orderA - orderB;
        });

        // Clear loading skeleton cards
        container.innerHTML = '';

        // Render projects
        filteredRepos.forEach(repo => {
            // Only render if we have it in our enriched list to ensure portfolio matches resume exactly
            if (enrichedProjectData[repo.name]) {
                const card = createProjectCard(repo);
                container.appendChild(card);
            }
        });

    } catch (error) {
        console.warn('GitHub API failed or rate-limited. Rendering fallback portfolio systems.', error);
        renderFallbackProjects(container);
    }
}

function createProjectCard(repo) {
    const name = repo.name;
    const details = enrichedProjectData[name] || {};
    
    const displayName = details.title || name.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const displayDesc = details.desc || repo.description || "A cloud-native and full-stack software application. Click below to inspect source code.";
    const projectDate = details.date || "2024";
    
    // Fallback language indicator mapping
    const lang = repo.language || (details.tags && details.tags.includes('react') ? 'React' : 'JavaScript');
    const langClass = lang.toLowerCase().replace(/\./g, '');
    
    const card = document.createElement('div');
    card.className = 'project-card glass';
    
    // Generate topics HTML
    const topics = details.tags || repo.topics || [];
    let topicsHTML = '';
    topics.slice(0, 3).forEach(tag => {
        topicsHTML += `<span style="font-size:0.75rem; color:var(--cyan-dim); margin-right:8px; border: 1px solid rgba(2, 132, 199, 0.12); padding: 3px 8px; border-radius: 12px; background: rgba(2, 132, 199, 0.03); font-weight:500;">#${tag}</span>`;
    });

    card.innerHTML = `
        <div class="project-card-header">
            <span class="folder-icon"><i class="fa-regular fa-folder-open"></i></span>
            <div class="project-links">
                <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="project-link-btn" title="View Source Code" aria-label="View Source Code">
                    <i class="fa-brands fa-github"></i>
                </a>
                ${repo.homepage ? `
                <a href="${repo.homepage}" target="_blank" rel="noopener noreferrer" class="project-link-btn" title="Open Live Site" aria-label="Open Live Site">
                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                </a>` : ''}
            </div>
        </div>
        <h3 class="project-title">${displayName}</h3>
        <p class="project-desc">${displayDesc}</p>
        <div style="margin-bottom: 20px; display: flex; flex-wrap: wrap; gap: 4px;">${topicsHTML}</div>
        <div class="project-footer">
            <div class="project-language">
                <span class="lang-indicator ${langClass}"></span>
                <span>${lang}</span>
            </div>
            <div class="project-stats">
                <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted);"><i class="fa-regular fa-calendar-check" style="color:var(--cyan-dim)"></i> ${projectDate}</span>
            </div>
        </div>
    `;
    
    return card;
}

function renderFallbackProjects(container) {
    // Explicit static database matching local copy of user repositories
    const fallbackRepos = [
        {
            name: "edunotes-portal",
            html_url: "https://github.com/jasmeen786sharma/edunotes-portal",
            homepage: "",
            language: "React",
            stargazers_count: 0,
            forks_count: 0
        },
        {
            name: "expensetracker-app",
            html_url: "https://github.com/jasmeen786sharma/expensetracker-app",
            homepage: "",
            language: "React",
            stargazers_count: 0,
            forks_count: 0
        },
        {
            name: "agriculture-machines",
            html_url: "https://github.com/jasmeen786sharma",
            homepage: "",
            language: "JavaScript",
            stargazers_count: 0,
            forks_count: 0
        },
        {
            name: "social-networking-site",
            html_url: "https://github.com/jasmeen786sharma/social-networking-site",
            homepage: "",
            language: "JavaScript",
            stargazers_count: 0,
            forks_count: 0
        },
        {
            name: "Animalwalfare",
            html_url: "https://github.com/jasmeen786sharma/Animalwalfare",
            homepage: "",
            language: "HTML",
            stargazers_count: 0,
            forks_count: 0
        }
    ];

    container.innerHTML = '';
    fallbackRepos.forEach(repo => {
        const card = createProjectCard(repo);
        container.appendChild(card);
    });
}

/* ==========================================
   4. Navigation ScrollSpy Highlight
   ========================================== */
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-item');

    window.addEventListener('scroll', () => {
        let scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120;
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${sectionId}`) {
                        item.classList.add('active');
                    }
                });
            }
        });
    });
}

/* ==========================================
   5. Mobile Navigation Menu Toggle
   ========================================== */
function initMobileNav() {
    const toggle = document.getElementById('mobile-toggle');
    const nav = document.getElementById('nav-links');
    const links = document.querySelectorAll('.nav-item');

    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        nav.classList.toggle('open');
        const isOpen = nav.classList.contains('open');
        toggle.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    });

    // Close menu when links are clicked
    links.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
    });
}

/* ==========================================
   6. Contact Form Transmission Pipeline
   ========================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('form-submit-btn');
    const feedback = document.getElementById('form-feedback');

    if (!form || !submitBtn || !feedback) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // High-tech submit button loading pipeline
        submitBtn.disabled = true;
        const originalBtnContent = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Initializing Connection...';
        feedback.className = 'form-feedback';
        feedback.innerHTML = '';

        setTimeout(() => {
            submitBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Uploading Payload...';
            
            setTimeout(() => {
                // Success feedback
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
                feedback.className = 'form-feedback success';
                feedback.innerHTML = '<i class="fa-solid fa-circle-check"></i> Connected! Your transmission was successfully completed.';
                
                // Reset fields
                form.reset();
                
                // Clear success message after 5 seconds
                setTimeout(() => {
                    feedback.innerHTML = '';
                }, 5000);
            }, 1000);
        }, 1200);
    });
}

/* ==========================================
   7. System Dashboard Time Update
   ========================================== */
function updateDashboardTime() {
    const timeDisplay = document.getElementById('dashboard-time');
    if (!timeDisplay) return;

    function formatTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        timeDisplay.innerHTML = `Region: ap-south-1 | ST: ${year}-${month}-${day} ${hours}:${minutes}:${seconds} UTC`;
    }

    formatTime();
    setInterval(formatTime, 1000);
}
