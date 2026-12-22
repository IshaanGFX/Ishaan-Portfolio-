
const SUPABASE_URL = "https://hvahkshntxdqxwohbkvc.supabase.co";
const SUPABASE_KEY = "sb_publishable_c3en4bcDpX449Zb1T4QyUw_e6N9Rqcg";

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.textContent = isOpen ? "×" : "☰";
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.textContent = "☰";
    });
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Read the latest admin heartbeat and update the presence indicator.
async function updatePresence() {
  const dot = document.getElementById("presence-dot");
  if (!dot) return;

  try {
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data, error } = await client
      .from("portfolio_presence")
      .select("is_online,last_seen")
      .eq("id", "garv")
      .maybeSingle();

    if (error) throw error;

    const recent = data?.last_seen &&
      (Date.now() - new Date(data.last_seen).getTime() < 5 * 60 * 1000);

    const online = Boolean(data?.is_online && recent);

    dot.classList.toggle("is-online", online);
    dot.classList.toggle("is-offline", !online);
    dot.setAttribute("aria-label", online ? "Online" : "Offline");
    dot.title = online ? "Online" : "Offline";

  } catch (error) {
    console.warn("Could not load availability:", error.message);

    dot.classList.remove("is-online");
    dot.classList.add("is-offline");
    dot.setAttribute("aria-label", "Offline");
    dot.title = "Offline";
  }
}

updatePresence();
setInterval(updatePresence, 30 * 1000);


// Create the moving thumbnail ribbons.
function renderMarquee(trackId, projects, emptyMessage, reverse = false) {
  const track = document.getElementById(trackId);
  if (!track) return;

  const usableProjects = projects.filter(project => project.image_url);

  track.replaceChildren();

  if (!usableProjects.length) {
    const note = document.createElement("span");
    note.className = "marquee-loading";
    note.textContent = emptyMessage;
    track.appendChild(note);
    return;
  }

  // Two identical groups make the ribbon loop seamlessly.
  for (let groupIndex = 0; groupIndex < 2; groupIndex++) {
    const group = document.createElement("div");
    group.className = "thumbnail-group";
    group.setAttribute("aria-hidden", groupIndex === 1 ? "true" : "false");

    usableProjects.forEach(project => {
      const item = document.createElement("div");
      item.className = "thumbnail-item";

      const image = document.createElement("img");
      image.src = project.image_url;
      image.alt = groupIndex === 0
        ? (project.title || project.category || "Portfolio project")
        : "";

      image.loading = "lazy";

      item.appendChild(image);
      group.appendChild(item);
    });

    track.appendChild(group);
  }

  track.classList.toggle("thumbnail-track-reverse", reverse);
}


// Load projects from Supabase.
async function loadPortfolio() {
  const gallery = document.getElementById("live-projects");
  const marquee = document.getElementById("design-marquee");
  const allWorkMarquee = document.getElementById("all-work-marquee");

  if (!gallery && !marquee && !allWorkMarquee) return;

  if (gallery) {
    gallery.innerHTML = '<p class="empty-state">Loading my creative work...</p>';
  }

  try {
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data, error } = await client
      .from("portfolio_projects")
      .select("id, title, description, category, image_url")
      .eq("published", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const allProjects = data || [];

    // Use a real published graphic-design upload as the homepage hero artwork.
    const heroImage = document.getElementById("hero-project-image");

    const featuredProject = allProjects.find(project =>
      (project.category || "").trim().toLowerCase() === "graphic design" &&
      project.image_url
    );

    if (heroImage && featuredProject) {
      heroImage.src = featuredProject.image_url;
      heroImage.alt = featuredProject.title || "Featured graphic design project";
    } else if (heroImage) {
      heroImage.hidden = true;
    }

    // Only published Thumbnails projects appear in both homepage ribbons.
    const thumbnailProjects = allProjects.filter(project =>
      (project.category || "").trim().toLowerCase() === "thumbnails" &&
      project.image_url
    );

    // First ribbon.
    renderMarquee(
      "design-marquee",
      thumbnailProjects,
      "PUBLISH THUMBNAILS TO SEE YOUR WORK HERE"
    );

    // Second ribbon moves in the opposite direction.
    renderMarquee(
      "all-work-marquee",
      thumbnailProjects,
      "MORE THUMBNAILS COMING SOON",
      true
    );

    // Keep the existing portfolio gallery functionality.
    if (!gallery) return;

    const categoryFilter = (gallery.dataset.category || "").trim().toLowerCase();

    const projects = allProjects.filter(project => {
      if (!categoryFilter) return true;
      return (project.category || "").trim().toLowerCase() === categoryFilter;
    });

    gallery.replaceChildren();

    if (!projects.length) {
      gallery.innerHTML =
        '<p class="empty-state">No published projects in this category yet. Check back soon!</p>';
      return;
    }

    projects.forEach(project => {
      const card = document.createElement("article");
      card.className = "live-card";

      const image = document.createElement("img");
      image.src = project.image_url;
      image.alt = project.title || "Portfolio project";
      image.loading = "lazy";

      const category = document.createElement("p");
      category.className = "category";
      category.textContent = project.category || "Other";

      const title = document.createElement("h3");
      title.textContent = project.title || "Untitled project";

      const description = document.createElement("p");
      description.textContent = project.description || "";

      card.append(image, category, title, description);
      gallery.appendChild(card);
    });

  } catch (error) {
    console.error("Portfolio loading error:", error);

    if (gallery) {
      gallery.innerHTML =
        '<p class="empty-state">Unable to load projects right now. Please try again later.</p>';
    }

    if (marquee) {
      marquee.innerHTML =
        '<span class="marquee-loading">THUMBNAILS COMING SOON</span>';
    }

    if (allWorkMarquee) {
      allWorkMarquee.innerHTML =
        '<span class="marquee-loading">MORE THUMBNAILS COMING SOON</span>';
    }
  }
}

loadPortfolio();


// Existing contact form functionality.
const contactForm = document.getElementById("contactForm");

if (contactForm) {
  const submitBtn = document.getElementById("submitBtn");
  const formStatus = document.getElementById("formStatus");

  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    formStatus.className = "hire-form-status";
    formStatus.textContent = "";

    const formData = new FormData(contactForm);

    formData.append(
      "_subject",
      "New Portfolio Contact Message - Ishaan"
    );

    try {
      const response = await fetch(
        "https://formspree.io/f/moewlzbq",
        {
          method: "POST",
          body: formData,
          headers: {
            "Accept": "application/json"
          }
        }
      );

      if (!response.ok) {
        throw new Error("Message could not be sent.");
      }

      formStatus.textContent =
        "✓ Your message has been sent successfully!";

      formStatus.className = "hire-form-status success";

      contactForm.reset();

    } catch (error) {
      console.error("Form submission error:", error);

      formStatus.textContent =
        "Something went wrong. Please try again.";

      formStatus.className = "hire-form-status error";

    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Send Message <span>↗</span>';
    }
  });
}
