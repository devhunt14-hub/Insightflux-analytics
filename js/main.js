/*
 * InsightFlux Analytics - main.js
 * Interactive logic and premium UI mechanics
 */

// --- Immediate Theme Check (Vibrant Luxury Tech Theme Default) ---
(function() {
  document.body.classList.remove('dark-theme');
  localStorage.setItem('theme', 'light');
})();

document.addEventListener('DOMContentLoaded', () => {
  // --- Query Parameter Pre-filling ---
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const paramService = urlParams.get('service');
    const paramPlan = urlParams.get('plan');
    const paramEvent = urlParams.get('event');

    const contactServiceSelect = document.getElementById('service');
    const contactMessageTextarea = document.getElementById('message');

    if (contactServiceSelect) {
      if (paramEvent) {
        contactServiceSelect.value = "Workshop Registration";
        const eventMapping = {
          'bootcamp-july': 'Data Analytics Bootcamp for Beginners',
          'ai-webinar-july': 'AI in Business: Real-World Automation Use Cases',
          'powerbi-masterclass': 'Power BI Masterclass: Build a Live Sales Dashboard',
          'datathon-2026': 'InsightFlux DataThon 2026 — 24-Hour Hackathon',
          'panel-sep': 'Future of Work: AI, Analytics & Career Transitions',
          'launch-sep': 'InsightFlux AI Dashboard Suite — Grand Launch'
        };
        const eventName = eventMapping[paramEvent] || paramEvent;
        if (contactMessageTextarea) {
          contactMessageTextarea.value = `I would like to register for the upcoming event: ${eventName}.`;
        }
      } else if (paramService) {
        const serviceMapping = {
          'data-analytics': 'Data Analytics & BI',
          'powerbi': 'Power BI Dashboards',
          'ai-automation': 'AI Automations & Integrations',
          'web-dev': 'Website Development',
          'portfolio': 'Portfolio Development',
          'strategy': 'Business Growth Strategy',
          'gbp': 'Google Business Profiles',
          'marketing': 'Digital Marketing Solutions',
          'chatbots': 'AI Chatbots & Automations',
          'ecommerce': 'E-Commerce Solutions',
          'social-media': 'Social Media Management',
          'uiux': 'UI/UX Design',
          'seo': 'SEO & Growth Optimization',
          'lead-gen': 'Lead Generation Solutions',
          'branding': 'Branding & Identity',
          'consulting': 'Consulting & Support'
        };
        const serviceVal = serviceMapping[paramService];
        if (serviceVal) {
          contactServiceSelect.value = serviceVal;
        }
      } else if (paramPlan) {
        contactServiceSelect.value = 'Consulting & Support';
        if (contactMessageTextarea) {
          contactMessageTextarea.value = `Inquiry regarding the ${paramPlan.charAt(0).toUpperCase() + paramPlan.slice(1)} Pricing Plan.`;
        }
      }
    }
  } catch (err) {
    console.error("Query param parse error:", err);
  }

  // --- Sticky Header Scroll Effect ---
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // --- Mobile Hamburger Menu ---
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  
  if (hamburger && navMenu) {
    let navOverlay = document.querySelector('.nav-overlay');
    if (!navOverlay) {
      navOverlay = document.createElement('div');
      navOverlay.className = 'nav-overlay';
      document.body.appendChild(navOverlay);
    }

    const closeNavMenu = () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
      if (navOverlay) navOverlay.classList.remove('active');
      document.body.style.overflow = 'auto';
    };

    hamburger.addEventListener('click', () => {
      const isActive = hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
      if (navOverlay) navOverlay.classList.toggle('active', isActive);
      document.body.style.overflow = isActive ? 'hidden' : 'auto';
    });

    if (navOverlay) {
      navOverlay.addEventListener('click', closeNavMenu);
    }

    // Close menu when clicking nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', closeNavMenu);
    });

    // Close menu when clicking outside the drawer
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('active')) {
        if (!navMenu.contains(e.target) && !hamburger.contains(e.target) && !navOverlay.contains(e.target)) {
          closeNavMenu();
        }
      }
    });
  }

  // --- Active Navigation Highlighting ---
  const currentPath = window.location.pathname.split('/').pop();
  const currentPage = (!currentPath || currentPath === '' || currentPath === 'index.html') ? 'index.html' : currentPath;
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const linkHref = link.getAttribute('href');
    if (linkHref === currentPage || (currentPage === 'index.html' && (linkHref === 'index.html' || linkHref === '#home' || linkHref === 'index.html#home'))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // --- Story Video Lightbox Modal ---
  const openStoryBtn = document.getElementById('open-story-video');
  const storyModal = document.getElementById('story-modal');
  const closeStoryBtn = document.getElementById('close-story-modal');
  const storyVideo = document.getElementById('story-video-player');

  if (openStoryBtn && storyModal) {
    const openModal = () => {
      storyModal.classList.add('active');
      storyModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (storyVideo) {
        storyVideo.currentTime = 0;
        storyVideo.play().catch(() => {});
      }
    };

    const closeModal = () => {
      storyModal.classList.remove('active');
      storyModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = 'auto';
      if (storyVideo) {
        storyVideo.pause();
      }
    };

    openStoryBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });

    if (closeStoryBtn) {
      closeStoryBtn.addEventListener('click', closeModal);
    }

    storyModal.addEventListener('click', (e) => {
      if (e.target === storyModal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && storyModal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  // --- Scroll Reveal Animations ---
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');
  if (revealElements.length > 0) {
    if ('IntersectionObserver' in window) {
      const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px'
      });

      revealElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
          requestAnimationFrame(() => el.classList.add('active'));
        } else {
          revealOnScroll.observe(el);
        }
      });
    } else {
      revealElements.forEach(el => el.classList.add('active'));
    }
  }

  // --- Scroll Progress Bar ---
  if (!document.getElementById('scroll-progress-bar')) {
    const progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress-bar';
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progressBar);

    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // --- Parallax Scrolling Elements (Meltano Style) ---
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    
    // 1. Move background parallax blobs
    const blobs = document.querySelectorAll('.parallax-blob');
    blobs.forEach(blob => {
      const speed = parseFloat(blob.getAttribute('data-speed')) || 0.1;
      blob.style.transform = `translateY(${scrolled * speed}px)`;
    });

    // 2. Parallax effect for Hero content (fade and slight translate)
    const heroContent = document.querySelector('.hero-content');
    if (heroContent && window.innerWidth > 768) {
      const heroShift = scrolled * 0.22;
      const heroOpacity = Math.max(0, 1 - (scrolled / 550));
      heroContent.style.transform = `translateY(${heroShift}px)`;
      heroContent.style.opacity = heroOpacity;
    }

    // 3. Zoom / open screen animation on scroll
    const eventsSec = document.querySelector('.events-section');
    if (eventsSec) {
      const rect = eventsSec.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate how far the events section is through the viewport
      if (rect.top < viewportHeight && rect.bottom > 0) {
        const scrolledFraction = (viewportHeight - rect.top) / (viewportHeight + rect.height * 0.5); 
        const progress = Math.min(1, Math.max(0, scrolledFraction)); // Clamp between 0 and 1
        
        // Progress goes from 0 (starts entering screen) to 1 (fully in screen)
        // Scale from 0.90 to 1.0
        const scaleVal = 0.90 + (progress * 0.10);
        // Rotation from 12deg to 0deg
        const rotateVal = 12 * (1 - progress);
        
        eventsSec.style.setProperty('--events-scale', scaleVal);
        eventsSec.style.setProperty('--events-rotate', `${rotateVal}deg`);
      }
    }

    // 4. Move Hero Parallax Office Background (Meltano style zoom & offset)
    if (window.innerWidth > 768 && scrolled < 900) {
      const layers = document.querySelectorAll('.hero-parallax-layer');
      layers.forEach(layer => {
        const speed = parseFloat(layer.getAttribute('data-speed')) || 0.1;
        
        if (layer.classList.contains('layer-office')) {
          // The office background zooms in slightly and pans down to create an immersive camera scale
          const scaleVal = 1 + (scrolled * 0.0003);
          const shiftY = scrolled * speed;
          layer.style.transform = `translateY(${shiftY}px) scale(${scaleVal})`;
        }
      });
    }
  }, { passive: true });

  // --- Services Category Filtering (Homepage) ---
  const filterButtons = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');
  if (filterButtons.length > 0 && serviceCards.length > 0) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle active button class
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-filter');

        serviceCards.forEach(card => {
          const cardCategories = card.getAttribute('data-categories').split(' ');
          if (category === 'all' || cardCategories.includes(category)) {
            card.style.display = 'flex';
            card.style.animation = 'none';
            // Trigger reflow to restart animation
            void card.offsetWidth;
            card.style.animation = 'fadeInCard 0.4s ease forwards';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // --- Portfolio Category Filtering (Homepage) ---
  const portfolioFilterBtns = document.querySelectorAll('.p-filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');
  if (portfolioFilterBtns.length > 0 && portfolioCards.length > 0) {
    portfolioFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        portfolioFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-filter');

        portfolioCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          if (category === 'all' || cardCategory === category) {
            card.style.display = 'block';
            card.style.animation = 'none';
            void card.offsetWidth;
            card.style.animation = 'fadeInCard 0.4s ease forwards';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // --- Careers Accordion ---
  const accordionTriggers = document.querySelectorAll('.role-trigger');
  if (accordionTriggers.length > 0) {
    accordionTriggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const accordion = trigger.parentElement;
        const content = trigger.nextElementSibling;
        const isActive = accordion.classList.contains('active');

        // Close other accordions
        document.querySelectorAll('.role-accordion').forEach(acc => {
          acc.classList.remove('active');
          acc.querySelector('.role-content').style.maxHeight = null;
        });

        // Toggle clicked
        if (!isActive) {
          accordion.classList.add('active');
          content.style.maxHeight = content.scrollHeight + 'px';
        }
      });
    });
  }

  // --- Careers Application Modal ---
  const modalOverlay = document.getElementById('apply-modal');
  const openModalBtns = document.querySelectorAll('.btn-apply');
  const closeModalBtn = document.querySelector('.modal-close');
  const roleInput = document.getElementById('apply-role');

  if (modalOverlay) {
    // Open modal
    openModalBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const roleName = btn.getAttribute('data-role');
        if (roleInput && roleName) {
          roleInput.value = roleName;
        }
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    // Close modal via Close button
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
      });
    }

    // Close modal via clicking overlay background
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
      }
    });

    // Handle Application Form Submission
    const applyForm = document.getElementById('apply-form');
    if (applyForm) {
      applyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const role = roleInput ? roleInput.value : 'Data & AI Team';
        const name = document.getElementById('apply-name').value.trim();
        const email = document.getElementById('apply-email').value.trim();
        const phone = document.getElementById('apply-phone').value.trim();
        const portfolio = document.getElementById('apply-portfolio').value.trim();
        const message = document.getElementById('apply-message').value.trim();

        if (!name || !email || !phone || !message) {
          alert('Please fill out all required fields (Name, Email, Phone, and Motivation).');
          return;
        }

        // Save to LocalStorage and Firebase Cloud
        const appPayload = {
          id: Date.now(),
          name,
          email,
          phone,
          role,
          portfolio: portfolio || 'N/A',
          message,
          date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        };

        try {
          const apps = JSON.parse(localStorage.getItem('insightflux_applications') || '[]');
          apps.unshift(appPayload);
          localStorage.setItem('insightflux_applications', JSON.stringify(apps));
        } catch (err) {
          console.error("LocalStorage save error:", err);
        }

        if (window.db) {
          window.db.collection('insightflux_applications').add({
            ...appPayload,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }).catch(err => console.error("Firebase applications save error:", err));
        }

        // Simple visual feedback
        const submitBtn = applyForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Opening Mail Client...';

        // Construct mailto link
        const subject = encodeURIComponent(`Job Application: ${role} - ${name}`);
        const body = encodeURIComponent(`Hello InsightFlux Analytics Team,\n\nI would like to apply for the position of "${role}".\n\nHere are my application details:\n- Name: ${name}\n- Email: ${email}\n- Phone: ${phone}\n- Portfolio/LinkedIn: ${portfolio || 'N/A'}\n\nWhy I want to join:\n${message}\n\nSincerely,\n${name}`);
        
        const mailtoUrl = `mailto:insightfluxa@gmail.com?subject=${subject}&body=${body}`;

        setTimeout(() => {
          // Open mail client
          window.location.href = mailtoUrl;

          // Success Alert
          alert(`Thank you, ${name}! Your email client will now open to send your application details directly to insightfluxa@gmail.com. Please click "Send" in your email app.`);
          
          applyForm.reset();
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          modalOverlay.classList.remove('active');
          document.body.style.overflow = 'auto';
        }, 1000);
      });
    }
  }

  // --- Contact Form Submission & Validation ---
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Client side form validation
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const company = document.getElementById('company').value.trim();
      const service = document.getElementById('service').value;
      const message = document.getElementById('message').value.trim();

      if (!name || !email || !message) {
        alert('Please fill out all required fields (Name, Email, and Message).');
        return;
      }

      // Save to LocalStorage and Firebase Cloud
      try {
        if (service === "Workshop Registration") {
          const regPayload = {
            id: Date.now(),
            name,
            email,
            phone: phone || 'N/A',
            company: company || 'N/A',
            eventName: message.replace('I would like to register for the upcoming event:', '').trim(),
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          };

          const regs = JSON.parse(localStorage.getItem('insightflux_workshop_registrations') || '[]');
          regs.unshift(regPayload);
          localStorage.setItem('insightflux_workshop_registrations', JSON.stringify(regs));

          if (window.db) {
            window.db.collection('insightflux_workshop_registrations').add({
              ...regPayload,
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(err => console.error("Firebase registration save error:", err));
          }
        } else {
          const contactPayload = {
            id: Date.now(),
            name,
            email,
            phone: phone || 'N/A',
            company: company || 'N/A',
            service,
            message,
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          };

          const contacts = JSON.parse(localStorage.getItem('insightflux_contacts') || '[]');
          contacts.unshift(contactPayload);
          localStorage.setItem('insightflux_contacts', JSON.stringify(contacts));

          if (window.db) {
            window.db.collection('insightflux_contacts').add({
              ...contactPayload,
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(err => console.error("Firebase contact save error:", err));
          }
        }
      } catch (err) {
        console.error("LocalStorage save error:", err);
      }

      // Visual feedback
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Opening Mail Client...';

      // Automatically construct the mailto link and redirect
      const subject = encodeURIComponent(`Consultation Booking: ${service} - ${company || name}`);
      const body = encodeURIComponent(`Hello InsightFlux Analytics Team,\n\nI would like to book a free consultation for "${service}".\n\nHere are my contact details:\n- Name: ${name}\n- Email: ${email}\n- Phone: ${phone || 'N/A'}\n- Company: ${company || 'N/A'}\n\nProject Brief:\n${message}\n\nSincerely,\n${name}`);
      
      const mailtoUrl = `mailto:insightfluxa@gmail.com?subject=${subject}&body=${body}`;

      setTimeout(() => {
        // Trigger mail client
        window.location.href = mailtoUrl;

        // Success Alert
        alert(`Thank you, ${name}! Your email client will now open to send this consultation brief directly to insightfluxa@gmail.com. Please click "Send" in your email app.`);
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }, 1000);
    });
  }

  // --- Theme Toggle Button Click Listener ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const theme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
      localStorage.setItem('theme', theme);
    });
  }

  // --- Workshop Video Lightbox ---
  const workshopCard   = document.getElementById('workshop-card');
  const videoModal     = document.getElementById('video-modal');
  const videoModalClose = document.getElementById('video-modal-close');
  const modalVideo     = document.getElementById('workshop-modal-video');

  function openVideoModal() {
    videoModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (modalVideo) {
      modalVideo.currentTime = 0;
      modalVideo.play();
    }
  }

  function closeVideoModal() {
    videoModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    if (modalVideo) {
      modalVideo.pause();
    }
  }

  if (workshopCard && videoModal) {
    // Open on card click
    workshopCard.addEventListener('click', openVideoModal);

    // Close via × button
    if (videoModalClose) {
      videoModalClose.addEventListener('click', closeVideoModal);
    }

    // Close by clicking the dark backdrop
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });

    // Close with Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal.classList.contains('active')) {
        closeVideoModal();
      }
    });
  }

  // --- Workshop Registration Modal ---
  const registerModal = document.getElementById('register-modal');
  const registerModalClose = document.getElementById('register-modal-close');
  const registerForm = document.getElementById('register-form');
  const registerEventNameInput = document.getElementById('register-event-name');
  const registerModalSubtitle = document.getElementById('register-modal-subtitle');

  function openRegisterModal(eventName) {
    if (!registerModal) return;
    registerEventNameInput.value = eventName;
    if (registerModalSubtitle) {
      registerModalSubtitle.textContent = `Registering for: ${eventName}`;
    }
    registerModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeRegisterModal() {
    if (!registerModal) return;
    registerModal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }

  // Bind all register buttons
  document.addEventListener('click', (e) => {
    const registerBtn = e.target.closest('.btn-register-event');
    if (registerBtn) {
      e.preventDefault();
      const eventName = registerBtn.getAttribute('data-event') || 'Live Event';
      openRegisterModal(eventName);
    }
  });

  if (registerModalClose) {
    registerModalClose.addEventListener('click', closeRegisterModal);
  }

  if (registerModal) {
    registerModal.addEventListener('click', (e) => {
      if (e.target === registerModal) closeRegisterModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && registerModal.classList.contains('active')) {
        closeRegisterModal();
      }
    });
  }

  // Handle registration submit
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const eventName = registerEventNameInput.value;
      const name = document.getElementById('register-name').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const whatsapp = document.getElementById('register-whatsapp').value.trim();
      const company = document.getElementById('register-company').value.trim();

      if (!name || !email || !whatsapp || !company) {
        alert('Please fill out all required fields.');
        return;
      }

      // Save to LocalStorage and Firebase Cloud
      const regPayload = {
        id: Date.now(),
        name,
        email,
        whatsapp,
        company,
        eventName,
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      };

      try {
        const regs = JSON.parse(localStorage.getItem('insightflux_workshop_registrations') || '[]');
        regs.unshift(regPayload);
        localStorage.setItem('insightflux_workshop_registrations', JSON.stringify(regs));
      } catch (err) {
        console.error("LocalStorage save error:", err);
      }

      if (window.db) {
        window.db.collection('insightflux_workshop_registrations').add({
          ...regPayload,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(err => console.error("Firebase card registration save error:", err));
      }

      // Visual feedback
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Submitting...';

      // Automatically construct the mailto link and redirect
      const subject = encodeURIComponent(`Workshop Registration: ${eventName} - ${name}`);
      const body = encodeURIComponent(`Hello InsightFlux Analytics Team,\n\nI would like to register for the workshop: "${eventName}".\n\nHere are my registration details:\n- Name: ${name}\n- Email: ${email}\n- WhatsApp: ${whatsapp}\n- Institution/Company: ${company}\n\nSincerely,\n${name}`);
      
      const mailtoUrl = `mailto:insightfluxa@gmail.com?subject=${subject}&body=${body}`;

      setTimeout(() => {
        // Trigger mail client
        window.location.href = mailtoUrl;

        // Success Alert
        alert(`Thank you, ${name}! Your registration for "${eventName}" has been captured. Your email client will now open to submit your details directly to insightfluxa@gmail.com.`);
        
        registerForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        closeRegisterModal();
      }, 1000);
    });
  }

  // ============================================================
  // EVENT COUNTDOWN TIMERS
  // ============================================================
  (function initEventCountdowns() {
    const countdowns = document.querySelectorAll('.event-countdown[data-date]');
    if (!countdowns.length) return;

    function pad(n) { return String(n).padStart(2, '0'); }

    function updateCountdown(el) {
      const target = new Date(el.getAttribute('data-date')).getTime();
      const now    = Date.now();
      const diff   = target - now;

      const daysEl  = el.querySelector('[data-unit="days"]');
      const hoursEl = el.querySelector('[data-unit="hours"]');
      const minsEl  = el.querySelector('[data-unit="mins"]');

      if (diff <= 0) {
        if (daysEl)  daysEl.textContent  = '00';
        if (hoursEl) hoursEl.textContent = '00';
        if (minsEl)  minsEl.textContent  = '00';
        return;
      }

      const totalSecs = Math.floor(diff / 1000);
      const days  = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins  = Math.floor((totalSecs % 3600)  / 60);

      if (daysEl)  daysEl.textContent  = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minsEl)  minsEl.textContent  = pad(mins);
    }

    // Initial render
    countdowns.forEach(updateCountdown);

    // Update every minute
    setInterval(() => countdowns.forEach(updateCountdown), 60000);
  })();

  // ============================================================
  // DYNAMIC EVENTS & OFFERS FROM FIRESTORE
  // ============================================================
  function escapeHtml(str) {
    if (!str) return '';
    return str.toString()
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  let activeEventsListener = null;
  function initDynamicEvents(db) {
    const eventsSlider = document.getElementById('events-slider');
    if (!eventsSlider) return;

    if (activeEventsListener) activeEventsListener();

    activeEventsListener = db.collection('insightflux_events').orderBy('order', 'asc')
      .onSnapshot(snapshot => {
        if (snapshot.empty) {
          console.log("No dynamic events found in Firestore.");
          eventsSlider.innerHTML = `
            <div style="text-align: center; width: 100%; padding: 4rem 2rem; color: #cbd5e1; font-size: 1.1rem; font-weight: 500; background: rgba(255,255,255,0.02); border-radius: 20px; border: 1px solid var(--border-color); margin: 0 auto; max-width: 800px;">
              📅 No upcoming events scheduled at this time. Check back soon!
            </div>
          `;
          eventsSlider.style.animation = 'none';
          eventsSlider.style.width = '100%';
          return;
        }

        const events = [];
        snapshot.forEach(doc => {
          events.push({ id: doc.id, ...doc.data() });
        });

        renderEvents(events);
      }, err => {
        console.error("Error listening to dynamic events:", err);
      });

    function renderEvents(eventList) {
      eventsSlider.innerHTML = '';
      eventsSlider.style.animation = '';
      eventsSlider.style.width = '';
      const originalCount = eventList.length;
      
      // We double/clone the event list to support the infinite horizontal marquee
      const renderList = [...eventList, ...eventList];

      renderList.forEach((event, idx) => {
        const bgGradient = event.bgGradient || 'linear-gradient(135deg, #6C3BFF 0%, #A855F7 100%)';
        const cardHTML = `
          <div class="event-card glass-card">
            <div class="event-card-header" style="background: ${bgGradient};">
              <div class="event-type-badge">${escapeHtml(event.type)}</div>
              <div class="event-date-bubble">
                <span class="event-day">${escapeHtml(event.day)}</span>
                <span class="event-month">${escapeHtml(event.month)}</span>
              </div>
            </div>
            <div class="event-card-body">
              <div class="event-meta">
                <span class="event-mode ${event.mode.toLowerCase().includes('online') ? 'online' : 'hybrid'}">${escapeHtml(event.mode)}</span>
                <span class="event-time">${escapeHtml(event.time)}</span>
              </div>
              <h3 class="event-title">${escapeHtml(event.title)}</h3>
              <p class="event-desc">${escapeHtml(event.desc)}</p>
              <div class="event-countdown" data-date="${escapeHtml(event.dateISO)}">
                <div class="countdown-block"><span class="cdown-val" data-unit="days">--</span><span class="cdown-label">Days</span></div>
                <div class="countdown-sep">:</div>
                <div class="countdown-block"><span class="cdown-val" data-unit="hours">--</span><span class="cdown-label">Hrs</span></div>
                <div class="countdown-sep">:</div>
                <div class="countdown-block"><span class="cdown-val" data-unit="mins">--</span><span class="cdown-label">Min</span></div>
              </div>
              <a href="${escapeHtml(event.regLink || '#')}" class="event-register-btn btn-register-event" data-event="${escapeHtml(event.title)}">Register Now →</a>
            </div>
          </div>
        `;
        eventsSlider.insertAdjacentHTML('beforeend', cardHTML);
      });

      // Update marquee count CSS variable dynamically
      eventsSlider.style.setProperty('--scroll-count', originalCount);

      // Re-run countdown timers on the new elements
      startEventCountdowns();
    }
  }

  function startEventCountdowns() {
    const countdowns = document.querySelectorAll('.event-countdown[data-date]');
    if (!countdowns.length) return;

    function pad(n) { return String(n).padStart(2, '0'); }

    function updateCountdown(el) {
      const target = new Date(el.getAttribute('data-date')).getTime();
      const now    = Date.now();
      const diff   = target - now;

      const daysEl  = el.querySelector('[data-unit="days"]');
      const hoursEl = el.querySelector('[data-unit="hours"]');
      const minsEl  = el.querySelector('[data-unit="mins"]');

      if (diff <= 0) {
        if (daysEl)  daysEl.textContent  = '00';
        if (hoursEl) hoursEl.textContent = '00';
        if (minsEl)  minsEl.textContent  = '00';
        return;
      }

      const totalSecs = Math.floor(diff / 1000);
      const days  = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins  = Math.floor((totalSecs % 3600)  / 60);

      if (daysEl)  daysEl.textContent  = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minsEl)  minsEl.textContent  = pad(mins);
    }

    countdowns.forEach(updateCountdown);
    // Clear any previous interval to prevent multiple running timers
    if (window.countdownInterval) clearInterval(window.countdownInterval);
    window.countdownInterval = setInterval(() => countdowns.forEach(updateCountdown), 60000);
  }

  let activeOffersListener = null;
  function initDynamicOffers(db) {
    if (activeOffersListener) activeOffersListener();

    activeOffersListener = db.collection('insightflux_offers').where('active', '==', true)
      .onSnapshot(snapshot => {
        // Clean containers
        const bannerContainer = document.getElementById('top-announcement-bar-container');
        if (bannerContainer) {
          bannerContainer.innerHTML = '';
          document.body.classList.remove('banner-active');
        }
        const sectionContainer = document.getElementById('active-offers-section-container');
        if (sectionContainer) {
          sectionContainer.innerHTML = '';
        }

        if (snapshot.empty) {
          console.log("No active offers found in Firestore.");
          return;
        }

        snapshot.forEach(doc => {
          const offer = doc.data();
          offer.id = doc.id;
          
          if (offer.displayType === 'banner' || offer.displayType === 'both') {
            renderPromoBanner(offer);
          }
          if (offer.displayType === 'section' || offer.displayType === 'both') {
            renderPromoSection(offer);
          }
        });
      }, err => {
        console.error("Error fetching active offers:", err);
      });

    function renderPromoBanner(offer) {
      const bannerContainer = document.getElementById('top-announcement-bar-container');
      if (!bannerContainer) return;

      // Check if this offer has been closed in the session
      if (sessionStorage.getItem(`offer_dismissed_${offer.id}`) === 'true') {
        return;
      }

      const gradStyle = offer.gradientStyle || 'purple-pink';
      const ctaText = offer.ctaText || 'Claim Offer';
      const ctaLink = offer.ctaLink || 'contact.html';
      const promoCodeHTML = offer.promoCode ? `<span class="promo-code-badge">${escapeHtml(offer.promoCode)}</span>` : '';
      
      let countdownHTML = '';
      if (offer.expiryDate) {
        countdownHTML = `
          <span class="promo-banner-countdown" id="banner-countdown-${offer.id}">
            ⏳ Ends in <span class="countdown-timer">--:--:--</span>
          </span>
        `;
      }

      const bannerHTML = `
        <div class="promo-announcement-bar ${gradStyle}" id="banner-${offer.id}">
          <span style="font-weight:700; margin-right: 0.25rem;">⚡ ${escapeHtml(offer.title)}:</span>
          <span>${escapeHtml(offer.discountText)}. ${escapeHtml(offer.desc)}</span>
          ${promoCodeHTML}
          ${countdownHTML}
          <a href="${escapeHtml(ctaLink)}" class="promo-cta-btn">${escapeHtml(ctaText)} →</a>
          <button class="promo-banner-close" aria-label="Dismiss banner">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      `;

      bannerContainer.insertAdjacentHTML('beforeend', bannerHTML);
      document.body.classList.add('banner-active');

      // Bind close button
      const bannerEl = document.getElementById(`banner-${offer.id}`);
      if (bannerEl) {
        const closeBtn = bannerEl.querySelector('.promo-banner-close');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            bannerEl.style.display = 'none';
            document.body.classList.remove('banner-active');
            sessionStorage.setItem(`offer_dismissed_${offer.id}`, 'true');
          });
        }

        // Initialize countdown if applicable
        if (offer.expiryDate) {
          const timerEl = bannerEl.querySelector('.countdown-timer');
          const expiryTime = new Date(offer.expiryDate).getTime();
          
          function updateTimer() {
            const now = Date.now();
            const diff = expiryTime - now;
            if (diff <= 0) {
              if (timerEl) timerEl.textContent = 'Expired';
              clearInterval(bannerTimerInterval);
              return;
            }
            
            const totalSecs = Math.floor(diff / 1000);
            const days = Math.floor(totalSecs / 86400);
            const hours = Math.floor((totalSecs % 86400) / 3600);
            const mins = Math.floor((totalSecs % 3600) / 60);
            const secs = totalSecs % 60;
            
            let displayStr = '';
            if (days > 0) {
              displayStr += `${days}d `;
            }
            displayStr += `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            if (timerEl) timerEl.textContent = displayStr;
          }
          
          updateTimer();
          const bannerTimerInterval = setInterval(updateTimer, 1000);
        }
      }
    }

    function renderPromoSection(offer) {
      const sectionContainer = document.getElementById('active-offers-section-container');
      if (!sectionContainer) return;

      const gradStyle = offer.gradientStyle || 'purple-pink';
      const ctaText = offer.ctaText || 'Claim Offer';
      const ctaLink = offer.ctaLink || 'contact.html';
      
      let promoCodeHTML = '';
      if (offer.promoCode) {
        promoCodeHTML = `
          <div class="special-offer-code-wrapper">
            <div class="special-offer-code-label">Use Code</div>
            <div class="special-offer-code-box">
              <span class="special-offer-code">${escapeHtml(offer.promoCode)}</span>
              <button class="special-offer-copy-btn" title="Copy Promo Code" onclick="navigator.clipboard.writeText('${escapeHtml(offer.promoCode)}'); alert('Code copied to clipboard!');">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              </button>
            </div>
          </div>
        `;
      }

      let countdownHTML = '';
      if (offer.expiryDate) {
        countdownHTML = `
          <div class="special-offer-countdown-box" id="section-countdown-${offer.id}">
            <div class="special-offer-cd-block"><span class="special-offer-cd-val" data-offer-cd="days">--</span><span class="special-offer-cd-lbl">Days</span></div>
            <div class="special-offer-cd-block"><span class="special-offer-cd-val" data-offer-cd="hours">--</span><span class="special-offer-cd-lbl">Hrs</span></div>
            <div class="special-offer-cd-block"><span class="special-offer-cd-val" data-offer-cd="mins">--</span><span class="special-offer-cd-lbl">Min</span></div>
            <div class="special-offer-cd-block"><span class="special-offer-cd-val" data-offer-cd="secs">--</span><span class="special-offer-cd-lbl">Sec</span></div>
          </div>
        `;
      }

      const cardHTML = `
        <div class="special-offer-card ${gradStyle}">
          <div class="special-offer-grid">
            <div class="special-offer-left">
              <div class="special-offer-tag">Limited Time Offer</div>
              <h2 class="special-offer-title">${escapeHtml(offer.title)}</h2>
              <h3 style="color: #fff; font-size: 1.4rem; margin-top: -0.25rem;">${escapeHtml(offer.discountText)}</h3>
              <p class="special-offer-desc">${escapeHtml(offer.desc)}</p>
            </div>
            <div class="special-offer-right">
              ${promoCodeHTML}
              ${countdownHTML}
              <a href="${escapeHtml(ctaLink)}" class="special-offer-cta-btn">${escapeHtml(ctaText)}</a>
            </div>
          </div>
        </div>
      `;

      sectionContainer.insertAdjacentHTML('beforeend', cardHTML);

      // Handle section countdown
      if (offer.expiryDate) {
        const cdContainer = document.getElementById(`section-countdown-${offer.id}`);
        if (cdContainer) {
          const targetTime = new Date(offer.expiryDate).getTime();
          
          const daysVal = cdContainer.querySelector('[data-offer-cd="days"]');
          const hoursVal = cdContainer.querySelector('[data-offer-cd="hours"]');
          const minsVal = cdContainer.querySelector('[data-offer-cd="mins"]');
          const secsVal = cdContainer.querySelector('[data-offer-cd="secs"]');
          
          function updateSectionCd() {
            const now = Date.now();
            const diff = targetTime - now;
            if (diff <= 0) {
              if (daysVal) daysVal.textContent = '00';
              if (hoursVal) hoursVal.textContent = '00';
              if (minsVal) minsVal.textContent = '00';
              if (secsVal) secsVal.textContent = '00';
              clearInterval(sectionTimerInterval);
              return;
            }
            
            const totalSecs = Math.floor(diff / 1000);
            const days = Math.floor(totalSecs / 86400);
            const hours = Math.floor((totalSecs % 86400) / 3600);
            const mins = Math.floor((totalSecs % 3600) / 60);
            const secs = totalSecs % 60;
            
            if (daysVal) daysVal.textContent = String(days).padStart(2, '0');
            if (hoursVal) hoursVal.textContent = String(hours).padStart(2, '0');
            if (minsVal) minsVal.textContent = String(mins).padStart(2, '0');
            if (secsVal) secsVal.textContent = String(secs).padStart(2, '0');
          }
          
          updateSectionCd();
          const sectionTimerInterval = setInterval(updateSectionCd, 1000);
        }
      }
    }
  }

  // Hook FireReady event
  if (window.db) {
    console.log("Firebase database connected synchronously (cached) on Landing Page.");
    initDynamicEvents(window.db);
    initDynamicOffers(window.db);
  }

  // --- WAMA Interactive Search Modal ---
  const searchBtn = document.getElementById('header-search-btn');
  const searchModal = document.getElementById('wama-search-modal');
  const searchBackdrop = document.getElementById('wama-search-backdrop');
  const searchClose = document.getElementById('wama-search-close');
  const searchInput = document.getElementById('wama-search-input');
  const searchResultsContainer = document.getElementById('wama-search-results');

  function openSearchModal() {
    if (searchModal) {
      searchModal.classList.add('active');
      if (searchInput) {
        searchInput.value = '';
        setTimeout(() => searchInput.focus(), 100);
      }
    }
  }

  function closeSearchModal() {
    if (searchModal) searchModal.classList.remove('active');
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearchModal);
  if (searchBackdrop) searchBackdrop.addEventListener('click', closeSearchModal);
  if (searchClose) searchClose.addEventListener('click', closeSearchModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearchModal();
  });

  if (searchInput && searchResultsContainer) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const items = searchResultsContainer.querySelectorAll('.search-result-item');
      items.forEach(item => {
        const txt = item.textContent.toLowerCase();
        if (q === '' || txt.includes(q)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  }

  // --- Global Language Selector ---
  const langWrap = document.getElementById('lang-selector-wrap');
  const langBtn = document.getElementById('lang-selector-btn');
  if (langBtn && langWrap) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langWrap.classList.toggle('active');
    });
    document.addEventListener('click', () => {
      langWrap.classList.remove('active');
    });
  }

  // --- WAMA Mouse Cursor Glow Tracking on Cards ---
  const wamaCards = document.querySelectorAll('.wama-card, .glass-card, .why-card');
  wamaCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // --- WAMA Interactive Scope & Price Calculator ---
  const servicePills = document.querySelectorAll('#calc-service-pills .wama-pill');
  const scopePills = document.querySelectorAll('#calc-scope-pills .wama-pill');
  const speedPills = document.querySelectorAll('#calc-speed-pills .wama-pill');

  const priceResult = document.getElementById('calc-result-price');
  const timeResult = document.getElementById('calc-result-time');
  const squadResult = document.getElementById('calc-result-squad');
  const bookBtn = document.getElementById('calc-book-btn');

  function updateWamaCalculator() {
    let basePrice = 9999;
    let weeks = 3;
    let serviceName = "Full-Stack Web App MVP";

    servicePills.forEach(p => {
      if (p.classList.contains('active')) {
        basePrice = parseFloat(p.getAttribute('data-base')) || 9999;
        weeks = parseInt(p.getAttribute('data-weeks')) || 3;
        serviceName = p.textContent.replace('✦ ', '').trim();
      }
    });

    let scaleMult = 1.0;
    let scaleName = "Standard MVP";
    scopePills.forEach(p => {
      if (p.classList.contains('active')) {
        scaleMult = parseFloat(p.getAttribute('data-mult')) || 1.0;
        scaleName = p.getAttribute('data-label') || "Standard MVP";
      }
    });

    let speedMult = 1.0;
    speedPills.forEach(p => {
      if (p.classList.contains('active')) {
        speedMult = parseFloat(p.getAttribute('data-speed')) || 1.0;
      }
    });

    const finalPrice = Math.round(basePrice * scaleMult * speedMult);
    const finalWeeks = Math.max(2, Math.round(weeks * (scaleMult > 1.5 ? 1.4 : 1.0) / (speedMult > 1.1 ? 1.3 : 1.0)));

    if (priceResult) priceResult.textContent = `₹${finalPrice.toLocaleString('en-IN')}`;
    if (timeResult) timeResult.textContent = `${finalWeeks} Weeks`;
    if (squadResult) {
      if (scaleMult > 2.0) {
        squadResult.textContent = "Dedicated 5 Engineers + DevOps";
      } else if (scaleMult > 1.3) {
        squadResult.textContent = "Dedicated 4 Engineers";
      } else {
        squadResult.textContent = "Dedicated 3 Engineers";
      }
    }
    if (bookBtn) {
      bookBtn.href = `contact.html?service=${encodeURIComponent(serviceName)}&plan=${encodeURIComponent(scaleName)}`;
    }
  }

  function handlePillGroup(pills) {
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        updateWamaCalculator();
      });
    });
  }

  handlePillGroup(servicePills);
  handlePillGroup(scopePills);
  handlePillGroup(speedPills);
  updateWamaCalculator();
});

// ============================================================
// INSIGHT AI - CLIENT DOUBT RESOLUTION CHATBOT
// (Global / Standalone - runs independently across all pages)
// ============================================================
window.toggleInsightAIChat = function(open) {
  const chatWindow = document.getElementById('insight-ai-window');
  if (!chatWindow) return;
  const isOpen = open !== undefined ? open : !chatWindow.classList.contains('active');
  if (isOpen) {
    chatWindow.classList.add('active');
    chatWindow.setAttribute('aria-hidden', 'false');
    const input = document.getElementById('insight-ai-input');
    if (input && window.innerWidth > 640) {
      setTimeout(() => input.focus(), 150);
    }
    const chatBody = document.getElementById('insight-ai-body');
    if (chatBody) {
      setTimeout(() => { chatBody.scrollTop = chatBody.scrollHeight; }, 50);
    }
  } else {
    chatWindow.classList.remove('active');
    chatWindow.setAttribute('aria-hidden', 'true');
  }
};

function initInsightAI() {
  const launcher = document.getElementById('insight-ai-launcher');
  const chatWindow = document.getElementById('insight-ai-window');
  const closeBtn = document.getElementById('insight-ai-close');
  const chatBody = document.getElementById('insight-ai-body');
  const chatForm = document.getElementById('insight-ai-form');
  const chatInput = document.getElementById('insight-ai-input');
  const chipsContainer = document.getElementById('insight-ai-chips');

  if (!chatWindow) return;

  // Prevent multiple duplicate listeners
  if (chatWindow.dataset.aiBound === 'true') return;
  chatWindow.dataset.aiBound = 'true';

  // Safe HTML sanitizer
  function escapeHtmlSafe(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  if (launcher) {
    launcher.addEventListener('click', (e) => {
      e.preventDefault();
      window.toggleInsightAIChat(true);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.toggleInsightAIChat(false);
    });
  }

  function scrollToBottom() {
    if (chatBody) {
      setTimeout(() => {
        chatBody.scrollTop = chatBody.scrollHeight;
      }, 50);
    }
  }

  // Add user message bubble
  function addUserMessage(text) {
    if (!chatBody) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = 'insight-ai-msg user';
    msgDiv.innerHTML = `<div class="insight-ai-bubble">${escapeHtmlSafe(text)}</div>`;
    chatBody.appendChild(msgDiv);
    scrollToBottom();
  }

  // Show bot typing indicator
  function showTypingIndicator() {
    if (!chatBody) return null;
    const typingDiv = document.createElement('div');
    typingDiv.className = 'insight-ai-msg bot insight-ai-typing-msg';
    typingDiv.innerHTML = `
      <div class="insight-ai-typing">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;
    chatBody.appendChild(typingDiv);
    scrollToBottom();
    return typingDiv;
  }

  // Add bot message bubble
  function addBotMessage(htmlContent) {
    if (!chatBody) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = 'insight-ai-msg bot';
    msgDiv.innerHTML = `
      <div style="display:flex; align-items:flex-end; gap:8px;">
        <img src="assets/insight-ai-logo.jpg" alt="Insight AI" class="insight-ai-msg-avatar">
        <div class="insight-ai-bubble">${htmlContent}</div>
      </div>
    `;
    chatBody.appendChild(msgDiv);
    scrollToBottom();
  }

  // Knowledge base for answering client doubts
  function getInsightAIAnswer(rawQuery) {
    const q = rawQuery.toLowerCase().trim();

    // 1. Payment Terms / Advance
    if (q.includes('payment') || q.includes('advance') || q.includes('terms') || q.includes('milestone') || q.includes('deposit') || q.includes('refund')) {
      return `
        <strong>💳 Project Payment Terms & Milestones:</strong><br><br>
        • <strong>50% Advance Deposit:</strong> Required upon agreement signing to secure engineering bandwidth, sprint architecture, and UI/UX wireframing.<br>
        • <strong>Milestone Payments:</strong> Remaining balance is structured upon milestone deliverables (Beta prototype & Final Deployment QA).<br>
        • We accept Bank Wire, UPI, and Corporate Net Banking with formal GST tax invoicing.<br><br>
        <div style="margin-top: 8px;">
          <a href="https://wa.me/918608672282?text=Hello%20InsightFlux,%20I%20have%20a%20question%20about%20payment%20terms" target="_blank" style="display:inline-block; font-size:12px; font-weight:700; color:#25D366; text-decoration:none;">📱 Clarify via WhatsApp &rarr;</a>
        </div>
      `;
    }

    // 2. Pricing / Cost / Quote
    if (q.includes('cost') || q.includes('price') || q.includes('pricing') || q.includes('how much') || q.includes('rate') || q.includes('budget') || q.includes('package')) {
      return `
        <strong>💰 Investment & Pricing Architecture:</strong><br><br>
        • <strong>Custom Web/Mobile MVP:</strong> Starting at <strong>₹9,999</strong> for fast, market-ready releases (2–3 weeks turnaround).<br>
        • <strong>AI Automations & LLM Agents:</strong> Custom quotes based on workflow scale and API model integration.<br>
        • <strong>Power BI Dashboards:</strong> Structured packages starting at ₹4,999 per comprehensive interactive executive report.<br>
        • <strong>Dedicated Engineering Squad:</strong> Monthly retainer options with full-stack devs & DevOps.<br><br>
        <div style="margin-top: 8px; display:flex; gap:8px; flex-wrap:wrap;">
          <a href="index.html#pricing" style="font-size:12px; font-weight:700; color:#6C38FF; text-decoration:none;">✦ View Packages</a>
          <a href="contact.html" style="font-size:12px; font-weight:700; color:#6C38FF; text-decoration:none;">✦ Request Custom Scope</a>
        </div>
      `;
    }

    // 3. AI Automation & LLM Workflows
    if (q.includes('ai') || q.includes('automation') || q.includes('bot') || q.includes('agent') || q.includes('llm') || q.includes('chat') || q.includes('machine learning')) {
      return `
        <strong>🤖 AI Automations & LLM Workflows:</strong><br><br>
        We architect end-to-end intelligent systems, including:<br>
        • <strong>Autonomous AI Agents:</strong> Task-executing workflows utilizing modern LLMs (OpenAI, Anthropic Claude, custom local models).<br>
        • <strong>Intelligent Document Parsing:</strong> Automatic extraction of PDF invoices, contracts, and receipts into ERPs.<br>
        • <strong>Customer Service Bots:</strong> 24/7 intelligent conversational agents with CRM integrations.<br>
        • <strong>Workflow Orchestration:</strong> Zapier, Make, and Python microservice pipelines to cut operational friction by up to 70%.
      `;
    }

    // 4. Services Offered
    if (q.includes('service') || q.includes('offer') || q.includes('what do you do') || q.includes('what you do') || q.includes('work') || q.includes('features')) {
      return `
        <strong>🚀 Our Core Software & Data Capabilities:</strong><br><br>
        • <strong>Full-Stack Web MVP:</strong> React, Next.js, Node.js, Python FastAPI, PostgreSQL.<br>
        • <strong>Mobile App Development:</strong> iOS & Android apps built with Flutter and React Native.<br>
        • <strong>AI Agents & Workflows:</strong> Intelligent automated business logic & chatbots.<br>
        • <strong>Data Analytics & Power BI:</strong> Real-time executive dashboards, DAX modeling, ETL pipelines.<br>
        • <strong>Enterprise Cloud & DevOps:</strong> AWS, Azure, GCP infrastructure, Docker & Kubernetes CI/CD.<br>
        • <strong>SEO & Growth:</strong> Technical SEO auditing, schema optimization, page speed tuning.<br><br>
        <a href="index.html#services" style="font-size:12px; font-weight:700; color:#6C38FF; text-decoration:none;">✦ Explore All Solutions &rarr;</a>
      `;
    }

    // 5. Timeline / Delivery / How long
    if (q.includes('timeline') || q.includes('how long') || q.includes('delivery') || q.includes('time') || q.includes('duration') || q.includes('fast') || q.includes('when')) {
      return `
        <strong>⏱️ Turnaround & Delivery Timelines:</strong><br><br>
        • <strong>Sprint MVP (Standard):</strong> 2 to 3 weeks for full functional web application with authentication and database.<br>
        • <strong>Comprehensive Custom Platform:</strong> 4 to 8 weeks with CI/CD deployment, payments, and admin panel.<br>
        • <strong>Power BI Dashboards:</strong> 3 to 7 business days for turnkey data pipelines and visualization.<br>
        • <strong>AI Automation Workflows:</strong> 1 to 2 weeks per operational workflow integration.
      `;
    }

    // 6. Contact / Talk / Phone / WhatsApp / Consultation
    if (q.includes('contact') || q.includes('phone') || q.includes('call') || q.includes('whatsapp') || q.includes('talk') || q.includes('meet') || q.includes('consultation') || q.includes('hire') || q.includes('reach')) {
      return `
        <strong>📞 Connect Directly with Our Leadership:</strong><br><br>
        • <strong>WhatsApp:</strong> <a href="https://wa.me/918608672282?text=Hello%20InsightFlux,%20I%20would%20like%20to%20discuss%20a%20project!" target="_blank" style="color:#25D366; font-weight:700; text-decoration:none;">+91 86086 72282 (Click to Chat)</a><br>
        • <strong>Hotline:</strong> <a href="tel:+918608672282" style="color:#0F172A; font-weight:700;">+91 86086 72282</a><br>
        • <strong>Corporate Email:</strong> <a href="mailto:insightfluxa@gmail.com" style="color:#6C38FF; font-weight:700;">insightfluxa@gmail.com</a><br>
        • <strong>Discovery Call:</strong> Free 30-min architecture consultation with zero commitment.<br><br>
        <a href="contact.html" style="display:inline-block; padding:6px 14px; background:#6C38FF; color:#fff; border-radius:20px; font-size:12px; font-weight:700; text-decoration:none;">Book Free Tech Call &rarr;</a>
      `;
    }

    // 7. Tech Stack / Technology
    if (q.includes('stack') || q.includes('tech') || q.includes('technology') || q.includes('react') || q.includes('python') || q.includes('database')) {
      return `
        <strong>⚙️ Our Technical Ecosystem:</strong><br><br>
        • <strong>Frontend:</strong> React, Next.js, TypeScript, Tailwind CSS, Flutter.<br>
        • <strong>Backend:</strong> Node.js, Python (FastAPI/Django), Go, REST & GraphQL.<br>
        • <strong>Data & Analytics:</strong> Power BI, PostgreSQL, MongoDB, Redis, BigQuery.<br>
        • <strong>Cloud & DevOps:</strong> AWS, Google Cloud, Azure, Docker, Kubernetes, Terraform.<br>
        • <strong>Security:</strong> SOC2 compliant practices, JWT/OAuth2, encrypted pipelines.
      `;
    }

    // 8. Location / Office
    if (q.includes('where') || q.includes('location') || q.includes('office') || q.includes('address') || q.includes('city') || q.includes('india')) {
      return `
        <strong>📍 Headquarters & Service Reach:</strong><br><br>
        • <strong>Offices:</strong> Coimbatore and Paramakudi, Tamil Nadu, India.<br>
        • <strong>Global Reach:</strong> We serve clients across India, North America, Europe, and the Middle East with remote-first agile squads.
      `;
    }

    // 9. Default / General clarification
    return `
      <strong>✦ Thank you for reaching out!</strong><br><br>
      InsightFlux Analytics & Software Solutions delivers bespoke software, AI automation pipelines, and high-impact analytics for modern businesses.<br><br>
      To get a direct scope review or exact quotation for your project, choose an option below:<br><br>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <a href="https://wa.me/918608672282?text=Hello%20InsightFlux,%20I%20have%20a%20question%20regarding%20my%20project" target="_blank" style="padding:6px 12px; background:#25D366; color:#fff; border-radius:8px; font-size:12px; font-weight:700; text-decoration:none; text-align:center;">📱 Chat on WhatsApp (+91 86086 72282)</a>
        <a href="contact.html" style="padding:6px 12px; background:#6C38FF; color:#fff; border-radius:8px; font-size:12px; font-weight:700; text-decoration:none; text-align:center;">📅 Book 30-Min Architecture Discovery</a>
      </div>
    `;
  }

  // Process a doubt submission
  function processQuery(queryText) {
    if (!queryText || !queryText.trim()) return;
    const clean = queryText.trim();
    addUserMessage(clean);

    // Hide chips after first user message
    if (chipsContainer) {
      chipsContainer.style.display = 'none';
    }

    // Show typing indicator
    const typingEl = showTypingIndicator();

    // Simulate realistic AI thought time
    setTimeout(() => {
      if (typingEl && typingEl.parentNode) {
        typingEl.parentNode.removeChild(typingEl);
      }
      const answer = getInsightAIAnswer(clean);
      addBotMessage(answer);
    }, 450);
  }

  // Bind Quick Chips
  const chips = document.querySelectorAll('.insight-ai-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      const query = chip.getAttribute('data-query') || chip.textContent.replace('✦ ', '').trim();
      processQuery(query);
    });
  });

  // Form submit
  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput ? chatInput.value : '';
      if (!text.trim()) return;
      if (chatInput) chatInput.value = '';
      processQuery(text);
    });
  }

  // Send button click fallback
  const sendBtn = chatForm ? chatForm.querySelector('.insight-ai-send-btn') : null;
  if (sendBtn) {
    sendBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const text = chatInput ? chatInput.value : '';
      if (!text.trim()) return;
      if (chatInput) chatInput.value = '';
      processQuery(text);
    });
  }
}

