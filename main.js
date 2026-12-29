import './style.css';

// Intersection Observer for Scroll Animations
const observerOptions = {
  root: null,
  rootMargin: '0px',
  threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      
      // If it's a skill item, animate the bar width
      if (entry.target.classList.contains('skill-item')) {
        const fill = entry.target.querySelector('.skill-bar-fill');
        if (fill) {
          fill.style.width = fill.getAttribute('data-width');
        }
      }
      
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
  // Loading Screen Logic
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
      setTimeout(() => {
        loadingScreen.remove();
      }, 500); // Wait for transition to finish
    }, 400); // 0.4 second loading screen delay
  }

  // Discord Copy to Clipboard Logic
  const discordBtn = document.getElementById('discord-btn');
  const toast = document.getElementById('toast');
  if (discordBtn && toast) {
    discordBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText('akainplayz').then(() => {
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
        }, 3000);
      });
    });
  }

  // Add fade-in class to all sections and cards
  const elementsToAnimate = document.querySelectorAll('.glass-card, .section-title, .skill-item');
  
  elementsToAnimate.forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });
  
  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });

  // --- Advanced Interactive Effects (144Hz+ Optimized) ---
  
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  
  // Canvas Trail Setup
  const canvas = document.getElementById('cursor-canvas');
  let ctx = null;
  const trailLength = 20; // Shorter, cleaner trail
  let trail = [];
  let isHovering = false;

  for (let i = 0; i < trailLength; i++) {
    trail.push({ x: mouseX, y: mouseY });
  }

  if (canvas) {
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }
  
  let parallaxX = 0;
  let parallaxY = 0;
  let targetParallaxX = 0;
  let targetParallaxY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Target for parallax
    targetParallaxX = (mouseX / window.innerWidth - 0.5);
    targetParallaxY = (mouseY / window.innerHeight - 0.5);
  });

  const orbs = document.querySelectorAll('.bg-orb');

  // Hover states for links
  const interactables = document.querySelectorAll('a, button, .btn, .social-btn');
  interactables.forEach(el => {
    el.addEventListener('mouseenter', () => isHovering = true);
    el.addEventListener('mouseleave', () => isHovering = false);
  });

  // 3D Tilt Effect State
  const cards = document.querySelectorAll('.glass-card');
  cards.forEach(card => {
    card.targetRotateX = 0;
    card.targetRotateY = 0;
    card.currentRotateX = 0;
    card.currentRotateY = 0;

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; 
      const y = e.clientY - rect.top;  
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      card.targetRotateX = ((y - centerY) / centerY) * -10; 
      card.targetRotateY = ((x - centerX) / centerX) * 10;
    });
    
    card.addEventListener('mouseleave', () => {
      card.targetRotateX = 0;
      card.targetRotateY = 0;
    });
  });

  // Lerp Helper
  const lerp = (start, end, factor) => start + (end - start) * factor;

  // Main Render Loop (Locks to Monitor Refresh Rate)
  function renderLoop() {
    // 1. Update Canvas Trail
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Physics-based rope trailing
      trail[0].x = lerp(trail[0].x, mouseX, 0.5);
      trail[0].y = lerp(trail[0].y, mouseY, 0.5);
      
      for (let i = 1; i < trailLength; i++) {
        trail[i].x = lerp(trail[i].x, trail[i - 1].x, 0.5);
        trail[i].y = lerp(trail[i].y, trail[i - 1].y, 0.5);
      }
      
      // Draw Tapering Professional Ribbon
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      for (let i = 1; i < trailLength; i++) {
        const ratio = 1 - (i / trailLength); // 1 at head, 0 at tail
        
        // Neon Pink when hovering, Neon Purple when normal
        const baseColor = isHovering ? '247, 37, 133' : '184, 41, 255';
        
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        
        ctx.strokeStyle = `rgba(${baseColor}, ${ratio * 0.8})`;
        ctx.lineWidth = (isHovering ? 6 : 3) * Math.max(ratio, 0.1);
        
        // Add subtle glow to the thicker part of the trail
        if (i < 5) {
          ctx.shadowBlur = isHovering ? 15 : 10;
          ctx.shadowColor = `rgba(${baseColor}, ${ratio})`;
        } else {
          ctx.shadowBlur = 0;
        }
        
        ctx.stroke();
      }
      
      // Draw solid head dot
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, isHovering ? 5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#fff';
      ctx.fill();
    }

    // 2. Update Parallax Orbs
    parallaxX = lerp(parallaxX, targetParallaxX, 0.05);
    parallaxY = lerp(parallaxY, targetParallaxY, 0.05);
    
    orbs.forEach((orb, index) => {
      const speed = (index + 1) * 30; 
      orb.style.marginLeft = `${parallaxX * speed}px`;
      orb.style.marginTop = `${parallaxY * speed}px`;
    });

    // 3. Update 3D Tilt Cards
    cards.forEach(card => {
      card.currentRotateX = lerp(card.currentRotateX, card.targetRotateX, 0.1);
      card.currentRotateY = lerp(card.currentRotateY, card.targetRotateY, 0.1);
      
      if (Math.abs(card.currentRotateX) > 0.01 || Math.abs(card.currentRotateY) > 0.01 || card.targetRotateX !== 0) {
        card.style.transform = `perspective(1000px) rotateX(${card.currentRotateX}deg) rotateY(${card.currentRotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      } else {
        card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
      }
    });

    requestAnimationFrame(renderLoop);
  }
  
  // Start the buttery smooth loop
  requestAnimationFrame(renderLoop);
});
