// Matrix-style raining code animation
document.addEventListener('DOMContentLoaded', function() {
  const canvas = document.getElementById('matrixCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  
  // Set canvas to full window
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Matrix characters
  const matrixChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
  const chars = matrixChars.split("");
  
  const fontSize = 14;
  const columns = canvas.width / fontSize;
  const drops = [];
  
  // Initialize drops
  for (let i = 0; i < columns; i++) {
    drops[i] = Math.floor(Math.random() * canvas.height / fontSize) * fontSize;
  }
  
  // Matrix colors
  const colors = ['#00ff66', '#66ff99', '#00cc55', '#33ff77'];
  
  function drawMatrix() {
    // Semi-transparent black to create trail effect
    ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < drops.length; i++) {
      // Random character
      const char = chars[Math.floor(Math.random() * chars.length)];
      
      // Random color
      const colorIndex = Math.floor(Math.random() * colors.length);
      const isBright = Math.random() > 0.7;
      
      ctx.fillStyle = isBright ? '#ffffff' : colors[colorIndex];
      ctx.font = `${fontSize}px 'Courier New', monospace`;
      
      // Draw character
      ctx.fillText(char, i * fontSize, drops[i] * fontSize);
      
      // Move drop down
      drops[i]++;
      
      // Randomly reset drop to top
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
    }
  }
  
  // Animation loop
  function animate() {
    drawMatrix();
    requestAnimationFrame(animate);
  }
  
  // Start animation
  animate();
  
  // Resize handler
  window.addEventListener('resize', function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
  
  // Add interactive particles on click
  canvas.addEventListener('click', function(e) {
    createParticleExplosion(e.clientX, e.clientY);
  });
  
  function createParticleExplosion(x, y) {
    const particles = [];
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: x,
        y: y,
        size: Math.random() * 3 + 1,
        speedX: Math.random() * 6 - 3,
        speedY: Math.random() * 6 - 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 100
      });
    }
    
    function drawParticles() {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        p.x += p.speedX;
        p.y += p.speedY;
        p.life--;
        p.size *= 0.97;
      }
      
      // Remove dead particles
      for (let i = particles.length - 1; i >= 0; i--) {
        if (particles[i].life <= 0) {
          particles.splice(i, 1);
        }
      }
      
      if (particles.length > 0) {
        requestAnimationFrame(drawParticles);
      }
    }
    
    drawParticles();
  }
});