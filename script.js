/* Presentation script: navigation, progress, dots, tab switcher, lightbox, and keyboard/wheel support */
(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const progressBar = document.getElementById('progress-bar');
  const dotsContainer = document.querySelector('.dots');
  let index = 0;

  function updateUI(){
    slides.forEach((s,i)=> s.classList.toggle('active', i===index));
    const pct = Math.round((index/(slides.length-1))*100);
    progressBar.style.width = pct + '%';
    dotsContainer.querySelectorAll('button').forEach((b,i)=> b.classList.toggle('active', i===index));
    slides[index].querySelector('.card')?.focus?.();
  }

  slides.forEach((s,i)=>{
    const b = document.createElement('button');
    b.addEventListener('click',()=>{ goTo(i) });
    b.setAttribute('aria-label', `Go to Slide ${i + 1}`);
    if(i===0) b.classList.add('active');
    dotsContainer.appendChild(b);
  });

  function goTo(i){
    if(i<0) i=0; if(i>slides.length-1) i=slides.length-1;
    if(i===index) return;
    index = i; updateUI();
  }

  prevBtn.addEventListener('click',()=> goTo(index-1));
  nextBtn.addEventListener('click',()=> goTo(index+1));

  // Restart Button
  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      goTo(0);
    });
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e)=>{
    // Ignore keys if lightbox is active
    if (document.getElementById('lightbox').classList.contains('active')) {
      if (e.key === 'Escape') closeLightbox();
      return;
    }
    if(e.key==='ArrowRight' || e.key==='PageDown') goTo(index+1);
    if(e.key==='ArrowLeft' || e.key==='PageUp') goTo(index-1);
  });

  // Wheel support
  let wheelTimeout = null;
  window.addEventListener('wheel', (e)=>{
    if(wheelTimeout || document.getElementById('lightbox').classList.contains('active')) return;
    if(e.deltaY>20) goTo(index+1);
    if(e.deltaY<-20) goTo(index-1);
    wheelTimeout = setTimeout(()=> wheelTimeout=null, 250);
  }, {passive:true});

  // Touch swipe support
  let startY = null;
  window.addEventListener('touchstart', (e)=> startY = e.touches[0].clientY, {passive:true});
  window.addEventListener('touchend', (e)=>{
    if(startY==null || document.getElementById('lightbox').classList.contains('active')) return;
    const endY = e.changedTouches[0].clientY;
    const diff = startY - endY;
    if(Math.abs(diff)>50){ if(diff>0) goTo(index+1); else goTo(index-1); }
    startY=null;
  });

  // Screenshot Tab Switching Logic
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTabId = btn.getAttribute('data-tab');
      
      // Deactivate all tab buttons & contents
      tabButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      // Activate clicked tab button & content
      btn.classList.add('active');
      const targetContent = document.getElementById(targetTabId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });

  // Lightbox overlay logic
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(imgSrc, captionText) {
    lightboxImg.src = imgSrc;
    lightboxImg.alt = captionText;
    lightboxCaption.textContent = captionText;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    // Clear src after fade transition
    setTimeout(() => {
      if (!lightbox.classList.contains('active')) {
        lightboxImg.src = '';
        lightboxImg.alt = '';
        lightboxCaption.textContent = '';
      }
    }, 300);
  }

  // Bind lightbox triggers
  document.querySelectorAll('.lightbox-trigger').forEach(trigger => {
    // Enable click
    trigger.addEventListener('click', () => {
      openLightbox(trigger.src, trigger.getAttribute('data-caption') || trigger.alt);
    });
    
    // Enable enter key for browser accessibility (from mockup container)
    const mockup = trigger.closest('.browser-mockup');
    if (mockup) {
      mockup.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          openLightbox(trigger.src, trigger.getAttribute('data-caption') || trigger.alt);
        }
      });
    }
  });

  // Close lightbox on wrapper/close button click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxClose) {
      closeLightbox();
    }
  });

  window.addEventListener('resize', ()=> updateUI());
  updateUI();
})();
