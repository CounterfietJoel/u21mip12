/**
 * CIMS Course Portal Shared Core JavaScript (Dual-Mode Video Engine)
 * Course: U21MIP12 - Computer Integrated Systems
 * Mechatronics Engineering | KPR Institute of Engineering and Technology
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Highlight current navigation item based on current page URL
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.cims-nav-item a, .cims-unit-pill');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === currentPath || (currentPath === '' && href === 'index.html'))) {
      if (link.parentElement.classList.contains('cims-nav-item')) {
        link.parentElement.classList.add('active');
      } else if (link.classList.contains('cims-unit-pill')) {
        link.classList.add('active');
      }
    }
  });

  // 2. Safe MathJax re-render helper
  window.triggerMathTypeset = function() {
    if (window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetPromise().catch((err) => console.warn('MathJax typeset error:', err));
    }
  };

  // 3. Dual-Mode YouTube Video Initializer (Eliminates Error 153 in file:// mode)
  initDualModeVideos();
});

/**
 * Handles video rendering for both file:// (Direct Explorer) and http:// (Localhost Server)
 */
function initDualModeVideos() {
  const isFileProtocol = window.location.protocol === 'file:';
  const videoCards = document.querySelectorAll('.cims-video-card');
  const videoSections = document.querySelectorAll('.cims-video-section');

  // Insert or update mode notification banner in each video section
  videoSections.forEach(section => {
    let modeNotice = section.querySelector('.cims-mode-notice');
    if (!modeNotice) {
      modeNotice = document.createElement('div');
      modeNotice.className = 'cims-mode-notice';
      const headerDiv = section.querySelector('.flex');
      if (headerDiv && headerDiv.nextSibling) {
        section.insertBefore(modeNotice, headerDiv.nextSibling);
      } else {
        section.insertBefore(modeNotice, section.firstChild);
      }
    }

    if (isFileProtocol) {
      modeNotice.className = 'cims-mode-notice file-mode';
      modeNotice.innerHTML = `
        <div class="flex items-center gap-2">
          <span>💡</span>
          <span><strong>Local File Mode (file://):</strong> To prevent browser security blocks (YouTube Error 153), videos open directly on YouTube. To use in-page embedded video players, launch via <strong>Launch_Course_Portal.bat</strong> (or run on localhost).</span>
        </div>
      `;
    } else {
      modeNotice.className = 'cims-mode-notice http-mode';
      modeNotice.innerHTML = `
        <div class="flex items-center gap-2">
          <span>🟢</span>
          <span><strong>Web Server Mode (${window.location.protocol}//):</strong> Embedded in-page YouTube video streaming is enabled.</span>
        </div>
      `;
    }
  });

  // Populate media box in each video card
  videoCards.forEach(card => {
    const videoId = card.getAttribute('data-video-id');
    const title = card.getAttribute('data-title') || 'Video Lecture';
    const mediaBox = card.querySelector('.cims-video-media-box');
    
    if (!mediaBox || !videoId) return;

    if (isFileProtocol) {
      // In Local File Mode: Render clean, rich thumbnail facade that launches YouTube directly
      mediaBox.innerHTML = `
        <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" rel="noopener noreferrer" class="cims-video-facade" title="Click to watch on YouTube (${title})">
          <img src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="${title}" loading="lazy" onerror="this.src='https://img.youtube.com/vi/${videoId}/mqdefault.jpg'">
          <div class="cims-play-overlay">
            <div class="cims-play-btn-circle">
              <svg style="width:24px;height:24px;margin-left:3px;" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
            <span class="cims-play-text">Watch on YouTube ↗</span>
          </div>
        </a>
      `;
    } else {
      // In HTTP / Web Server Mode: Render responsive iframe embed
      mediaBox.innerHTML = `
        <iframe 
          src="https://www.youtube-nocookie.com/embed/${videoId}?rel=0&enablejsapi=1" 
          title="${title}" 
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen>
        </iframe>
      `;
    }
  });
}