// Global exposure
window.initInsightAI = initInsightAI;

// Initialize as soon as DOM is ready or currently interactive
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initInsightAI);
} else {
  initInsightAI();
}
window.addEventListener('load', initInsightAI);

// ============================================================
// CAREERS PAGE: TRAINING APPLICATION & WORKSHOP REGISTRATION
// ============================================================
(function initCareersProgramsForms() {
  async function saveToFirestore(collectionName, payload) {
    // Wait briefly if Firebase is still initializing
    let attempts = 0;
    while (!window.db && attempts < 20) {
      await new Promise(resolve => setTimeout(resolve, 150));
      attempts++;
    }
    if (window.db) {
      await window.db.collection(collectionName).add({
        ...payload,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
  }

  // 1. Training Application Form
  const trainingForm = document.getElementById('training-application-form');
  if (trainingForm) {
    trainingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('training-form-status');
      const submitBtn = trainingForm.querySelector('button[type="submit"]');

      const name = document.getElementById('training-name').value.trim();
      const email = document.getElementById('training-email').value.trim();
      const phone = document.getElementById('training-phone').value.trim();
      const program = document.getElementById('training-program').value;
      const mode = document.getElementById('training-mode').value;
      const institution = document.getElementById('training-institution').value.trim();
      const message = document.getElementById('training-message').value.trim();

      if (!name || !email || !phone || !program) {
        if (statusEl) {
          statusEl.textContent = 'Please fill in all required fields.';
          statusEl.className = 'program-form-status error';
        }
        return;
      }

      const payload = {
        id: Date.now(),
        name,
        email,
        phone,
        program,
        mode: mode || 'Online Live',
        institution: institution || 'N/A',
        message: message || 'N/A',
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      };

      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Submitting...';

      try {
        const existing = JSON.parse(localStorage.getItem('insightflux_training_applications') || '[]');
        existing.unshift(payload);
        localStorage.setItem('insightflux_training_applications', JSON.stringify(existing));
      } catch (err) {
        console.error('LocalStorage training save error:', err);
      }

      try {
        await saveToFirestore('insightflux_training_applications', payload);
      } catch (err) {
        console.error('Firebase training application save error:', err);
      }

      if (statusEl) {
        statusEl.textContent = `Thank you, ${name}! Your Training Application for "${program}" has been submitted.`;
        statusEl.className = 'program-form-status success';
      }
      trainingForm.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    });
  }

  // 2. Careers Workshop Registration Form
  const careersWorkshopForm = document.getElementById('careers-workshop-form');
  if (careersWorkshopForm) {
    careersWorkshopForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('workshop-form-status');
      const submitBtn = careersWorkshopForm.querySelector('button[type="submit"]');

      const name = document.getElementById('workshop-name').value.trim();
      const email = document.getElementById('workshop-email').value.trim();
      const whatsapp = document.getElementById('workshop-whatsapp').value.trim();
      const company = document.getElementById('workshop-company').value.trim();
      const eventName = document.getElementById('workshop-event').value;

      if (!name || !email || !whatsapp || !company || !eventName) {
        if (statusEl) {
          statusEl.textContent = 'Please fill in all required fields.';
          statusEl.className = 'program-form-status error';
        }
        return;
      }

      const payload = {
        id: Date.now(),
        name,
        email,
        whatsapp,
        company,
        eventName,
        source: 'Careers Page',
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      };

      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Registering...';

      try {
        const existing = JSON.parse(localStorage.getItem('insightflux_workshop_registrations') || '[]');
        existing.unshift(payload);
        localStorage.setItem('insightflux_workshop_registrations', JSON.stringify(existing));
      } catch (err) {
        console.error('LocalStorage workshop save error:', err);
      }

      try {
        await saveToFirestore('insightflux_workshop_registrations', payload);
      } catch (err) {
        console.error('Firebase workshop registration save error:', err);
      }

      if (statusEl) {
        statusEl.textContent = `Seat reserved for ${name}! You are registered for "${eventName}".`;
        statusEl.className = 'program-form-status success';
      }
      careersWorkshopForm.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    });
  }
})();

