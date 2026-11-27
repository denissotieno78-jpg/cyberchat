// Interactive glowing bubbles
document.addEventListener('DOMContentLoaded', function() {
  const container = document.querySelector('.bubbles-container');
  if (!container) return;
  
  const colors = ['#00ff66', '#66ff99', '#00cc55', '#33ff77', '#00ffaa'];
  
  // Create bubbles
  for (let i = 0; i < 15; i++) {
    createBubble();
  }
  
  function createBubble() {
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    
    // Random properties
    const size = Math.random() * 60 + 20;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const posX = Math.random() * 100;
    const posY = Math.random() * 100;
    const duration = Math.random() * 20 + 10;
    const delay = Math.random() * 5;
    
    // Apply styles
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.background = `radial-gradient(circle at 30% 30%, ${color}, transparent)`;
    bubble.style.border = `1px solid ${color}`;
    bubble.style.boxShadow = `0 0 ${size/2}px ${size/4}px ${color}40`;
    bubble.style.left = `${posX}%`;
    bubble.style.top = `${posY}%`;
    bubble.style.animationDuration = `${duration}s`;
    bubble.style.animationDelay = `${delay}s`;
    
    // Add movement pattern
    const moveX = Math.random() * 100 - 50;
    const moveY = Math.random() * 100 - 50;
    bubble.style.setProperty('--move-x', `${moveX}px`);
    bubble.style.setProperty('--move-y', `${moveY}px`);
    
    // Interactive effects
    let glowInterval;
    
    bubble.addEventListener('mouseenter', function() {
      this.style.boxShadow = `0 0 ${size}px ${size/2}px ${color}`;
      this.style.transform = 'scale(1.2)';
      this.style.zIndex = '1000';
      
      // Pulsing glow effect
      let pulse = 1;
      glowInterval = setInterval(() => {
        pulse = pulse === 1 ? 1.3 : 1;
        this.style.boxShadow = `0 0 ${size * pulse}px ${size/2 * pulse}px ${color}`;
      }, 500);
      
      // Create ripple effect
      createRipple(this);
    });
    
    bubble.addEventListener('mouseleave', function() {
      this.style.boxShadow = `0 0 ${size/2}px ${size/4}px ${color}40`;
      this.style.transform = 'scale(1)';
      this.style.zIndex = 'auto';
      clearInterval(glowInterval);
    });
    
    bubble.addEventListener('click', function(e) {
      e.stopPropagation();
      
      // Explode effect
      explodeBubble(this, color);
      
      // Create new bubble after delay
      setTimeout(createBubble, 1000);
      
      // Remove clicked bubble
      setTimeout(() => {
        if (this.parentNode) {
          this.parentNode.removeChild(this);
        }
      }, 500);
    });
    
    container.appendChild(bubble);
  }
  
  function createRipple(bubble) {
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    
    const rect = bubble.getBoundingClientRect();
    const size = parseInt(bubble.style.width);
    
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${rect.left}px`;
    ripple.style.top = `${rect.top}px`;
    ripple.style.borderColor = bubble.style.background.split(' ')[2] || '#00ff66';
    
    document.body.appendChild(ripple);
    
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 1000);
  }
  
  function explodeBubble(bubble, color) {
    const rect = bubble.getBoundingClientRect();
    const particleCount = 12;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      const angle = (i * 360 / particleCount) * (Math.PI / 180);
      const distance = 100;
      const size = Math.random() * 10 + 5;
      
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.background = color;
      particle.style.borderRadius = '50%';
      particle.style.position = 'fixed';
      particle.style.left = `${rect.left + rect.width/2}px`;
      particle.style.top = `${rect.top + rect.height/2}px`;
      particle.style.zIndex = '999';
      particle.style.boxShadow = `0 0 ${size*2}px ${color}`;
      
      document.body.appendChild(particle);
      
      // Animate particle
      const endX = rect.left + rect.width/2 + Math.cos(angle) * distance;
      const endY = rect.top + rect.height/2 + Math.sin(angle) * distance;
      
      particle.animate([
        { 
          transform: 'translate(0, 0) scale(1)',
          opacity: 1
        },
        { 
          transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0.1)`,
          opacity: 0
        }
      ], {
        duration: 800,
        easing: 'cubic-bezier(0.215, 0.610, 0.355, 1)'
      });
      
      // Remove particle after animation
      setTimeout(() => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle);
        }
      }, 800);
    }
    
    // Shrink and fade bubble
    bubble.animate([
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(0)', opacity: 0 }
    ], {
      duration: 500,
      easing: 'ease-out'
    });
  }
  
  // Click anywhere to add bubble
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('bubble') || e.target.closest('.bubble')) {
      return;
    }
    
    // Add bubble at click position
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.random() * 40 + 20;
    
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.background = `radial-gradient(circle at 30% 30%, ${color}, transparent)`;
    bubble.style.border = `1px solid ${color}`;
    bubble.style.boxShadow = `0 0 ${size/2}px ${size/4}px ${color}40`;
    bubble.style.position = 'fixed';
    bubble.style.left = `${e.clientX - size/2}px`;
    bubble.style.top = `${e.clientY - size/2}px`;
    bubble.style.zIndex = '900';
    
    container.appendChild(bubble);
    
    // Float up animation
    bubble.animate([
      { transform: 'translateY(0) scale(0.5)', opacity: 0 },
      { transform: 'translateY(0) scale(1)', opacity: 1 },
      { transform: 'translateY(-100px) scale(0.5)', opacity: 0 }
    ], {
      duration: 2000,
      easing: 'ease-out'
    });
    
    // Remove after animation
    setTimeout(() => {
      if (bubble.parentNode) {
        bubble.parentNode.removeChild(bubble);
      }
    }, 2000);
  });
});