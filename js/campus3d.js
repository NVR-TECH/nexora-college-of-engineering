import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const container = document.getElementById("campus-3d-container");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (container) initNexoraWorld();

function initNexoraWorld() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#06101f");
    scene.fog = new THREE.FogExp2("#06101f", 0.0085);

    const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 260);
    camera.position.set(0, 8, 27);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x9fcfff, 0x07111d, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffe4b0, 2.6);
    keyLight.position.set(-14, 24, 18);
    scene.add(keyLight);
    const cyanLight = new THREE.PointLight(0x16bdf5, 65, 90);
    cyanLight.position.set(12, 9, -24);
    scene.add(cyanLight);
    const goldLight = new THREE.PointLight(0xe2b967, 38, 65);
    goldLight.position.set(-12, 7, -58);
    scene.add(goldLight);

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(180, 260),
        new THREE.MeshStandardMaterial({ color: 0x0a1b2a, metalness: 0.28, roughness: 0.82 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.12, -70);
    scene.add(ground);

    // Perspective grid gives the visitor a visible sense of depth and forward travel.
    const grid = new THREE.GridHelper(180, 72, 0x1b8eb5, 0x15344a);
    grid.position.set(0, 0.015, -70);
    grid.scale.z = 1.45;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((m) => { m.transparent = true; m.opacity = 0.22; });
    scene.add(grid);

    const architecture = new THREE.Group();
    scene.add(architecture);

    const glass = new THREE.MeshPhysicalMaterial({ color: 0x3ca9d5, metalness: 0.48, roughness: 0.19, transparent: true, opacity: 0.76, clearcoat: 1 });
    const pale = new THREE.MeshStandardMaterial({ color: 0xc7d8e5, metalness: 0.22, roughness: 0.48 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x10283b, metalness: 0.72, roughness: 0.28 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9b66d, metalness: 0.72, roughness: 0.24, emissive: 0x39260b, emissiveIntensity: 0.35 });

    function box(parent, w, h, d, material, x, y, z) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    }

    function makeBuilding(x, z, width, height, depth, variant = 0) {
        const group = new THREE.Group();
        group.position.set(x, 0, z);
        architecture.add(group);
        box(group, width, height, depth, variant % 2 ? pale : dark, 0, height / 2, 0);
        box(group, width + 0.7, 0.28, depth + 0.7, gold, 0, height + 0.14, 0);
        const floors = Math.max(2, Math.floor(height / 2.4));
        const panes = Math.max(3, Math.floor(width / 2.1));
        for (let f = 0; f < floors; f++) {
            for (let p = 0; p < panes; p++) {
                const wx = -width / 2 + 1 + p * ((width - 2) / Math.max(1, panes - 1));
                box(group, 0.82, 1.05, 0.09, glass, wx, 1.25 + f * 2.15, depth / 2 + 0.055);
            }
        }
        box(group, width * 0.32, 2.6, 0.22, glass, 0, 1.35, depth / 2 + 0.12);
        return group;
    }

    // Main landmark, followed by academic wings along the camera route.
    makeBuilding(0, -8, 19, 10, 7, 0);
    makeBuilding(-15, -24, 10, 8, 8, 1);
    makeBuilding(15, -28, 11, 11, 8, 0);
    makeBuilding(-14, -52, 12, 12, 9, 0);
    makeBuilding(14, -57, 12, 9, 8, 1);
    makeBuilding(0, -82, 22, 13, 10, 1);

    // Entrance portal and luminous campus rings.
    const portal = new THREE.Group();
    portal.position.set(0, 0, -2);
    architecture.add(portal);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.13, 12, 100), new THREE.MeshBasicMaterial({ color: 0x38c9ff }));
    ring.position.y = 7.5;
    portal.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.055, 10, 100), new THREE.MeshBasicMaterial({ color: 0xd8b46b }));
    ring2.position.y = 7.5;
    ring2.rotation.z = Math.PI / 2.8;
    portal.add(ring2);

    // Light pillars mark the journey through each academic zone.
    for (let z = -18; z >= -88; z -= 14) {
        for (const x of [-10.5, 10.5]) {
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.5, 8), new THREE.MeshBasicMaterial({ color: 0x27bdf1 }));
            pillar.position.set(x, 2.25, z);
            architecture.add(pillar);
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), new THREE.MeshBasicMaterial({ color: 0xd9b66d }));
            cap.position.set(x, 4.6, z);
            architecture.add(cap);
        }
    }

    // Star / particle field.
    const particleCount = 950;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 125;
        positions[i * 3 + 1] = 3 + Math.random() * 38;
        positions[i * 3 + 2] = 18 - Math.random() * 150;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0x9bdfff, size: 0.11, transparent: true, opacity: 0.75 }));
    scene.add(particles);

    // Camera path is tied to actual page scroll, not an independent idle orbit.
    const cameraPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 8.5, 27),
        new THREE.Vector3(0, 7.5, 14),
        new THREE.Vector3(0, 8, -5),
        new THREE.Vector3(1, 9, -25),
        new THREE.Vector3(-1, 8.5, -47),
        new THREE.Vector3(0, 9, -68),
        new THREE.Vector3(0, 8, -91)
    ]);
    const targetPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 4, -4),
        new THREE.Vector3(0, 4.5, -14),
        new THREE.Vector3(0, 4.5, -28),
        new THREE.Vector3(0, 5, -48),
        new THREE.Vector3(0, 5, -66),
        new THREE.Vector3(0, 5, -84),
        new THREE.Vector3(0, 5, -105)
    ]);

    const progressTrack = document.createElement("div");
    progressTrack.className = "nexora-world-progress";
    progressTrack.innerHTML = '<span></span>';
    document.body.appendChild(progressTrack);
    const progressBar = progressTrack.querySelector("span");

    let scrollProgress = 0;
    if (!reducedMotion) {
        ScrollTrigger.create({
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.15,
            onUpdate(self) {
                scrollProgress = self.progress;
                gsap.set(progressBar, { scaleX: self.progress });
            }
        });
    }

    // Give existing content panels dimensional movement as they enter and leave view.
    if (!reducedMotion) {
        gsap.utils.toArray(".cinematic-scene").forEach((section, index) => {
            const panel = section.querySelector(":scope > .container, :scope > .stats-grid") || section;
            gsap.fromTo(panel,
                { rotateX: index % 2 === 0 ? 3.2 : -3.2, rotateY: index % 2 === 0 ? -1.4 : 1.4, z: -65, transformPerspective: 1400 },
                {
                    rotateX: 0, rotateY: 0, z: 0, ease: "none",
                    scrollTrigger: { trigger: section, start: "top 92%", end: "top 28%", scrub: 0.8 }
                }
            );
        });

        gsap.utils.toArray(".department-card, .vision-card, .campus-card, .admission-form").forEach((card, index) => {
            gsap.fromTo(card,
                { y: 48, z: -90, rotateY: index % 2 ? 7 : -7, transformPerspective: 1000 },
                { y: 0, z: 0, rotateY: 0, ease: "none", scrollTrigger: { trigger: card, start: "top 96%", end: "top 62%", scrub: 0.7 } }
            );
        });
    }

    const clock = new THREE.Clock();
    function render() {
        requestAnimationFrame(render);
        const t = clock.getElapsedTime();
        if (!reducedMotion) {
            const p = scrollProgress;
            camera.position.copy(cameraPath.getPoint(p));
            const look = targetPath.getPoint(p);
            camera.lookAt(look.x + Math.sin(t * 0.18) * 0.12, look.y, look.z);
            ring.rotation.y = t * 0.12;
            ring2.rotation.x = t * 0.08;
            particles.rotation.y = t * 0.008;
        } else {
            camera.position.set(0, 8, 27);
            camera.lookAt(0, 4, -4);
        }
        renderer.render(scene, camera);
    }
    render();

    function resize() {
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(innerWidth, innerHeight);
        ScrollTrigger.refresh();
    }
    window.addEventListener("resize", resize, { passive: true });
}