// ============================================================
// WEBSITE ENTRY FREE CONSULTING MODAL (SHOWN AFTER PAGE LOAD)
// ============================================================
(function initFreeConsultingEntryModal() {
  function showConsultingModal() {
    if (localStorage.getItem('insightflux_consulting_submitted') === 'true') return;
    if (sessionStorage.getItem('insightflux_consulting_dismissed') === 'true') return;
    if (document.getElementById('consulting-entry-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'consulting-entry-overlay';
    overlay.className = 'consulting-entry-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'consulting-entry-title');

    overlay.innerHTML = `
      <div class="consulting-entry-modal">
        <div class="consulting-entry-header">
          <button type="button" class="consulting-entry-close" id="consulting-entry-close" aria-label="Close consulting popup">&times;</button>
          <img src="assets/insightflux-logo-banner.png" alt="InsightFlux Analytics Logo" class="consulting-entry-logo">
          <h2 class="consulting-entry-title" id="consulting-entry-title">Get Free Consulting</h2>
          <p class="consulting-entry-subtitle">
            Please fill in your details to access the website<br>
            We're gearing up to connect with you — explore our website
          </p>
        </div>
        <div class="consulting-entry-body">
          <form id="consulting-entry-form">
            <div class="consulting-entry-field">
              <label for="consulting-name">Full Name *</label>
              <input type="text" id="consulting-name" placeholder="Your full name" required>
            </div>
            <div class="consulting-entry-field">
              <label for="consulting-phone">Phone Number *</label>
              <input type="tel" id="consulting-phone" placeholder="10-digit mobile number" required>
            </div>
            <div class="consulting-entry-field">
              <label for="consulting-city">City *</label>
              <input type="text" id="consulting-city" placeholder="Your city" required>
            </div>
            <button type="submit" class="consulting-entry-submit">Get Free Consulting</button>
            <div id="consulting-entry-feedback" class="consulting-entry-feedback" aria-live="polite"></div>
          </form>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    requestAnimationFrame(() => {
      overlay.classList.add('active');
    });

    const closePopup = () => {
      overlay.classList.remove('active');
      sessionStorage.setItem('insightflux_consulting_dismissed', 'true');
      setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 300);
    };

    const closeBtn = document.getElementById('consulting-entry-close');
    if (closeBtn) closeBtn.addEventListener('click', closePopup);

    const form = document.getElementById('consulting-entry-form');
    const feedbackEl = document.getElementById('consulting-entry-feedback');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('consulting-name').value.trim();
        const phoneRaw = document.getElementById('consulting-phone').value.trim();
        const city = document.getElementById('consulting-city').value.trim();
        const digitsOnly = phoneRaw.replace(/\D/g, '');

        if (!name || digitsOnly.length < 10 || !city) {
          if (feedbackEl) {
            feedbackEl.textContent = 'Please enter your name, a valid 10-digit phone number, and city.';
            feedbackEl.className = 'consulting-entry-feedback error';
          }
          return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';

        const leadPayload = {
          id: Date.now(),
          name,
          phone: phoneRaw,
          city,
          source: 'Website Entry Modal',
          date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        };

        try {
          const leads = JSON.parse(localStorage.getItem('insightflux_consulting_leads') || '[]');
          leads.unshift(leadPayload);
          localStorage.setItem('insightflux_consulting_leads', JSON.stringify(leads));
          localStorage.setItem('insightflux_consulting_submitted', 'true');
        } catch (err) {
          console.error('LocalStorage consulting save error:', err);
        }

        let attempts = 0;
        while (!window.db && attempts < 20) {
          await new Promise(resolve => setTimeout(resolve, 150));
          attempts++;
        }
        if (window.db) {
          try {
            await window.db.collection('insightflux_consulting_leads').add({
              ...leadPayload,
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
          } catch (err) {
            console.error('Firebase consulting lead save error:', err);
          }
        }

        if (feedbackEl) {
          feedbackEl.textContent = 'Thank you! Our team will connect with you shortly.';
          feedbackEl.className = 'consulting-entry-feedback success';
        }

        setTimeout(() => {
          overlay.classList.remove('active');
          setTimeout(() => {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          }, 300);
        }, 900);
      });
    }
  }

  let modalTriggered = false;
  const openModalOnce = () => {
    if (modalTriggered) return;
    modalTriggered = true;
    setTimeout(showConsultingModal, 250);
  };

  const triggerAfterLoad = () => {
    if (window.__INSIGHTFLUX_INTRO_DONE) {
      openModalOnce();
      return;
    }

    window.addEventListener('festiveIntroComplete', openModalOnce, { once: true });

    // Fallback if intro splash is not active (e.g. reduced motion or already played)
    setTimeout(() => {
      if (!window.__INSIGHTFLUX_INTRO_ACTIVE && !document.getElementById('festive-intro-splash')) {
        openModalOnce();
      }
    }, 900);
  };

  if (document.readyState === 'complete') {
    triggerAfterLoad();
  } else {
    window.addEventListener('load', triggerAfterLoad);
  }
})();

// ============================================================
// FAQ ACCORDION INTERACTION
// ============================================================
(function initFaqAccordion() {
  const faqList = document.getElementById('faq-list');
  if (!faqList) return;

  faqList.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-question');
    if (!btn) return;

    const item = btn.closest('.faq-item');
    if (!item) return;

    const isActive = item.classList.contains('active');
    faqList.querySelectorAll('.faq-item').forEach((other) => {
      other.classList.remove('active');
      const otherBtn = other.querySelector('.faq-question');
      if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
    });

    if (!isActive) {
      item.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
})();

// ============================================================
// COLOURFUL CHRISTMAS & NEW YEAR 2027 STORY ENGINE LOADER
// ============================================================
(function loadFestiveStory() {
  if (document.querySelector('script[src*="festive-story.js"]')) return;
  const s = document.createElement('script');
  s.src = 'js/festive-story.js';
  s.defer = true;
  document.head.appendChild(s);
})();


