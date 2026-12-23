
document.addEventListener("DOMContentLoaded", () => {

  // Update copyright year automatically
  document.querySelectorAll("[data-year]").forEach(element => {
    element.textContent = new Date().getFullYear();
  });

  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");

  if (menuButton && navigation) {
    function closeMenu() {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("open");
      document.body.classList.remove("menu-open");
    }

    menuButton.addEventListener("click", () => {
      const isOpening =
        menuButton.getAttribute("aria-expanded") !== "true";

      menuButton.setAttribute("aria-expanded", String(isOpening));
      menuButton.setAttribute(
        "aria-label",
        isOpening ? "Close navigation" : "Open navigation"
      );

      navigation.classList.toggle("open", isOpening);
      document.body.classList.toggle("menu-open", isOpening);
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Scroll reveal animations
  const animatedElements = document.querySelectorAll(
    ".section-kicker, .intro-layout, .metrics, " +
    ".feature-panel, .program-row, .programs-heading, " +
    ".about-big-grid, .values-content, .expertise-card, " +
    ".support-section h2, .support-copy, .support-note, " +
    ".product-feature-grid, .capability-card, " +
    ".contact-details, .contact-form-wrap, .statement-content, " +
    ".showcase-header, .subgroup-header, .diagram-card, .diagram-center, " +
    ".product-rich-card, .spec-table-wrap, .tree-product-header, " +
    ".tree-spec-card, .tree-center-visual, .category-divider, " +
    ".subfleet-header, .domain-card, .events-heading, .events-column, " +
    ".founder-card, .partner-tile, .startup-pillar, .startup-vision-box, .category-banner, " +
    ".product-card, .detail-specs-section"
  );

  animatedElements.forEach(element => {
    element.classList.add("reveal");
  });

  if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -30px 0px"
    });

    animatedElements.forEach(element => observer.observe(element));
  } else {
    animatedElements.forEach(element => {
      element.classList.add("is-visible");
    });
  }

  // Shuffling headline words (01 / WHO WE ARE)
  const wordRotators = document.querySelectorAll(".word-rotator[data-words]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  wordRotators.forEach(rotator => {
    let words = [];
    try {
      words = JSON.parse(rotator.dataset.words || "[]");
    } catch (_) {
      words = [];
    }
    const textEl = rotator.querySelector(".word-rotator-text");
    if (!textEl || words.length < 2 || prefersReducedMotion) return;

    let wordIndex = 0;
    setInterval(() => {
      textEl.classList.add("is-exit");
      setTimeout(() => {
        wordIndex = (wordIndex + 1) % words.length;
        textEl.textContent = words[wordIndex];
        textEl.classList.remove("is-exit");
        textEl.classList.add("is-enter");
        void textEl.offsetWidth;
        textEl.classList.remove("is-enter");
      }, 340);
    }, 2800);
  });

  // Contact form: submit directly without forcing OS mail client open
  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    const confirmBox = document.getElementById("formConfirmation");
    const confirmSummary = document.getElementById("confirmSummary");
    const confirmWaBtn = document.getElementById("confirmWhatsApp");
    const confirmCopyBtn = document.getElementById("confirmCopy");
    const confirmEmailBtn = document.getElementById("confirmEmail");
    const confirmResetBtn = document.getElementById("confirmReset");

    contactForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!contactForm.reportValidity()) return;

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const interest = String(formData.get("interest") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const submitBtn = contactForm.querySelector(".submit-button");
      const status = contactForm.querySelector(".form-status");
      const endpoint = (contactForm.dataset.endpoint || "").trim();

      const plainSummary =
        `Name: ${name}\n` +
        `Email: ${email}\n` +
        `Phone: ${phone || "Not provided"}\n` +
        `Area of interest: ${interest || "Not specified"}\n` +
        `Message: ${message}`;

      const waText = encodeURIComponent(
        `Hello i4-Marine Technologies,\n\n${plainSummary}`
      );
      const mailSubject = encodeURIComponent(
        `Website enquiry from ${name}` + (interest ? ` - ${interest}` : "")
      );
      const mailBody = encodeURIComponent(
        `Hello i4-Marine Technologies,\n\n${plainSummary}\n\nSent from the i4-Marine Technologies website.`
      );

      // If a real form backend endpoint (e.g. Formspree / Web3Forms / API) is configured, POST directly
      const confirmTitle = confirmBox ? confirmBox.querySelector("h3") : null;
      const confirmLead = confirmBox ? confirmBox.querySelector("p") : null;
      let submittedToEndpoint = false;
      let endpointFailed = false;

      if (endpoint) {
        if (submitBtn) submitBtn.disabled = true;
        if (status) status.textContent = "Submitting your enquiry...";
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ name, email, phone, interest, message })
          });
          if (!response.ok) throw new Error("Submission failed");
          submittedToEndpoint = true;
          if (status) status.textContent = "";
          contactForm.reset();
        } catch (err) {
          endpointFailed = true;
          if (status) status.textContent = "";
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      } else {
        if (status) status.textContent = "";
      }

      if (confirmBox) {
        if (confirmTitle && confirmLead) {
          if (submittedToEndpoint) {
            confirmTitle.textContent = "Enquiry submitted";
            confirmLead.textContent =
              "Thank you for reaching out! Your enquiry has been sent to our team. You can also message us on WhatsApp or keep a copy of the summary below.";
          } else if (endpointFailed) {
            confirmTitle.textContent = "Submission service unavailable";
            confirmLead.textContent =
              "We could not reach the submission service right now. Please send your summary below via WhatsApp, copy it, or open it in your email app.";
          } else {
            confirmTitle.textContent = "Enquiry ready & saved on screen";
            confirmLead.textContent =
              "Thank you for reaching out! Send this summary to our team instantly via WhatsApp, copy it, or optionally open it in your email app.";
          }
        }
        if (confirmSummary) confirmSummary.textContent = plainSummary;
        if (confirmWaBtn) confirmWaBtn.href = `https://wa.me/919822846604?text=${waText}`;
        if (confirmEmailBtn) {
          confirmEmailBtn.href = `mailto:contact@i4-marine.com?subject=${mailSubject}&body=${mailBody}`;
        }
        contactForm.style.display = "none";
        confirmBox.hidden = false;
        confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    if (confirmCopyBtn) {
      confirmCopyBtn.addEventListener("click", () => {
        const text = confirmSummary ? confirmSummary.textContent : "";
        if (!text) return;
        const orig = confirmCopyBtn.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            confirmCopyBtn.textContent = "Copied!";
            setTimeout(() => { confirmCopyBtn.textContent = orig; }, 2000);
          }).catch(() => {
            confirmCopyBtn.textContent = "Copy manually above";
            setTimeout(() => { confirmCopyBtn.textContent = orig; }, 2500);
          });
        } else {
          confirmCopyBtn.textContent = "Copy manually above";
          setTimeout(() => { confirmCopyBtn.textContent = orig; }, 2500);
        }
      });
    }

    if (confirmResetBtn) {
      confirmResetBtn.addEventListener("click", () => {
        contactForm.reset();
        contactForm.style.display = "";
        if (confirmBox) confirmBox.hidden = true;
      });
    }
  }

  // Products & Services Category Filter Tabs (supports ?category= and #hash deep links)
  const filterTabs = document.querySelectorAll(".catalog-pill[data-filter]");
  const categorySections = document.querySelectorAll(".showcase-section[data-category]");

  if (filterTabs.length && categorySections.length) {
    function applyCategoryFilter(filterKey, updateUrl = false) {
      const normalized = filterKey || "all";
      let matched = false;

      categorySections.forEach(sec => {
        const cat = sec.dataset.category;
        const show = normalized === "all" || cat === normalized;
        sec.classList.toggle("is-hidden", !show);
        if (show) {
          matched = true;
          // Ensure newly revealed cards are visible immediately
          sec.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible"));
        }
      });

      const finalKey = matched ? normalized : "all";
      if (!matched) {
        categorySections.forEach(sec => sec.classList.remove("is-hidden"));
      }

      filterTabs.forEach(tab => {
        const isActive = tab.dataset.filter === finalKey;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
      });

      if (updateUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (finalKey === "all") {
          url.searchParams.delete("category");
        } else {
          url.searchParams.set("category", finalKey);
        }
        url.searchParams.delete("sub");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    }

    filterTabs.forEach(tab => {
      tab.addEventListener("click", e => {
        e.preventDefault();
        const key = tab.dataset.filter || "all";
        applyCategoryFilter(key, true);
        const navBar = document.querySelector(".catalog-nav");
        if (navBar) {
          const top = navBar.getBoundingClientRect().top + window.scrollY - 20;
          if (window.scrollY > top) {
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
      });
    });

    // Apply initial filter from URL query (?category=...) or hash (#tourism, #scientific, etc.)
    const params = new URLSearchParams(window.location.search);
    const rawCat = params.get("category") || (window.location.hash ? window.location.hash.slice(1) : "");
    let paramSub = params.get("sub");

    // Map legacy category keys cleanly onto the 2-section catalog (tourism / scientific)
    const categoryAliases = {
      "tourism": { cat: "tourism" },
      "e-boats": { cat: "tourism" },
      "scientific": { cat: "scientific" },
      "propulsion": { cat: "scientific", sub: "propulsion-group" },
      "services": { cat: "scientific", sub: "services-group" }
    };

    const resolved = categoryAliases[rawCat];
    if (resolved) {
      applyCategoryFilter(resolved.cat, false);
      if (!paramSub && resolved.sub) paramSub = resolved.sub;
    } else {
      applyCategoryFilter("all", false);
    }

    if (paramSub) {
      const subTarget = document.getElementById(paramSub);
      if (subTarget) {
        setTimeout(() => {
          subTarget.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }
    }
  }

  // Mobile touch interaction for tree diagram specification cards
  const treeCards = document.querySelectorAll(".tree-spec-card");
  treeCards.forEach(card => {
    card.addEventListener("click", () => {
      const parentWrap = card.closest(".tree-diagram-wrap");
      const wasActive = card.classList.contains("is-active");

      if (parentWrap) {
        parentWrap.querySelectorAll(".tree-spec-card").forEach(c => c.classList.remove("is-active"));
      }

      if (!wasActive) {
        card.classList.add("is-active");
      }
    });
  });

  // ==========================================
  // Product Tree Media Carousel (Images + Videos Loop)
  // ==========================================
  const carousels = document.querySelectorAll("[data-carousel]");

  carousels.forEach(carousel => {
    const slides = carousel.querySelectorAll(".carousel-slide");
    const prevBtn = carousel.querySelector(".carousel-btn.prev");
    const nextBtn = carousel.querySelector(".carousel-btn.next");
    const dotsContainer = carousel.querySelector(".carousel-dots");

    // Single media fallback: if only 1 slide, render as static image or single looping video
    if (slides.length <= 1) {
      carousel.classList.add("has-single-media");
      if (slides.length === 1) {
        slides[0].classList.add("active");
        const singleVid = slides[0].querySelector("video");
        if (singleVid) {
          singleVid.muted = true;
          singleVid.playsInline = true;
          singleVid.loop = true;
          singleVid.setAttribute("playsinline", "");
          singleVid.setAttribute("muted", "");
          singleVid.setAttribute("autoplay", "");
          if (singleVid.readyState === 0) singleVid.load();
          singleVid.play().catch(e => console.warn("Single video play error:", e));
        }
      }
      if (prevBtn) prevBtn.style.display = "none";
      if (nextBtn) nextBtn.style.display = "none";
      if (dotsContainer) dotsContainer.style.display = "none";
      return;
    }

    carousel.classList.remove("has-single-media");
    let currentIndex = 0;
    let slideTimer = null;
    let activeVideoHandler = null;

    // Dynamically build pagination dots
    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      slides.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.className = `carousel-dot${idx === 0 ? " active" : ""}`;
        dot.setAttribute("type", "button");
        dot.setAttribute("aria-label", `Slide ${idx + 1}`);
        dot.addEventListener("click", e => {
          e.stopPropagation();
          goToSlide(idx);
        });
        dotsContainer.appendChild(dot);
      });
    }

    function clearTimers() {
      if (slideTimer) {
        clearTimeout(slideTimer);
        slideTimer = null;
      }
      const curSlide = slides[currentIndex];
      if (curSlide) {
        const vid = curSlide.querySelector("video");
        if (vid && activeVideoHandler) {
          vid.removeEventListener("ended", activeVideoHandler);
          activeVideoHandler = null;
        }
      }
    }

    function goToSlide(targetIndex) {
      clearTimers();

      // Pause and rewind current slide video if leaving it
      const prevSlide = slides[currentIndex];
      if (prevSlide) {
        prevSlide.classList.remove("active");
        const prevVideo = prevSlide.querySelector("video");
        if (prevVideo) {
          try {
            prevVideo.pause();
            prevVideo.currentTime = 0;
          } catch (err) {
            /* ignore */
          }
        }
      }

      // Wrap target index safely
      currentIndex = (targetIndex + slides.length) % slides.length;
      const nextSlide = slides[currentIndex];
      nextSlide.classList.add("active");

      // Update active dot
      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll(".carousel-dot");
        dots.forEach((dot, dIdx) => {
          dot.classList.toggle("active", dIdx === currentIndex);
        });
      }

      // Check media type of the newly activated slide
      const video = nextSlide.querySelector("video");
      if (video) {
        // VIDEO SLIDE: Autoplay muted (no loop so ended fires) and transition to image when complete
        video.loop = false;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        if (video.readyState === 0) {
          video.load();
        }
        video.currentTime = 0;

        activeVideoHandler = () => {
          const isFs = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
          if (isFs) {
            if (document.exitFullscreen) {
              document.exitFullscreen().catch(() => {});
            } else if (document.webkitExitFullscreen) {
              document.webkitExitFullscreen();
            }
          }
          goToSlide(currentIndex + 1);
        };
        video.addEventListener("ended", activeVideoHandler, { once: true });

        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn("Autoplay promise rejected:", err);
            // Autoplay safety fallback if browser restricts
            slideTimer = setTimeout(() => {
              const isFs = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
              if (!isFs) {
                goToSlide(currentIndex + 1);
              }
            }, 6000);
          });
        }
      } else {
        // IMAGE SLIDE: Display for designated duration (default 5000ms) then return to video
        const duration = parseInt(nextSlide.dataset.duration || "5000", 10);
        slideTimer = setTimeout(() => {
          goToSlide(currentIndex + 1);
        }, duration);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", e => {
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", e => {
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      });
    }

    // Start with the first slide
    goToSlide(0);
  });

  // ==========================================
  // Cinematic Fullscreen Product Media Lightbox
  // ==========================================
  const lightbox = document.getElementById("productLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxVideo = document.getElementById("lightboxVideo");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxFsToggle = document.getElementById("lightboxFsToggle");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let currentCarousel = null;
  let currentCarouselSlides = [];
  let currentSlideIndex = 0;

  function updateLightboxMedia() {
    if (!currentCarouselSlides.length) return;
    const slide = currentCarouselSlides[currentSlideIndex];
    if (!slide) return;

    // Update Counter
    if (lightboxCounter) {
      lightboxCounter.textContent = `Slide ${currentSlideIndex + 1} of ${currentCarouselSlides.length}`;
    }

    // Toggle Prev/Next in Lightbox
    if (lightboxPrev && lightboxNext) {
      const showNav = currentCarouselSlides.length > 1;
      lightboxPrev.style.display = showNav ? "flex" : "none";
      lightboxNext.style.display = showNav ? "flex" : "none";
    }

    const vid = slide.querySelector("video");
    const img = slide.querySelector("img");

    if (vid) {
      // Show Video in Fullscreen Lightbox
      if (lightboxImg) lightboxImg.style.display = "none";
      if (lightboxVideo) {
        lightboxVideo.style.display = "block";
        const src = vid.currentSrc || vid.src || (vid.querySelector("source") ? vid.querySelector("source").src : "");
        if (lightboxVideo.src !== src) {
          lightboxVideo.src = src;
        }
        lightboxVideo.muted = false;
        lightboxVideo.controls = true;
        lightboxVideo.currentTime = vid.currentTime || 0;
        lightboxVideo.play().catch(() => {});
      }
    } else if (img) {
      // Show Image in Fullscreen Lightbox
      if (lightboxVideo) {
        lightboxVideo.pause();
        lightboxVideo.style.display = "none";
      }
      if (lightboxImg) {
        lightboxImg.style.display = "block";
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || "Product Fullscreen View";
      }
    }
  }

  function openLightbox(carouselEl, initialSlideIndex = 0) {
    if (!lightbox) return;
    currentCarousel = carouselEl;
    currentCarouselSlides = Array.from(carouselEl.querySelectorAll(".carousel-slide"));
    currentSlideIndex = initialSlideIndex >= 0 ? initialSlideIndex : 0;

    // Get product title (works on both tree layout and detail page)
    const block = carouselEl.closest(".tree-product-block, .detail-hero");
    const titleEl = block
      ? block.querySelector(".tree-product-title, .detail-title")
      : document.querySelector(".detail-title");
    if (lightboxTitle && titleEl) {
      lightboxTitle.textContent = titleEl.textContent.trim();
    }

    // Pause any playing videos in the background carousel
    currentCarouselSlides.forEach(s => {
      const v = s.querySelector("video");
      if (v) v.pause();
    });

    updateLightboxMedia();

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.currentTime = 0;
    }
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");

    // Exit browser fullscreen if it was toggled via lightbox
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    // Resume background carousel
    if (currentCarousel) {
      const activeSlide = currentCarousel.querySelectorAll(".carousel-slide")[currentSlideIndex];
      if (activeSlide) {
        const vid = activeSlide.querySelector("video");
        if (vid) {
          vid.muted = true;
          vid.play().catch(() => {});
        }
      }
    }
  }

  // Click ANYWHERE on the image container / carousel to view in full screen
  document.querySelectorAll(".tree-image-container").forEach(container => {
    container.addEventListener("click", e => {
      // Don't open if user clicked carousel navigation arrows or dots
      if (e.target.closest(".carousel-btn") || e.target.closest(".carousel-dots") || e.target.closest(".carousel-dot")) {
        return;
      }

      const carousel = container.querySelector("[data-carousel]") || container;
      const slides = carousel.querySelectorAll(".carousel-slide");
      let activeIndex = 0;
      slides.forEach((s, idx) => {
        if (s.classList.contains("active")) activeIndex = idx;
      });

      openLightbox(carousel, activeIndex);
    });
  });

  // Lightbox Close Events
  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", e => {
      // Click on background or empty padding closes lightbox
      if (e.target === lightbox || e.target.classList.contains("lightbox-content") || e.target.classList.contains("lightbox-media-wrapper")) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", e => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeLightbox();
    } else if (e.key === "ArrowLeft") {
      if (currentCarouselSlides.length > 1) {
        currentSlideIndex = (currentSlideIndex - 1 + currentCarouselSlides.length) % currentCarouselSlides.length;
        updateLightboxMedia();
      }
    } else if (e.key === "ArrowRight") {
      if (currentCarouselSlides.length > 1) {
        currentSlideIndex = (currentSlideIndex + 1) % currentCarouselSlides.length;
        updateLightboxMedia();
      }
    }
  });

  // Lightbox Next/Prev Buttons
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", e => {
      e.stopPropagation();
      if (currentCarouselSlides.length > 1) {
        currentSlideIndex = (currentSlideIndex - 1 + currentCarouselSlides.length) % currentCarouselSlides.length;
        updateLightboxMedia();
      }
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener("click", e => {
      e.stopPropagation();
      if (currentCarouselSlides.length > 1) {
        currentSlideIndex = (currentSlideIndex + 1) % currentCarouselSlides.length;
        updateLightboxMedia();
      }
    });
  }

  // Toggle Browser Fullscreen Button inside Lightbox
  if (lightboxFsToggle) {
    lightboxFsToggle.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
    });
  }

});
