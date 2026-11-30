/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Download, 
  Mail, 
  Linkedin, 
  Github, 
  Play, 
  Pause,
  SkipBack, 
  SkipForward, 
  ExternalLink,
  Menu,
  X
} from 'lucide-react';

export default function App() {
  const [activeVisual, setActiveVisual] = useState(0);
  const [hoverVisual, setHoverVisual] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const currentScrollRef = useRef(0);
  const targetScrollRef = useRef(0);
  const isAnimatingRef = useRef(false);

  // Refs for scroll-scrubbing animations
  const profileWrapperRef = useRef<HTMLDivElement>(null);
  const svgRectRef = useRef<SVGRectElement>(null);
  const profileImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveVisual((prev) => (prev + 1) % 4);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const displayVisual = hoverVisual !== null ? hoverVisual : activeVisual;

  const handleNext = () => {
    setActiveVisual((prev) => (prev + 1) % 4);
  };

  const handlePrev = () => {
    setActiveVisual((prev) => (prev - 1 + 4) % 4);
  };
  
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const scrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    const wrapper = document.getElementById('main-wrapper');
    if (target && wrapper) {
      if (window.innerWidth >= 768) {
        // Temporarily stop current animation to let smooth scrollTo take control
        isAnimatingRef.current = false;
        targetScrollRef.current = target.offsetLeft;
        currentScrollRef.current = target.offsetLeft;
        
        wrapper.scrollTo({
          left: target.offsetLeft,
          behavior: 'smooth'
        });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    const mainWrapper = document.getElementById('main-wrapper');
    if (!mainWrapper) return;

    // Handle initial scroll alignment
    if (window.innerWidth >= 768) {
      currentScrollRef.current = mainWrapper.scrollLeft;
      targetScrollRef.current = mainWrapper.scrollLeft;
    }

    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth < 768) {
        return; // Natural vertical scroll on mobile
      }

      // Check if the user is scrolling vertically inside an element that has vertical overflow-y-auto
      let target = e.target as HTMLElement | null;
      let isVerticalScrollLocked = false;

      while (target && target !== mainWrapper) {
        if (target.scrollHeight > target.clientHeight) {
          const style = window.getComputedStyle(target);
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
            const isScrollingUp = e.deltaY < 0;
            const isScrollingDown = e.deltaY > 0;
            const isAtTop = target.scrollTop === 0;
            const isAtBottom = Math.abs(target.scrollHeight - target.clientHeight - target.scrollTop) < 2;

            if ((isScrollingUp && !isAtTop) || (isScrollingDown && !isAtBottom)) {
              isVerticalScrollLocked = true;
              break;
            }
          }
        }
        target = target.parentElement;
      }

      if (!isVerticalScrollLocked) {
        e.preventDefault();
        const maxScroll = mainWrapper.scrollWidth - mainWrapper.clientWidth;
        // Increment targetScroll dynamically on wheel
        targetScrollRef.current = Math.max(0, Math.min(maxScroll, targetScrollRef.current + e.deltaY));
      }
    };

    // Synchronize current/target values if scrolling is updated externally (e.g. scrollToSection)
    const handleScroll = () => {
      if (window.innerWidth < 768) return;
      if (!isAnimatingRef.current) {
        currentScrollRef.current = mainWrapper.scrollLeft;
        targetScrollRef.current = mainWrapper.scrollLeft;
      }
    };

    let radarPathLength = 3000;
    const radarPathInit = document.getElementById('radar-data-path') as unknown as SVGGeometryElement;
    if (radarPathInit && radarPathInit.getTotalLength) {
      radarPathLength = radarPathInit.getTotalLength();
      radarPathInit.style.strokeDasharray = radarPathLength.toString();
      radarPathInit.style.strokeDashoffset = radarPathLength.toString();
    }

    // Global JavaScript state variable for Hero Looping
    let isHeroLooping = true;

    // Standalone reusable Splat & Absorb Physics trigger
    const triggerSplatEffect = () => {
      const palette = ['#39FF14', '#FF7F00', '#00FFFF', '#FF00FF'];
      const splatBlobs = document.querySelectorAll('.hero-splat-blob');
      const letters = document.querySelectorAll('.hero-letter');

      splatBlobs.forEach((blob, idx) => {
        const color = palette[idx % palette.length];
        blob.setAttribute('fill', color);
        blob.classList.remove('splat-blob-anim');
        void (blob as unknown as HTMLElement).offsetWidth;
        blob.classList.add('splat-blob-anim');
      });

      letters.forEach((letter, idx) => {
        const color = palette[idx % palette.length];
        (letter as HTMLElement).style.setProperty('--splat-color', color);
        letter.classList.remove('splat-absorb-anim');
        void (letter as HTMLElement).offsetWidth;
        letter.classList.add('splat-absorb-anim');
      });

      setTimeout(() => {
        letters.forEach((letter) => {
          letter.classList.remove('splat-absorb-anim');
        });
        splatBlobs.forEach((blob) => {
          blob.classList.remove('splat-blob-anim');
        });
      }, 3000);
    };

    // Auto-trigger on page load after initial SVG drawing begins
    setTimeout(triggerSplatEffect, 600);

    const meLink = document.getElementById('nav-me-link');
    const mobileMeLink = document.getElementById('mobile-nav-me-link');

    const handleMeClick = (e: Event) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.innerWidth >= 768) {
        isAnimatingRef.current = false;
        targetScrollRef.current = 0;
        currentScrollRef.current = 0;
        mainWrapper.scrollTo({ left: 0, behavior: 'smooth' });
      }
      setIsMobileMenuOpen(false);

      // Set Hero Sine-Wave Looping to true (in case user scrolled and paused it)
      isHeroLooping = true;

      // Re-trigger the colorful explosion
      triggerSplatEffect();
    };

    if (meLink) meLink.addEventListener('click', handleMeClick);
    if (mobileMeLink) mobileMeLink.addEventListener('click', handleMeClick);

    // Cancel loop if user scrolls manually
    const handleUserScrollInteraction = () => {
      if (isHeroLooping) {
        isHeroLooping = false;
      }
    };
    window.addEventListener('wheel', handleUserScrollInteraction, { passive: true });
    window.addEventListener('touchmove', handleUserScrollInteraction, { passive: true });

    let rId: number;
    let hasScrolled = false;
    let autoTypeProgress = 0;
    let lastContactProgress = 0;

    // Timeline Data Storage & Typewriter Initialization (Titles are Static, Meta & Details are Typed)
    interface TimelineRoleState {
      roleEl: HTMLElement | null;
      detailsEl: HTMLElement | null;
      detailsOriginal: string;
      metaEl: HTMLElement | null;
      metaOriginal: string;
      threshold: number;
      metaProgress: number;
      detailsProgress: number;
    }

    const timelineRoles: TimelineRoleState[] = [];
    const experienceRoles = document.querySelectorAll('.experience-role');
    const thresholds = [0.25, 0.55, 0.85];

    experienceRoles.forEach((roleEl, index) => {
      const parentRole = roleEl as HTMLElement;
      const metaEl = parentRole.querySelector('.timeline-meta') as HTMLElement | null;
      const metaOriginal = metaEl ? (metaEl.dataset.originalText || '') : '';
      const detailsEl = parentRole.querySelector('.timeline-details') as HTMLElement | null;
      const detailsOriginal = detailsEl ? (detailsEl.dataset.originalText || '') : '';

      // Ensure empty starting state for typed elements
      if (metaEl) metaEl.textContent = '';
      if (detailsEl) detailsEl.textContent = '';

      timelineRoles.push({
        roleEl: parentRole,
        detailsEl,
        detailsOriginal,
        metaEl,
        metaOriginal,
        threshold: thresholds[index] ?? 0.25,
        metaProgress: 0,
        detailsProgress: 0,
      });
    });

    const tick = () => {
      let currentScrollPos = 0;
      if (window.innerWidth >= 768) {
        const diff = targetScrollRef.current - currentScrollRef.current;
        if (Math.abs(diff) > 0.1) {
          isAnimatingRef.current = true;
          // Buttery-smooth lerp interpolation (0.08 multiplier)
          currentScrollRef.current += diff * 0.08;
          mainWrapper.scrollLeft = currentScrollRef.current;
        } else {
          if (isAnimatingRef.current) {
            currentScrollRef.current = targetScrollRef.current;
            mainWrapper.scrollLeft = currentScrollRef.current;
            isAnimatingRef.current = false;
          }
        }
        currentScrollPos = currentScrollRef.current;
      } else {
        currentScrollPos = window.scrollY || document.documentElement.scrollTop;
      }

      const letters = document.querySelectorAll('.hero-letter');
      const totalLetters = letters.length;
      const staggerOffset = 0.1;

      if (isHeroLooping) {
        hasScrolled = true;
        letters.forEach(letter => {
          (letter as SVGTextElement).style.animation = 'none';
        });
        const time = performance.now() * 0.0015;
        const loopProgress = (Math.sin(time) + 1) / 2;
        letters.forEach((letter, index) => {
          const letterProgress = Math.max(0, Math.min(1, (loopProgress * (1 + (totalLetters * staggerOffset))) - (index * staggerOffset)));
          (letter as SVGTextElement).style.strokeDashoffset = `${2000 * letterProgress}`;
        });
      } else {
        if (currentScrollPos > 0 && !hasScrolled) {
          hasScrolled = true;
          letters.forEach(letter => {
            (letter as SVGTextElement).style.animation = 'none';
          });
        }

        // Scrubbing animations mapped from 0 to 800 pixels of scroll distance
        const scrollProgress = Math.min(Math.max(currentScrollPos / 800, 0), 1);
        
        if (hasScrolled) {
          letters.forEach((letter, index) => {
            const letterProgress = Math.max(0, Math.min(1, (scrollProgress * (1 + (totalLetters * staggerOffset))) - (index * staggerOffset)));
            (letter as SVGTextElement).style.strokeDashoffset = `${2000 * letterProgress}`;
          });
        }
      }

      // Hero content subtle fade-out as user scrolls toward Experience
      const homeContent = document.getElementById('home-content');
      if (homeContent) {
        let homeFade = 1;
        if (window.innerWidth >= 768) {
          homeFade = Math.max(0, Math.min(1, 1 - (currentScrollPos - 150) / 450));
        } else {
          const scrollY = window.scrollY || document.documentElement.scrollTop;
          homeFade = Math.max(0, Math.min(1, 1 - (scrollY - 100) / 400));
        }
        homeContent.style.opacity = homeFade.toString();
        homeContent.style.transform = `translateY(${-(1 - homeFade) * 20}px)`;
      }

      // 1. Scroll-Scrubbed Axis & Threshold Typewriter Reveal
      const experienceSection = document.getElementById('experience');
      const spineLine = document.getElementById('experience-spine-line');
      const role0 = document.getElementById('experience-role-0');
      const role1 = document.getElementById('experience-role-1');
      const role2 = document.getElementById('experience-role-2');
      const node0 = document.getElementById('spine-node-0');
      const node1 = document.getElementById('spine-node-1');
      const node2 = document.getElementById('spine-node-2');

      if (experienceSection) {
        let experienceProgress = 0;
        if (window.innerWidth >= 768) {
          const vw = window.innerWidth;
          // Dynamically calculated using experienceSection.offsetLeft
          const expDist = currentScrollPos + vw - experienceSection.offsetLeft;
          experienceProgress = Math.max(0, Math.min(1, (expDist - vw / 2) / (vw / 2)));
        } else {
          const vh = window.innerHeight;
          const scrollY = window.scrollY || document.documentElement.scrollTop;
          // Dynamically calculated using experienceSection.offsetTop and window.innerHeight
          const expDist = scrollY + vh - experienceSection.offsetTop;
          experienceProgress = Math.max(0, Math.min(1, (expDist - vh / 4) / (vh * 0.75)));
        }

        // The Spine: Tie the central line's scale directly to experienceProgress
        if (spineLine) {
          spineLine.style.transform = 'scaleY(' + experienceProgress + ')';
        }

        const nodes = [node0, node1, node2];

        // The Trigger Math: Check experienceProgress against thresholds (Typewriter strictly on Meta and Details)
        timelineRoles.forEach((role, i) => {
          const node = nodes[i];
          if (experienceProgress >= role.threshold) {
            if (node) {
              node.style.backgroundColor = '#000000';
            }

            // Smooth typewriter reveal for metadata (drastically slowed down to 0.5)
            if (role.metaEl && role.metaOriginal) {
              if (role.metaProgress < role.metaOriginal.length) {
                role.metaProgress = Math.min(role.metaOriginal.length, role.metaProgress + 0.5);
                role.metaEl.textContent = role.metaOriginal.substring(0, Math.floor(role.metaProgress));
              } else {
                role.metaEl.textContent = role.metaOriginal;
              }
            }

            // Smooth typewriter reveal for details (drastically slowed down to 0.8)
            if (role.detailsEl && role.detailsOriginal) {
              if (role.detailsProgress < role.detailsOriginal.length) {
                role.detailsProgress = Math.min(role.detailsOriginal.length, role.detailsProgress + 0.8);
                role.detailsEl.textContent = role.detailsOriginal.substring(0, Math.floor(role.detailsProgress));
              } else {
                role.detailsEl.textContent = role.detailsOriginal;
              }
            }
          } else {
            // Backward Scroll (Erasing): If the user scrolls back above a threshold,
            // immediately clear the text nodes
            if (node) {
              node.style.backgroundColor = '#ffffff';
            }
            role.metaProgress = 0;
            role.detailsProgress = 0;
            if (role.metaEl) {
              role.metaEl.textContent = '';
            }
            if (role.detailsEl) {
              role.detailsEl.textContent = '';
            }
          }
        });

        // Directional Slide Physics (extended to 0.35 divisor for wider scroll window):
        const maxOffset = window.innerWidth >= 768 ? 150 : 80;

        // Role 1: Internet Cafe Attendant (Left)
        if (role0) {
          const p0 = Math.max(0, Math.min(1, (experienceProgress - 0.05) / 0.35));
          const x0 = (1 - p0) * -maxOffset;
          role0.style.transform = `translateX(${x0}px)`;
          role0.style.opacity = p0.toString();
        }

        // Role 2: Ads Manager (Right)
        if (role1) {
          const p1 = Math.max(0, Math.min(1, (experienceProgress - 0.35) / 0.35));
          const x1 = (1 - p1) * maxOffset;
          role1.style.transform = `translateX(${x1}px)`;
          role1.style.opacity = p1.toString();
        }

        // Role 3: Thumbnail Editor (Left)
        if (role2) {
          const p2 = Math.max(0, Math.min(1, (experienceProgress - 0.65) / 0.35));
          const x2 = (1 - p2) * -maxOffset;
          role2.style.transform = `translateX(${x2}px)`;
          role2.style.opacity = p2.toString();
        }

        // Experience Section Marker Fade-in
        const expHeader = document.getElementById('experience-header');
        if (expHeader) {
          const expFade = Math.max(0, Math.min(1, (experienceProgress - 0.05) / 0.35));
          expHeader.style.opacity = expFade.toString();
          expHeader.style.transform = `translateY(${(1 - expFade) * 16}px)`;
        }
      }

      // 2. Dual-Pane Works Scrubbing & Transitions
      const worksSection = document.getElementById('works-section');
      const blackPane = document.querySelector('.works-left-pane') as HTMLElement;
      const whitePane = document.querySelector('.works-right-pane') as HTMLElement;
      const contactSection = document.getElementById('contact-section');
      const aboutSection = document.getElementById('about-section');

      let worksProgress = 0;
      let contactProgress = 0;
      let aboutProgress = 0;
      
      if (window.innerWidth >= 768) {
        const vw = window.innerWidth;
        if (worksSection) {
          const worksDist = currentScrollPos + vw - worksSection.offsetLeft;
          worksProgress = Math.max(0, Math.min(1, worksDist / vw));
        }
        if (contactSection) {
          const contactDist = currentScrollPos + vw - contactSection.offsetLeft;
          contactProgress = Math.max(0, Math.min(1, contactDist / vw));
        }
        if (aboutSection) {
          const aboutDist = currentScrollPos + vw - aboutSection.offsetLeft;
          aboutProgress = Math.max(0, Math.min(1, aboutDist / vw));
        }
      } else {
        const vh = window.innerHeight;
        const scrollY = window.scrollY || document.documentElement.scrollTop;
        if (worksSection) {
          const worksDist = scrollY + vh - worksSection.offsetTop;
          worksProgress = Math.max(0, Math.min(1, worksDist / vh));
        }
        if (contactSection) {
          const contactDist = scrollY + vh - contactSection.offsetTop;
          contactProgress = Math.max(0, Math.min(1, contactDist / vh));
        }
        if (aboutSection) {
          const aboutDist = scrollY + vh - aboutSection.offsetTop;
          aboutProgress = Math.max(0, Math.min(1, aboutDist / vh));
        }
      }

      if (worksSection && blackPane && whitePane) {
        const exitProgress = contactProgress;
        
        let blackY = -150 * (1 - worksProgress);
        let whiteX = -100 * (1 - worksProgress);
        let whiteY = 150 * (1 - worksProgress);

        if (exitProgress > 0) {
          blackY += 300 * exitProgress;
          whiteY -= 300 * exitProgress;
        }

        const worksOpacity = Math.max(0, worksProgress - exitProgress * 1.15);

        blackPane.style.transform = `translateY(${blackY}px)`;
        blackPane.style.opacity = worksOpacity.toString();
        
        whitePane.style.transform = `translate(${whiteX}px, ${whiteY}px)`;
        whitePane.style.opacity = worksOpacity.toString();
        
        // Radar Chart Line Scrubbing Math
        const radarPath = document.getElementById('radar-data-path');
        if (radarPath) {
          radarPath.style.strokeDashoffset = (radarPathLength * (1 - worksProgress)).toString();
          radarPath.style.fill = worksProgress > 0.9 ? 'rgba(0,0,0,0.03)' : 'transparent';
        }
        
        // Contact Typewriter Hybrid Auto-Type / Scroll-Erase Scrubbing
        const isScrollingBackward = contactProgress < lastContactProgress;
        if (contactProgress > 0.25 && !isScrollingBackward) {
          autoTypeProgress = Math.min(1.0, autoTypeProgress + 0.0035);
        } else {
          autoTypeProgress = Math.min(autoTypeProgress, contactProgress);
        }

        const typewriterElements = document.querySelectorAll('[data-typewriter]');
        typewriterElements.forEach(el => {
          const htmlEl = el as HTMLElement;
          const originalText = htmlEl.dataset.originalText || '';
          if (originalText) {
            let visibleCharacters = Math.floor(autoTypeProgress * originalText.length);
            htmlEl.innerText = originalText.substring(0, visibleCharacters);
          }
        });

        lastContactProgress = contactProgress;
      }

      // 3. Contact Section Subtle Fade-In & Elevation Transition
      const contactLeftCol = document.getElementById('contact-left-col');
      const contactForm = document.getElementById('form-container');
      if (contactLeftCol && contactForm) {
        const contactFade = Math.max(0, Math.min(1, (contactProgress - 0.1) / 0.55));
        const contactExit = aboutProgress;
        const contactOpacity = Math.max(0, contactFade - contactExit * 1.15);
        const leftY = (1 - contactFade) * 26 - (contactExit * 20);
        contactLeftCol.style.opacity = contactOpacity.toString();
        contactLeftCol.style.transform = `translateY(${leftY}px)`;

        const formFade = Math.max(0, Math.min(1, (contactProgress - 0.18) / 0.55));
        const formOpacity = Math.max(0, formFade - contactExit * 1.15);
        const formY = (1 - formFade) * 32 - (contactExit * 20);
        contactForm.style.opacity = formOpacity.toString();
        contactForm.style.transform = `translateY(${formY}px)`;
      }

      // 4. About / Footer Section Subtle Fade-In & Scale Elevation
      const footerCard = document.getElementById('footer-container');
      if (footerCard) {
        const aboutFade = Math.max(0, Math.min(1, (aboutProgress - 0.12) / 0.58));
        const footerY = (1 - aboutFade) * 28;
        const footerScale = 0.985 + 0.015 * aboutFade;
        footerCard.style.opacity = aboutFade.toString();
        footerCard.style.transform = `translateY(${footerY}px) scale(${footerScale})`;
      }

      rId = requestAnimationFrame(tick);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    mainWrapper.addEventListener('scroll', handleScroll, { passive: true });
    rId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('wheel', handleUserScrollInteraction);
      window.removeEventListener('touchmove', handleUserScrollInteraction);
      if (meLink) meLink.removeEventListener('click', handleMeClick);
      if (mobileMeLink) mobileMeLink.removeEventListener('click', handleMeClick);
      mainWrapper.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rId);
    };
  }, []);

  useEffect(() => {
    // 0. Initialize Typewriter Text Storage
    const typewriterElementsInit = document.querySelectorAll('[data-typewriter]');
    typewriterElementsInit.forEach(el => {
      const htmlEl = el as HTMLElement;
      if (!htmlEl.dataset.originalText) {
        htmlEl.dataset.originalText = htmlEl.innerText;
        htmlEl.innerHTML = ''; // Start empty
      }
    });

    // 1. Magnetic Hover Physics
    const magneticElements = document.querySelectorAll('.magnetic');
    magneticElements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      htmlEl.addEventListener('mousemove', (e) => {
        const rect = htmlEl.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        htmlEl.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
        htmlEl.style.transition = 'transform 0.1s linear';
      });
      htmlEl.addEventListener('mouseleave', () => {
        htmlEl.style.transform = 'translate(0px, 0px)';
        htmlEl.style.transition = 'transform 0.3s ease';
      });
    });

    // 3. Staggered Tech Stack Reveal
    const techStackList = document.querySelector('.tech-stack-list');
    const techObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const items = entry.target.querySelectorAll('.tech-stack-item');
          items.forEach((item, index) => {
            (item as HTMLElement).style.animation = `slideFadeIn 0.5s ease forwards ${index * 0.15}s`;
          });
          techObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    if (techStackList) techObserver.observe(techStackList);

    // 4. Radar Chart Draw & Spring-Loaded Reveal
    const radarContainer = document.querySelector('.radar-web')?.closest('svg');
    const radarObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const radarWeb = entry.target.querySelector('.radar-web') as SVGPolygonElement;
          
          if (radarWeb) {
            radarWeb.style.transition = 'stroke-dashoffset 1.5s ease-out';
            radarWeb.style.strokeDashoffset = '0';
          }
          radarObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    if (radarContainer) radarObserver.observe(radarContainer);

    // 5. Cross-Pane Ecosystem Hover Logic
    const worksItems = document.querySelectorAll('.magnetic');
    const radarNodes = document.querySelectorAll('.radar-node');

    worksItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        const hoverId = (item as HTMLElement).dataset.hoverId;
        radarNodes.forEach(node => {
          const nodeTarget = (node as HTMLElement).dataset.hoverTarget;
          if (nodeTarget === hoverId) {
            node.classList.add('bg-indigo-600', 'text-white', 'scale-110');
            node.classList.remove('text-gray-900', 'bg-white');
          } else {
            node.classList.add('opacity-30');
          }
        });
      });
      item.addEventListener('mouseleave', () => {
        radarNodes.forEach(node => {
          node.classList.remove('bg-indigo-600', 'text-white', 'scale-110', 'opacity-30');
          node.classList.add('text-gray-900', 'bg-white');
        });
      });
    });

    radarNodes.forEach(node => {
      node.addEventListener('mouseenter', () => {
        const hoverTarget = (node as HTMLElement).dataset.hoverTarget;
        worksItems.forEach(item => {
          if ((item as HTMLElement).dataset.hoverId === hoverTarget) {
            const title = item.querySelector('.works-title');
            if (title) title.classList.add('text-indigo-400');
          } else {
            item.classList.add('opacity-30');
          }
        });
        
        radarNodes.forEach(n => {
          if (n !== node) n.classList.add('opacity-30');
        });
      });
      node.addEventListener('mouseleave', () => {
        worksItems.forEach(item => {
          item.classList.remove('opacity-30');
          const title = item.querySelector('.works-title');
          if (title) title.classList.remove('text-indigo-400');
        });
        radarNodes.forEach(n => n.classList.remove('opacity-30'));
      });
    });

    // 6. Terminal Inversion Interaction & Submit Logic
    const formContainer = document.getElementById('form-container');
    const inputs = document.querySelectorAll('.blueprint-input');
    const progressBar = document.getElementById('form-progress-bar');
    const submitBtn = document.getElementById('form-submit-btn');
    const architecturalForm = document.getElementById('architectural-form');

    const updateProgress = () => {
      let filled = 0;
      inputs.forEach(input => {
        if ((input as HTMLInputElement).value.trim() !== '') filled++;
      });
      const percentage = (filled / inputs.length) * 100;
      if (progressBar) progressBar.style.width = `${percentage}%`;

      if (percentage === 100) {
        if (submitBtn) submitBtn.classList.add('pulsing');
        const submitLines = document.getElementById('submit-measurement-lines');
        if (submitLines) submitLines.style.opacity = '1';
      } else {
        if (submitBtn) submitBtn.classList.remove('pulsing');
        const submitLines = document.getElementById('submit-measurement-lines');
        if (submitLines) submitLines.style.opacity = '0';
      }
    };

    inputs.forEach(input => {
      input.addEventListener('input', () => {
        updateProgress();
      });
    });

    if (architecturalForm) {
      architecturalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Ensure form is filled (basic check)
        let isValid = true;
        inputs.forEach(input => {
          if ((input as HTMLInputElement).value.trim() === '') isValid = false;
        });

        if (isValid) {
          formContainer?.classList.add('form-submitting');
          
          setTimeout(() => {
            if (formContainer) {
              formContainer.classList.add('form-submitted');
            }
          }, 800);
        }
      });
    }

    // 7. Magnetic Wireframe Parallax Footer
    const footerContainer = document.getElementById('footer-container');
    const letterNodes = document.querySelectorAll('.footer-parallax-letter');

    interface LetterParallaxState {
      node: SVGTextElement;
      speed: number;
      currentX: number;
      currentY: number;
      targetX: number;
      targetY: number;
    }

    const parallaxLetters: LetterParallaxState[] = [];
    letterNodes.forEach((node) => {
      const textEl = node as SVGTextElement;
      const speed = parseFloat(textEl.getAttribute('data-parallax-speed') || '0.02');
      parallaxLetters.push({
        node: textEl,
        speed,
        currentX: 0,
        currentY: 0,
        targetX: 0,
        targetY: 0,
      });
    });

    const handleFooterMouseMove = (e: MouseEvent) => {
      if (!footerContainer) return;
      const rect = footerContainer.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Cursor position relative to absolute center of footer container, normalized (-1 to 1)
      const normX = (e.clientX - centerX) / (rect.width / 2);
      const normY = (e.clientY - centerY) / (rect.height / 2);

      // Apply staggered depth displacement per letter multiplier
      parallaxLetters.forEach((letter) => {
        const rangeX = rect.width * 0.7;
        const rangeY = rect.height * 0.7;
        letter.targetX = normX * rangeX * letter.speed;
        letter.targetY = normY * rangeY * letter.speed;
      });
    };

    const handleFooterMouseLeave = () => {
      // Reset physics back to zero static alignment
      parallaxLetters.forEach((letter) => {
        letter.targetX = 0;
        letter.targetY = 0;
      });
    };

    if (footerContainer) {
      footerContainer.addEventListener('mousemove', handleFooterMouseMove);
      footerContainer.addEventListener('mouseleave', handleFooterMouseLeave);
    }

    let parallaxRafId: number;
    const lerpParallax = () => {
      const lerpFactor = 0.08;
      parallaxLetters.forEach((letter) => {
        letter.currentX += (letter.targetX - letter.currentX) * lerpFactor;
        letter.currentY += (letter.targetY - letter.currentY) * lerpFactor;
        letter.node.style.transform = 'translate(' + letter.currentX + 'px, ' + letter.currentY + 'px)';
      });
      parallaxRafId = requestAnimationFrame(lerpParallax);
    };
    parallaxRafId = requestAnimationFrame(lerpParallax);

    return () => {
      techObserver.disconnect();
      radarObserver.disconnect();
      if (footerContainer) {
        footerContainer.removeEventListener('mousemove', handleFooterMouseMove);
        footerContainer.removeEventListener('mouseleave', handleFooterMouseLeave);
      }
      cancelAnimationFrame(parallaxRafId);
    };
  }, []);

  return (
    <main 
      id="main-wrapper" 
      className="h-auto w-full overflow-y-auto overflow-x-hidden md:h-screen md:w-screen md:overflow-hidden bg-[#F8F9FA] font-sans relative selection:bg-gray-300 selection:text-black"
    >
      {/* Base styles for SVGs before scroll scrub takes over */}
      <style>{`
        @keyframes initialDraw {
          from { stroke-dashoffset: 2000; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes initialFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes continuousFlip {
          0% { transform: rotateY(0deg); }
          100% { transform: rotateY(360deg); }
        }
        @keyframes slideFadeIn {
          from { transform: translateX(-20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        #form-submit-btn {
          transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          transform-style: preserve-3d;
        }
        #form-submit-btn.pulsing {
          animation: pulseEnergy 1s infinite alternate;
        }
        @keyframes pulseEnergy {
          from { box-shadow: 0 0 10px rgba(6, 182, 212, 0); }
          to { box-shadow: 0 0 20px rgba(6, 182, 212, 0.5); }
        }
        @keyframes submitSpin {
          0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1); }
          50% { transform: rotateX(180deg) rotateY(180deg) rotateZ(45deg) scale(1.1); }
          100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(0deg) scale(1.05); }
        }
        #form-submit-btn:hover {
          animation: submitSpin 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          background-color: transparent;
          color: #06b6d4;
          border: 1px solid #06b6d4;
          background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiM2N2U4ZjkiLz48L3N2Zz4=');
        }
        .form-submitting #architectural-form {
          transform: scale(0.8) translateY(50px);
          opacity: 0;
          transition: all 0.8s cubic-bezier(0.5, 0, 0, 1);
          filter: blur(10px);
        }
        .form-submitting #form-submit-btn {
          background: white !important;
          color: white !important;
          transform: scale(0) !important;
          opacity: 0;
          transition: all 0.5s ease-in;
        }
        .form-submitted #architectural-form {
          display: none;
        }
        .success-message {
          display: none;
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.5s ease;
        }
        .form-submitted .success-message {
          display: block;
          opacity: 1;
          transform: translateY(0);
        }
        .digital-glow {
          box-shadow: inset 0 -2px 10px rgba(6, 182, 212, 0.2);
        }

        .animate-flip-delayed {
          animation: continuousFlip 6s linear infinite 3.5s;
          transform-style: preserve-3d;
          perspective: 1000px;
        }
        .svg-scrub-text {
          fill: transparent;
          stroke: #000000;
          stroke-width: 2px;
          stroke-dasharray: 2000;
          stroke-dashoffset: 0;
          animation: initialDraw 2s ease-in-out calc(var(--i) * 0.2s) both;
        }
        .svg-scrub-shape {
          fill: transparent;
          stroke: #000000;
          stroke-width: 2px;
          stroke-dasharray: 2000;
          stroke-dashoffset: 0;
          animation: initialDraw 3.5s ease-in-out forwards;
        }
        .profile-img-hidden {
          opacity: 1;
          animation: initialFade 3.5s ease-in-out forwards;
        }
        @keyframes splatBlobAnim {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          15% {
            transform: scale(1.2);
            opacity: 0.95;
            animation-timing-function: cubic-bezier(0.175, 0.885, 0.32, 1.275);
          }
          30% {
            transform: scale(1);
            opacity: 0.9;
          }
          100% {
            transform: scale(0);
            opacity: 0;
            animation-timing-function: ease-in;
          }
        }
        .splat-blob-anim {
          animation: splatBlobAnim 3s forwards;
          transform-box: fill-box;
          transform-origin: center;
        }
        @keyframes splatAbsorb {
          0% {
            fill: transparent;
          }
          20% {
            fill: var(--splat-color, #39FF14);
          }
          65% {
            fill: var(--splat-color, #39FF14);
            opacity: 0.95;
          }
          100% {
            fill: transparent;
            opacity: 1;
          }
        }
        .splat-absorb-anim {
          animation: splatAbsorb 3s ease-in-out forwards;
        }
        .footer-parallax-letter {
          will-change: transform;
          user-select: none;
          pointer-events: none;
          display: inline-block;
          transform-box: fill-box;
        }
        .experience-role {
          will-change: transform, opacity;
        }
        #experience-spine-line {
          will-change: transform;
        }
        .section-fade-elem {
          will-change: transform, opacity;
        }
      `}</style>

      {/* Top Navigation - Fixed at the top, outside the track */}
      <nav className="fixed top-0 left-0 w-full flex justify-between items-center px-6 md:px-8 py-6 md:py-8 z-[60] pointer-events-none mix-blend-difference bg-transparent">
        <div className="text-sm font-medium text-white hidden md:block pointer-events-auto min-w-[200px]">
          Web Designer & Creative Designer
        </div>
        
        {/* Desktop Links */}
        <div className="text-sm font-medium text-white hidden md:flex gap-8 pointer-events-auto min-w-[200px] justify-end">
          <a href="#home-section" id="nav-me-link" className="hover:opacity-70 transition-opacity cursor-pointer">Me</a>
          <button onClick={() => scrollToSection('experience')} className="hover:opacity-70 transition-opacity cursor-pointer">Experience</button>
          <button onClick={() => scrollToSection('works-section')} className="hover:opacity-70 transition-opacity cursor-pointer">Works</button>
          <button onClick={() => scrollToSection('contact-section')} className="hover:opacity-70 transition-opacity cursor-pointer">Contact</button>
          <button onClick={() => scrollToSection('about-section')} className="hover:opacity-70 transition-opacity cursor-pointer">About</button>
        </div>

        {/* Mobile Hamburger Menu Icon */}
        <div className="absolute right-6 top-6 md:hidden pointer-events-auto">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="p-2 text-white hover:opacity-70 transition-opacity cursor-pointer"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Slide-in Overlay */}
      <div className={`fixed inset-0 bg-white/95 backdrop-blur-md z-40 flex flex-col justify-center items-center gap-8 transition-transform duration-300 md:hidden ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <a 
          href="#home-section"
          id="mobile-nav-me-link"
          className="text-2xl font-black tracking-tight text-black hover:text-gray-500 transition-colors cursor-pointer"
        >
          Me
        </a>
        <button 
          onClick={() => scrollToSection('experience')} 
          className="text-2xl font-black tracking-tight text-black hover:text-gray-500 transition-colors"
        >
          Experience
        </button>
        <button 
          onClick={() => scrollToSection('works-section')} 
          className="text-2xl font-black tracking-tight text-black hover:text-gray-500 transition-colors"
        >
          Works
        </button>
        <button 
          onClick={() => scrollToSection('contact-section')} 
          className="text-2xl font-black tracking-tight text-black hover:text-gray-500 transition-colors"
        >
          Contact
        </button>
        <button 
          onClick={() => scrollToSection('about-section')} 
          className="text-2xl font-black tracking-tight text-black hover:text-gray-500 transition-colors"
        >
          About
        </button>
      </div>

      {/* Horizontal Track */}
      <div id="scroll-track" className="flex flex-col w-full h-auto md:flex-row md:h-full md:w-max">
        
        {/* Slide 1: Hero Section */}
        <section id="home-section" className="w-full h-screen md:w-screen md:h-screen flex-shrink-0 relative bg-white flex flex-col justify-center overflow-hidden">
          {/* Massive Typography & 3D Frame */}
          <div id="home-content" className="section-fade-elem relative flex flex-col md:flex-row items-center justify-center w-full z-10 px-4 md:px-12 gap-8 md:gap-12">
            
            {/* Profile Picture with SVG Stroke Animation */}
            <div 
              ref={profileWrapperRef}
              className="z-50 shrink-0 relative w-[40vw] h-[55vw] md:w-[16vw] md:h-[22vw] min-w-[140px] min-h-[190px] md:min-w-[180px] md:min-h-[250px] animate-flip-delayed"
              style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
            >
              <svg className="absolute inset-0 w-full h-full z-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <rect 
                  ref={svgRectRef}
                  width="100%" 
                  height="100%" 
                  rx="20"
                  className="svg-scrub-shape"
                />
              </svg>
              <div className="relative w-full h-full rounded-[20px] overflow-hidden bg-transparent">
                 <img ref={profileImgRef} src="/profile.jpg" alt="Jomari Portrait" className="object-cover w-full h-full profile-img-hidden" referrerPolicy="no-referrer" />
              </div>
            </div>

            <svg 
              viewBox="0 0 750 250" 
              className="w-full max-w-[1050px] h-auto select-none pointer-events-none z-10 shrink overflow-visible"
            >
              {/* Nickelodeon 90s Vibrant Splat Blobs */}
              <g id="hero-splats" className="pointer-events-none">
                {/* Splat 0: Behind 'J' (Slime Green) */}
                <path 
                  className="hero-splat-blob" 
                  d="M45,85 C65,75 75,95 70,115 C85,120 80,145 65,155 C55,168 30,165 25,145 C15,135 18,105 35,95 Z M85,100 A6,6 0 1,0 85,112 A6,6 0 1,0 85,100 M15,155 A4,4 0 1,0 15,163 A4,4 0 1,0 15,155" 
                  fill="#39FF14"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                {/* Splat 1: Behind 'O' (Bright Orange) */}
                <path 
                  className="hero-splat-blob" 
                  d="M140,75 C165,70 185,90 180,115 C195,125 195,150 175,165 C155,178 120,175 110,155 C95,145 95,115 115,95 C120,80 130,75 140,75 Z M100,80 A5,5 0 1,0 100,90 A5,5 0 1,0 100,80 M190,165 A7,7 0 1,0 190,179 A7,7 0 1,0 190,165" 
                  fill="#FF7F00"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                {/* Splat 2: Behind 'M' (Cyan) */}
                <path 
                  className="hero-splat-blob" 
                  d="M255,70 C285,65 315,85 310,115 C330,125 325,160 300,175 C270,185 235,180 215,165 C195,150 190,115 210,90 C225,75 240,70 255,70 Z M325,95 A6,6 0 1,0 325,107 A6,6 0 1,0 325,95 M195,175 A5,5 0 1,0 195,185 A5,5 0 1,0 195,175" 
                  fill="#00FFFF"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                {/* Splat 3: Behind 'A' (Magenta) */}
                <path 
                  className="hero-splat-blob" 
                  d="M380,75 C405,70 425,90 420,115 C440,125 435,155 415,170 C395,180 365,178 350,160 C335,145 340,110 355,90 C365,80 372,75 380,75 Z M435,105 A5,5 0 1,0 435,115 A5,5 0 1,0 435,105 M340,170 A6,6 0 1,0 340,182 A6,6 0 1,0 340,170" 
                  fill="#FF00FF"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                {/* Splat 4: Behind 'R' (Slime Green) */}
                <path 
                  className="hero-splat-blob" 
                  d="M495,75 C520,70 540,90 535,115 C555,128 550,158 530,170 C510,182 480,178 465,160 C450,145 450,115 470,92 C480,80 488,75 495,75 Z M550,90 A5,5 0 1,0 550,100 A5,5 0 1,0 550,90 M450,170 A6,6 0 1,0 450,182 A6,6 0 1,0 450,170" 
                  fill="#39FF14"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                {/* Splat 5: Behind 'I' (Bright Orange) */}
                <path 
                  className="hero-splat-blob" 
                  d="M585,75 C605,75 618,95 615,115 C625,130 622,155 605,170 C590,180 570,178 560,160 C550,145 555,115 570,95 C575,85 580,75 585,75 Z M625,85 A5,5 0 1,0 625,95 A5,5 0 1,0 625,85 M550,165 A4,4 0 1,0 550,173 A4,4 0 1,0 550,165" 
                  fill="#FF7F00"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                {/* Splat 6: Behind '©' (Cyan) */}
                <path 
                  className="hero-splat-blob" 
                  d="M655,45 C675,40 690,55 685,75 C695,85 690,105 675,115 C660,122 640,118 630,105 C620,92 625,70 635,55 C642,48 648,45 655,45 Z M695,60 A4,4 0 1,0 695,68 A4,4 0 1,0 695,60 M620,115 A3,3 0 1,0 620,121 A3,3 0 1,0 620,115" 
                  fill="#00FFFF"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
              </g>

              <text
                x="0"
                y="170"
                textAnchor="start"
                className="font-black"
                style={{
                  fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
                  fontSize: '130px',
                  fontWeight: 900,
                  letterSpacing: '-0.05em',
                }}
              >
                <tspan className="hero-letter svg-scrub-text" style={{ "--i": 0 } as React.CSSProperties}>J</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ "--i": 1 } as React.CSSProperties}>O</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ "--i": 2 } as React.CSSProperties}>M</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ "--i": 3 } as React.CSSProperties}>A</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ "--i": 4 } as React.CSSProperties}>R</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ "--i": 5 } as React.CSSProperties}>I</tspan>
                <tspan
                  fontSize="40px"
                  dy="-80px"
                  dx="5px"
                  className="font-bold hero-letter svg-scrub-text"
                  style={{ "--i": 6 } as React.CSSProperties}
                >
                  ©
                </tspan>
              </text>
            </svg>
          </div>
        </section>

        {/* Slide 2: Experience Section */}
        <section 
          id="experience" 
          className="w-full min-h-screen md:w-screen md:h-screen flex-shrink-0 relative bg-white flex flex-col justify-center overflow-hidden p-6 md:p-12 pt-28 pb-12"
        >
          {/* Section Marker / Header */}
          <div id="experience-header" className="section-fade-elem absolute top-8 left-6 md:top-12 md:left-12 z-10 select-none pointer-events-none">
            <span className="text-[10px] md:text-xs font-mono tracking-widest text-gray-400 uppercase block">02 / Architecture</span>
            <span className="text-xs md:text-sm font-black tracking-tight text-black uppercase">Experience</span>
          </div>

          {/* Central Vertical Line (Structural Spine) */}
          <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px h-full pointer-events-none z-10">
            {/* Blueprint Guide Track */}
            <div className="w-full h-full bg-gray-200/60 absolute inset-0" />
            {/* Active Drawing Spine Line */}
            <div 
              id="experience-spine-line" 
              className="w-full h-full bg-black relative"
              style={{
                transformOrigin: 'top',
                transform: 'scaleY(0)',
                willChange: 'transform',
              }}
            />
            {/* Dynamic Spine Node Indicators */}
            <div 
              id="spine-node-0" 
              className="absolute left-1/2 -translate-x-1/2 top-[25%] w-2.5 h-2.5 rounded-full border border-black bg-white transition-colors duration-150" 
            />
            <div 
              id="spine-node-1" 
              className="absolute left-1/2 -translate-x-1/2 top-[55%] w-2.5 h-2.5 rounded-full border border-black bg-white transition-colors duration-150" 
            />
            <div 
              id="spine-node-2" 
              className="absolute left-1/2 -translate-x-1/2 top-[85%] w-2.5 h-2.5 rounded-full border border-black bg-white transition-colors duration-150" 
            />
          </div>

          {/* Roles Extrusion Track */}
          <div className="relative w-full max-w-[1400px] h-full mx-auto flex flex-col justify-around py-8 z-20">
            
            {/* Role 1: Left of the line -> Internet Cafe Attendant */}
            <div className="relative w-full flex items-center justify-start min-h-[120px] md:min-h-[140px]">
              <div 
                id="experience-role-0"
                className="experience-role w-1/2 text-right pr-4 sm:pr-6 md:pr-14 flex flex-col items-end"
                style={{
                  transform: 'translateX(-150px)',
                  opacity: 0,
                  willChange: 'transform, opacity',
                }}
              >
                <div 
                  className="timeline-meta flex items-center gap-2 mb-1 md:mb-2 font-mono text-[9px] md:text-xs tracking-widest text-gray-400 uppercase min-h-[1.5em]"
                  data-original-text="01 / Foundation · 2018 — 2020"
                ></div>
                <h2 className="timeline-text text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter text-black leading-[0.92] font-sans min-h-[1.8em]">
                  Internet Cafe Attendant
                </h2>
                <p 
                  className="timeline-details text-[10px] md:text-xs text-gray-500 font-mono mt-2 md:mt-3 max-w-sm tracking-tight uppercase leading-relaxed hidden sm:block min-h-[2.4em]"
                  data-original-text="Hardware diagnostics, local area network topology, terminal maintenance & foundational systems."
                ></p>
              </div>
            </div>

            {/* Role 2: Right of the line -> Ads Manager */}
            <div className="relative w-full flex items-center justify-end min-h-[120px] md:min-h-[140px]">
              <div 
                id="experience-role-1"
                className="experience-role w-1/2 text-left pl-4 sm:pl-6 md:pl-14 flex flex-col items-start"
                style={{
                  transform: 'translateX(150px)',
                  opacity: 0,
                  willChange: 'transform, opacity',
                }}
              >
                <div 
                  className="timeline-meta flex items-center gap-2 mb-1 md:mb-2 font-mono text-[9px] md:text-xs tracking-widest text-gray-400 uppercase min-h-[1.5em]"
                  data-original-text="02 / Scale · 2020 — 2022"
                ></div>
                <h2 className="timeline-text text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter text-black leading-[0.92] font-sans min-h-[1.8em]">
                  Ads Manager
                </h2>
                <p 
                  className="timeline-details text-[10px] md:text-xs text-gray-500 font-mono mt-2 md:mt-3 max-w-sm tracking-tight uppercase leading-relaxed hidden sm:block min-h-[2.4em]"
                  data-original-text="Paid customer acquisition, algorithmic budget distribution, CTR testing & real-time analytics."
                ></p>
              </div>
            </div>

            {/* Role 3: Left of the line -> Thumbnail Editor */}
            <div className="relative w-full flex items-center justify-start min-h-[120px] md:min-h-[140px]">
              <div 
                id="experience-role-2"
                className="experience-role w-1/2 text-right pr-4 sm:pr-6 md:pr-14 flex flex-col items-end"
                style={{
                  transform: 'translateX(-150px)',
                  opacity: 0,
                  willChange: 'transform, opacity',
                }}
              >
                <div 
                  className="timeline-meta flex items-center gap-2 mb-1 md:mb-2 font-mono text-[9px] md:text-xs tracking-widest text-gray-400 uppercase min-h-[1.5em]"
                  data-original-text="03 / Visual Direction · 2022 — Present"
                ></div>
                <h2 className="timeline-text text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter text-black leading-[0.92] font-sans min-h-[1.8em]">
                  Thumbnail Editor
                </h2>
                <p 
                  className="timeline-details text-[10px] md:text-xs text-gray-500 font-mono mt-2 md:mt-3 max-w-sm tracking-tight uppercase leading-relaxed hidden sm:block min-h-[2.4em]"
                  data-original-text="Visual psychology, composition theory, high-retention graphic hooks & color grading."
                ></p>
              </div>
            </div>

          </div>
        </section>

        {/* Slide 3: Dual-Pane Showcase */}
        <section id="works-section" className="w-full min-h-screen md:w-screen md:h-screen flex-shrink-0 relative bg-[#F8F9FA] p-6 md:p-8 pt-28 pb-12 flex flex-col justify-center">
          <div className="w-full max-w-[1400px] mx-auto flex-1 flex flex-col gap-6 justify-center pt-8 md:pt-0">
            {/* Dual Previews */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
              
              {/* Left Panel (Dark Mode) */}
              <div className="works-left-pane bg-black text-white p-6 md:p-8 flex flex-col rounded-2xl overflow-y-auto relative min-h-[380px] shadow-lg">
                <div className="relative z-10 flex flex-col h-full">
                  <h1 className="text-4xl md:text-5xl lg:text-5xl font-bold tracking-tighter mb-4 leading-none uppercase whitespace-pre-line">
                    ENGINEERED<br/>SYSTEMS AND DESIGNS
                  </h1>
                  <p className="text-lg md:text-xl font-medium mb-4 tracking-tight text-gray-200">
                    Design. Code. Full-Stack Architect.
                  </p>
                  <p className="text-gray-400 max-w-md mb-6 leading-relaxed text-sm">
                    A bespoke digital studio focused on scalable platforms and interactive experiences. Explore selected projects, technology stack, and capabilities.
                  </p>
                  
                  <div className="w-full flex items-center justify-center py-6 mb-6">
                    <div 
                      className="relative group inline-block cursor-pointer mt-4"
                      onClick={() => {
                        const contactElem = document.getElementById('contact-section');
                        if (contactElem) {
                          if (window.innerWidth >= 768) {
                            const track = document.getElementById('horizontal-track');
                            if (track) track.scrollTo({ left: contactElem.offsetLeft, behavior: 'smooth' });
                          } else {
                            contactElem.scrollIntoView({ behavior: 'smooth' });
                          }
                        }
                      }}
                    >
                      <div className="text-5xl lg:text-6xl font-black uppercase tracking-tighter text-red-600 border-4 md:border-8 border-red-600 rounded-xl p-4 md:p-6 transform -rotate-6 transition-all duration-300 group-hover:blur-md group-hover:scale-95 select-none">
                        CONFIDENTIAL
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none group-hover:pointer-events-auto">
                        <a 
                          href="works.html" 
                          onClick={(e) => e.stopPropagation()}
                          className="bg-black text-white px-4 py-2 font-mono text-xs tracking-widest uppercase border border-white/20 shadow-xl pointer-events-auto hover:bg-white hover:text-black transition-colors duration-300"
                        >
                          View
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Key Tools & Partners Marquee */}
                  <style>{`
                    @keyframes sponsor-marquee {
                      0% { transform: translateX(0); }
                      100% { transform: translateX(-50%); }
                    }
                    .animate-sponsor-marquee {
                      animation: sponsor-marquee 20s linear infinite;
                    }
                    .animate-sponsor-marquee:hover {
                      animation-play-state: paused;
                    }
                  `}</style>
                  <div className="mb-6 overflow-hidden relative border-t border-gray-900 pt-6">
                    <h3 className="text-gray-500 mb-4 font-bold uppercase tracking-widest text-xs">KEY TOOLS</h3>
                    <div className="flex w-[200%] animate-sponsor-marquee mt-8">
                      {[0, 1].map((set) => (
                        <div key={set} className="flex items-center justify-around w-1/2 shrink-0 px-4">
                          <div className="opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-default flex items-center justify-center border border-current rounded-full px-4 py-1">
                            <span className="font-bold text-lg tracking-widest">PHP</span>
                          </div>
                          <div className="opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-default flex items-center justify-center border border-current w-10 h-10 font-bold text-lg rounded-sm">
                            JS
                          </div>
                          <div className="opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-default flex items-center justify-center border border-current w-10 h-10 font-bold text-lg rounded-sm">
                            Ps
                          </div>
                          <div className="opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-default flex items-center justify-center border border-current w-10 h-10 font-bold text-lg rounded-sm">
                            Ai
                          </div>
                          <div className="opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-default">
                            <span className="font-bold text-2xl italic tracking-tighter">Canva</span>
                          </div>
                          <div className="opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-default flex items-center gap-1.5">
                            <svg className="h-6 w-auto" viewBox="0 0 38 57" fill="currentColor">
                              <path d="M19 28.5C19 33.7467 14.7467 38 9.5 38C4.25329 38 0 33.7467 0 28.5C0 23.2533 4.25329 19 9.5 19C14.7467 19 19 23.2533 19 28.5Z" />
                              <path d="M19 9.5C19 14.7467 14.7467 19 9.5 19C4.25329 19 0 14.7467 0 9.5C0 4.25329 4.25329 0 9.5 0C14.7467 0 19 4.25329 19 9.5Z" />
                              <path d="M38 9.5C38 14.7467 33.7467 19 28.5 19C23.2533 19 19 14.7467 19 9.5C19 4.25329 23.2533 0 28.5 0C33.7467 0 38 4.25329 38 9.5Z" />
                              <path d="M38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5Z" />
                              <path d="M9.5 57C14.7467 57 19 52.7467 19 47.5V38H9.5C4.25329 38 0 42.2533 0 47.5C0 52.7467 4.25329 57 9.5 57Z" />
                            </svg>
                            <span className="font-bold text-xl tracking-tighter">Figma</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-6 md:gap-8 text-sm text-gray-400 font-medium">
                    <a 
                      href="#" 
                      onClick={(e) => {
                        e.preventDefault();
                        navigator.clipboard.writeText('lapeciros.jomari28@gmail.com');
                        setEmailCopied(true);
                        setTimeout(() => setEmailCopied(false), 2000);
                      }} 
                      className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                    >
                      <Mail className="w-4 h-4" /> {emailCopied ? 'Copied!' : 'lapeciros.jomari28@gmail.com'}
                    </a>
                    <a href="https://www.linkedin.com/in/jomari-lapeciros-148146366/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                      <Linkedin className="w-4 h-4" /> LinkedIn
                    </a>
                    <a href="https://github.com/Rara666x" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                      <Github className="w-4 h-4" /> GitHub
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Panel (Light Mode) */}
              <div className="works-right-pane bg-white text-black p-6 md:p-8 flex flex-col rounded-2xl overflow-y-auto relative border border-gray-200 min-h-[380px] shadow-lg">
                <div className="relative z-10 flex flex-col h-full">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter mb-4 leading-none uppercase">RISE TO THE TOP</h1>
                  <p className="text-lg md:text-xl font-medium mb-4 tracking-tight text-gray-800 max-w-lg">
                    Weaving frontend art with backend logic to deliver clean digital products.
                  </p>
                  <p className="text-gray-500 max-w-md mb-6 leading-relaxed text-sm">
                    Crafting performant web experiences, blending design precision with robust engineering. Explore detailed capabilities.
                  </p>
                  
                  {/* Capabilities Spider-gram */}
                  <div className="flex-1 flex items-center justify-center relative my-6 w-full min-h-[250px]">
                    <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${displayVisual === 0 ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                      <div className="relative w-full max-w-[300px] md:max-w-[450px] aspect-square flex items-center justify-center">
                        <svg viewBox="0 0 500 500" className="w-full h-full z-10 overflow-visible">
                          {/* Background Grid */}
                          <g stroke="#e5e7eb" strokeWidth="1.5" fill="none">
                            <polygon points="250,214 284.2,238.9 271.2,279.1 228.8,279.1 215.8,238.9" />
                            <polygon points="250,178 318.5,227.8 292.3,308.2 207.7,308.2 181.5,227.8" />
                            <polygon points="250,142 352.7,216.6 313.5,337.4 186.5,337.4 147.3,216.6" />
                            <polygon points="250,106 386.9,205.5 334.6,366.5 165.4,366.5 113.1,205.5" />
                            <polygon className="radar-web" points="250,70 421.2,194.4 355.8,395.6 144.2,395.6 78.8,194.4" style={{ strokeDasharray: '2000', strokeDashoffset: '2000' }} />
                            
                            <line x1="250" y1="250" x2="250" y2="70" />
                            <line x1="250" y1="250" x2="421.2" y2="194.4" />
                            <line x1="250" y1="250" x2="355.8" y2="395.6" />
                            <line x1="250" y1="250" x2="144.2" y2="395.6" />
                            <line x1="250" y1="250" x2="78.8" y2="194.4" />
                          </g>

                          {/* Data Polygon */}
                          <polygon 
                            id="radar-data-path"
                            points="250,88 412.6,197.2 329.3,359.2 160.1,373.8 130.2,211.1"
                            style={{ fill: 'transparent', stroke: '#000000', strokeWidth: '2px', strokeLinejoin: 'round' }}
                          />
                          
                          {/* Node Points */}
                          <g fill="#000000">
                            <circle cx="250" cy="88" r="4.5" />
                            <circle cx="412.6" cy="197.2" r="4.5" />
                            <circle cx="329.3" cy="359.2" r="4.5" />
                            <circle cx="160.1" cy="373.8" r="4.5" />
                            <circle cx="130.2" cy="211.1" r="4.5" />
                          </g>
                        </svg>
                        
                        {/* Outer Labels */}
                        <div className="radar-node absolute z-20 text-[9px] md:text-xs font-bold tracking-widest text-gray-900 whitespace-nowrap bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100 transition-opacity" data-hover-target="work-1" style={{ top: '14%', left: '50%', transform: 'translate(-50%, -100%)', marginTop: '-8px' }}>BACK END</div>
                        <div className="radar-node absolute z-20 text-[9px] md:text-xs font-bold tracking-widest text-gray-900 whitespace-nowrap bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100 transition-opacity" data-hover-target="work-2" style={{ top: '38.8%', left: '84.2%', transform: 'translate(0%, -50%)', marginLeft: '8px' }}>UI/UX</div>
                        <div className="radar-node absolute z-20 text-[9px] md:text-xs font-bold tracking-widest text-gray-900 whitespace-nowrap bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100 transition-opacity" data-hover-target="work-2" style={{ top: '79.1%', left: '71.1%', transform: 'translate(0%, 0%)', marginLeft: '8px', marginTop: '4px' }}>DESIGNER</div>
                        <div className="radar-node absolute z-20 text-[9px] md:text-xs font-bold tracking-widest text-gray-900 whitespace-nowrap bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100 transition-opacity" data-hover-target="work-1" style={{ top: '79.1%', left: '28.8%', transform: 'translate(-100%, 0%)', marginLeft: '-8px', marginTop: '4px' }}>WEB ARCHITECTURE</div>
                        <div className="radar-node absolute z-20 text-[9px] md:text-xs font-bold tracking-widest text-gray-900 whitespace-nowrap bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100 transition-opacity" data-hover-target="work-3" style={{ top: '38.8%', left: '15.7%', transform: 'translate(-100%, -50%)', marginLeft: '-8px' }}>Adaptability</div>
                      </div>
                    </div>

                    {/* Project Previews */}
                    <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${displayVisual === 1 ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                      <div className="w-full max-w-[300px] md:max-w-[450px] aspect-video bg-indigo-50 rounded-xl border border-indigo-100 shadow-sm flex items-center justify-center flex-col text-indigo-900">
                        <div className="font-bold text-base mb-1">Clinic System Preview</div>
                        <div className="text-[10px] text-indigo-600/70 uppercase tracking-widest font-semibold">Macro-shot Visual</div>
                      </div>
                    </div>
                    
                    <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${displayVisual === 2 ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                      <div className="w-full max-w-[300px] md:max-w-[450px] aspect-video bg-amber-50 rounded-xl border border-amber-100 shadow-sm flex items-center justify-center flex-col text-amber-900">
                        <div className="font-bold text-base mb-1">Tara Likha UI Preview</div>
                        <div className="text-[10px] text-amber-600/70 uppercase tracking-widest font-semibold">Macro-shot Visual</div>
                      </div>
                    </div>
                    
                    <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${displayVisual === 3 ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                      <div className="w-full max-w-[300px] md:max-w-[450px] aspect-video bg-emerald-50 rounded-xl border border-emerald-100 shadow-sm flex items-center justify-center flex-col text-emerald-900">
                        <div className="font-bold text-base mb-1">Product Listing Preview</div>
                        <div className="text-[10px] text-emerald-600/70 uppercase tracking-widest font-semibold">Macro-shot Visual</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Slide 3: Contact Section */}
        <section id="contact-section" className="w-full min-h-screen md:w-screen md:h-screen flex-shrink-0 relative bg-[#F8F9FA] p-6 md:p-8 pt-28 pb-12 flex flex-col justify-center">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
              {/* Left Column */}
              <div id="contact-left-col" className="section-fade-elem flex flex-col justify-center">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-black mb-6 leading-tight min-h-[100px] md:min-h-[140px]">
                  Let's engineer something <span className="text-[#39FF14] font-['Caveat',cursive] text-[1.18em] inline-block -rotate-2 origin-bottom-left tracking-normal font-bold">exceptional.</span>
                </h2>
                <p data-typewriter="true" className="text-lg md:text-xl text-gray-500 mb-10 max-w-md leading-relaxed font-medium min-h-[90px]">
                  Currently accepting new projects for Q3. Reach out to discuss architecture, design, or full-stack development.
                </p>
                <div className="text-black font-medium text-lg tracking-wide min-h-[30px]">
                  <a href="mailto:lapeciros.jomari28@gmail.com" data-typewriter="true" className="hover:underline underline-offset-4 transition-all inline-block">
                    lapeciros.jomari28@gmail.com
                  </a>
                </div>
              </div>

              {/* Right Column (Form) */}
              <div id="form-container" className="section-fade-elem flex flex-col justify-center relative perspective-1000 w-full">
                {/* Progress line */}
                <div className="absolute -top-4 left-0 w-full h-[1px] bg-gray-200" id="form-progress-container">
                  <div className="h-full bg-cyan-400 w-0 transition-all duration-300 shadow-[0_0_8px_rgba(6,182,212,0.6)]" id="form-progress-bar"></div>
                </div>
                
                <div className="success-message absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-cyan-400 font-mono text-center tracking-widest text-lg w-full">DATA_TRANSMITTED_SUCCESSFULLY_</div>
                </div>

                <form id="architectural-form" className="flex flex-col w-full gap-y-12 relative" onSubmit={(e) => e.preventDefault()}>
                  <div className="flex flex-col w-full relative text-left">
                    <label htmlFor="form-name" className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Name</label>
                    <input 
                      type="text" 
                      id="form-name"
                      placeholder="Name" 
                      className="blueprint-input bg-transparent focus:outline-none pb-2 text-lg text-black placeholder-gray-400 w-full relative z-10 transition-all border-b-2 border-black/20 focus:border-black"
                    />
                  </div>
                  
                  <div className="flex flex-col w-full relative text-left">
                    <label htmlFor="form-email" className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Email Address</label>
                    <input 
                      type="email" 
                      id="form-email"
                      placeholder="Email Address" 
                      className="blueprint-input bg-transparent focus:outline-none pb-2 text-lg text-black placeholder-gray-400 w-full relative z-10 transition-all border-b-2 border-black/20 focus:border-black"
                    />
                  </div>
                  
                  <div className="flex flex-col w-full relative text-left">
                    <label htmlFor="form-details" className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Project Details</label>
                    <textarea 
                      id="form-details"
                      placeholder="Project Details" 
                      rows={3}
                      className="blueprint-input bg-transparent focus:outline-none pb-2 text-lg text-black placeholder-gray-400 w-full resize-none relative z-10 transition-all border-b-2 border-black/20 focus:border-black"
                    ></textarea>
                  </div>
                  
                  <div className="mt-4 flex justify-start md:justify-end relative">
                    <button 
                      id="form-submit-btn"
                      type="submit" 
                      className="bg-[#0F172A] text-white rounded-full px-8 py-3 font-bold uppercase tracking-wide transition-colors w-full md:w-auto relative z-20"
                    >
                      Submit
                    </button>
                    <div id="submit-measurement-lines" className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300">
                        <div className="absolute -left-8 top-1/2 w-8 border-t border-cyan-400 border-dashed"></div>
                        <div className="absolute -right-8 top-1/2 w-8 border-t border-cyan-400 border-dashed"></div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Slide 4: About / Skills Section */}
        <section id="about-section" className="w-full min-h-screen md:w-screen md:h-screen flex-shrink-0 relative bg-[#F8F9FA] p-6 md:p-8 pt-28 pb-12 flex flex-col justify-center">
          {/* Header SVG Container */}
          <div id="footer-container" className="section-fade-elem bg-white border border-gray-200 rounded-2xl p-6 md:p-8 flex items-center justify-center shadow-sm relative overflow-hidden w-full max-w-[1400px] mx-auto mb-8 md:mb-12">
            {/* Massive Centerpiece Typography - Magnetic Wireframe Parallax */}
            <div className="w-full flex items-center justify-center pointer-events-none select-none overflow-hidden">
              <svg 
                id="footer-parallax-svg"
                viewBox="0 0 1000 250" 
                className="w-full max-w-[1400px] h-auto overflow-visible"
              >
                <text
                  x="500"
                  y="170"
                  textAnchor="middle"
                  fill="transparent"
                  stroke="#000000"
                  strokeWidth="2"
                  style={{
                    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
                    fontSize: '130px',
                    fontWeight: 900,
                    letterSpacing: '0.05em',
                  }}
                >
                  <tspan className="footer-parallax-letter" data-parallax-speed="0.040">S</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="-0.025">K</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="0.035">I</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="-0.030">L</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="0.022">L</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="-0.038">S</tspan>
                </text>
              </svg>
            </div>
          </div>

          {/* 3-Column Text Grid Container */}
          <div className="w-full max-w-[1400px] mx-auto flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 w-full">
              {/* Column 1: Methodology */}
              <div className="flex flex-col space-y-3">
                <h3 className="text-xs font-bold tracking-widest text-gray-400 uppercase">Methodology</h3>
                <h4 className="text-xl md:text-2xl font-bold tracking-tight text-black">Architectural Precision</h4>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Synthesizing scalable frontend ecosystems with resilient backend systems. Prioritizing strict type safety, modular design systems, and rapid responsive rendering.
                </p>
              </div>

              {/* Column 2: Philosophy */}
              <div className="flex flex-col space-y-3">
                <h3 className="text-xs font-bold tracking-widest text-gray-400 uppercase">Philosophy</h3>
                <h4 className="text-xl md:text-2xl font-bold tracking-tight text-black">Form Follows Function</h4>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Eliminating superfluous clutter in favor of high visual contrast, deliberate negative space, and micro-interactions that communicate system state intuitively.
                </p>
              </div>

              {/* Column 3: Connect */}
              <div className="flex flex-col space-y-3">
                <h3 className="text-xs font-bold tracking-widest text-gray-400 uppercase">Connect</h3>
                <h4 className="text-xl md:text-2xl font-bold tracking-tight text-black">Get In Touch</h4>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Open for technical leadership, enterprise consulting, and high-impact digital ventures.
                </p>
                <div className="pt-2 flex flex-col space-y-2 text-sm text-gray-700 font-medium">
                  <a href="mailto:lapeciros.jomari28@gmail.com" className="hover:text-black transition-colors">lapeciros.jomari28@gmail.com</a>
                  <div className="text-xs text-gray-400 font-mono">Manila, Philippines / Remote</div>
                </div>
              </div>
            </div>

            {/* Bottom Footer Details */}
            <div className="flex flex-col sm:flex-row justify-between items-center w-full pt-8 mt-8 border-t border-gray-200/80 text-xs text-gray-500 font-medium">
              <div className="flex gap-6 mb-4 sm:mb-0">
                <a href="#" className="hover:underline underline-offset-4">Terms of Service</a>
                <a href="#" className="hover:underline underline-offset-4">Privacy Policy</a>
              </div>
              <div>Jomari A. Lapeciros &copy; 2026</div>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
