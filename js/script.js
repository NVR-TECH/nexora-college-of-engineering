/* NEXORA 3D IMMERSIVE EXPERIENCE | NVR TECH */
import "./campus3d.js";

"use strict";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Cinematic intro: once per browser tab session.
const cinematicIntro = document.getElementById("cinematicIntro");
const skipIntro = document.getElementById("skipIntro");
let introTimer;
function closeIntro() {
    if (!cinematicIntro || cinematicIntro.classList.contains("is-leaving")) return;
    clearTimeout(introTimer);
    cinematicIntro.classList.add("is-leaving");
    document.body.classList.remove("intro-active");
    try { sessionStorage.setItem("nexoraIntroPlayed", "true"); } catch (_) { /* storage may be disabled */ }
    window.setTimeout(() => cinematicIntro.remove(), 1200);
}
let introPlayed = false;
try { introPlayed = sessionStorage.getItem("nexoraIntroPlayed") === "true"; } catch (_) { /* storage may be disabled */ }
if (cinematicIntro) {
    if (introPlayed || reducedMotion.matches) cinematicIntro.remove();
    else {
        document.body.classList.add("intro-active");
        introTimer = window.setTimeout(closeIntro, 4800);
    }
}
if (skipIntro) skipIntro.addEventListener("click", closeIntro);

// Responsive navigation.
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
function closeMobileMenu() {
    if (!menuToggle || !navMenu) return;
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
}
if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        const open = navMenu.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    navMenu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMobileMenu));
    document.addEventListener("click", event => {
        if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) closeMobileMenu();
    });
}

// Reveal existing content without removing its original layout.
const revealElements = document.querySelectorAll(".reveal");
const imageRevealElements = document.querySelectorAll(".image-reveal");
if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    [...revealElements, ...imageRevealElements].forEach(el => el.classList.add("is-visible"));
} else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
    [...revealElements, ...imageRevealElements].forEach(el => revealObserver.observe(el));
}

// Active navigation state follows the visible content section.
const sections = document.querySelectorAll("main section[id]");
const navigationLinks = document.querySelectorAll(".nav-link");
if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navigationLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
}

// Existing demonstration admission form: validates locally; sends/stores nothing.
const admissionForm = document.getElementById("admissionForm");
const formMessage = document.getElementById("formMessage");
if (admissionForm && formMessage) {
    admissionForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!admissionForm.checkValidity()) {
            admissionForm.reportValidity();
            return;
        }
        const phone = document.getElementById("studentPhone").value.trim();
        if (!/^[0-9]{10}$/.test(phone)) {
            formMessage.style.color = "#c0392b";
            formMessage.textContent = "Please enter a valid 10-digit phone number.";
            return;
        }
        formMessage.style.color = "#217a4a";
        formMessage.textContent = "Demo submission successful! No information was sent or stored.";
        admissionForm.reset();
    });
}

const currentYear = document.getElementById("currentYear");
if (currentYear) currentYear.textContent = new Date().getFullYear();
