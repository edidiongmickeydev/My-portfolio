 /* ---------- Utilities ---------- */
    const clamp = (v,a,b) => Math.max(a, Math.min(b, v));

    /* ---------- Particles (canvas) ---------- */
    (function(){
      const canvas = document.getElementById('particles');
      const ctx = canvas.getContext('2d');
      let w = canvas.width = innerWidth;
      let h = canvas.height = innerHeight;
      let particles = [];
      const COUNT = Math.round((w*h) / 52000); // scale number by screen size

      function rand(min,max){ return Math.random()*(max-min)+min; }

      function make(){
        particles = [];
        for(let i=0;i<COUNT;i++){
          particles.push({
            x: Math.random()*w,
            y: Math.random()*h,
            r: rand(0.6,2.2),
            vx: rand(-0.15,0.15),
            vy: rand(-0.05,0.05),
            hue: Math.random()*360
          });
        }
   }

      function onResize(){
        w = canvas.width = innerWidth;
        h = canvas.height = innerHeight;
        make();
      }
      addEventListener('resize', onResize);
      make();

      function draw(){
        ctx.clearRect(0,0,w,h);
        for(const p of particles){
          p.x += p.vx;
          p.y += p.vy;
          if(p.x < -10) p.x = w+10;
          if(p.x > w+10) p.x = -10;
          if(p.y < -10) p.y = h+10;
          if(p.y > h+10) p.y = -10;

          const g = ctx.createLinearGradient(p.x, p.y, p.x + 30, p.y + 30);
          g.addColorStop(0, 'rgba(0,255,255,0.06)');
          g.addColorStop(0.5, 'rgba(191,0,255,0.04)');
          g.addColorStop(1, 'rgba(255,0,128,0.02)');

          ctx.beginPath();
          ctx.fillStyle = g;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
          ctx.fill();
        }
        requestAnimationFrame(draw);
      }
      draw();
    })();

    /* ---------- Cursor glow ---------- */
    (function(){
      const cursor = document.getElementById('cursor');
      document.addEventListener('mousemove', e => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top  = e.clientY + 'px';
        // subtle scale effect when over interactive elements
        const t = e.target.closest('button, a, .project, .domain-card, input, textarea');
        cursor.style.transform = t ? 'scale(1.25)' : 'scale(0.8)';
      });
      // hide cursor glow on touch devices
      if(('ontouchstart' in window) || navigator.maxTouchPoints){
        cursor.style.display = 'none';
      }
    })();

    /* ---------- Scroll gradient flow & subtle movement ---------- */
    (function(){
      const root = document.documentElement;
      function updateFlow(){
        const s = window.scrollY || window.pageYOffset;
        const h = document.body.scrollHeight - window.innerHeight;
        const t = h? (s/h) : 0;
        // compute gradient focus points
        const gx = 20 + t*60; // 20% -> 80%
        const gy = 30 + t*40;
        const gx2 = 90 - t*50;
        const gy2 = 80 - t*50;
        root.style.setProperty('--gx', gx + '%');
        root.style.setProperty('--gy', gy + '%');
        root.style.setProperty('--gx2', gx2 + '%');
        root.style.setProperty('--gy2', gy2 + '%');
      }
      addEventListener('scroll', () => requestAnimationFrame(updateFlow));
      updateFlow();
    })();

    /* ---------- Scroll reveal (works down + up) ---------- */
    (function(){
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if(entry.isIntersecting){
            entry.target.classList.add('in');
          } else {
  // Remove 'in' when element starts leaving view (either direction)
  entry.target.classList.remove('in');
}
        });
      }, {
        root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.12
      });

      document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    })();

    /* ---------- Tiny typing+scan effect for neural signature ---------- */
    (function(){
      const el = document.getElementById('neuralText');
      const name = el.textContent.trim();
      el.textContent = '';
      let i=0;
      function type(){
        if(i <= name.length){
          el.textContent = name.slice(0,i);
          i++;
          setTimeout(type, 60 + Math.random()*60);
        } else {
          // after typing, give a subtle pulse
          el.animate([{filter:'brightness(1)'},{filter:'brightness(1.25)'}],{duration:1200,iterations:2});
        }
      }
      // start after a short delay so it's noticeable
      setTimeout(type, 400);
    })();

    /* ---------- Accessibility: allow keyboard focusing to show cursor hints ---------- */
    (function(){
      document.addEventListener('keydown', (e) => {
        if(e.key === 'Tab') document.body.classList.add('keyboard-nav');
      });
    })();

    /* ---------- Small performance note: reduce motion if user prefers reduced motion ---------- */
    (function(){
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        document.querySelectorAll('.scan-line').forEach(s => s.style.display = 'none');
        document.querySelectorAll('.cursor-glow').forEach(c => c.style.display = 'none');
        // stop canvas animation by removing it (lightweight)
        const c = document.getElementById('particles');
        if(c) c.remove();
      }
    })();