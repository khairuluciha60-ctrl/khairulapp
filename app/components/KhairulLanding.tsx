"use client";

import { useEffect, useRef, useState, FormEvent } from "react";

interface StatItem {
  id: string;
  target: number;
  suffix: string;
  label: string;
  delayClass?: string;
}

const STATS: StatItem[] = [
  { id: "clients", target: 13, suffix: "+", label: "Klien Bertransformasi" },
  {
    id: "success",
    target: 98,
    suffix: "%",
    label: "Tingkat Keberhasilan BB",
    delayClass: "reveal-delay-1",
  },
  {
    id: "experience",
    target: 3,
    suffix: "+ Thn",
    label: "Pengalaman & Passion Gym",
    delayClass: "reveal-delay-2",
  },
  {
    id: "research",
    target: 100,
    suffix: "%",
    label: "Metode Berbasis Riset",
    delayClass: "reveal-delay-3",
  },
];

const FAQ_ITEMS = [
  {
    question: "Berapa lama waktu yang dibutuhkan untuk melihat hasil bulking?",
    answer:
      "Dengan surplus kalori yang konsisten dan program latihan terukur, kenaikan massa otot dan berat badan sehat biasanya mulai terlihat jelas dalam 4 hingga 8 minggu pertama (rata-rata kenaikan 1.5 – 2.5 kg per bulan tanpa lemak berlebih).",
  },
  {
    question: "Saya belum pernah ke gym sama sekali, apakah bisa ikut?",
    answer:
      "Sangat bisa! Justru dengan bimbingan Personal Trainer, Anda akan diajarkan teknik dasar, postur beban yang aman, dan pemilihan alat gym yang tepat sejak hari pertama untuk mencegah cedera.",
  },
  {
    question: "Bagaimana jika saya tipe orang yang susah makan banyak?",
    answer:
      "Coach Khairul akan memberikan strategi khusus: pembagian porsi makan 4–5 kali sehari, resep smoothie kalori tinggi yang mudah diminum, serta trik memilih makanan padat nutrisi tanpa rasa begah berlebihan.",
  },
  {
    question:
      "Apakah orang tua atau lansia aman mengikuti latihan angkat beban?",
    answer:
      "Sangat aman dan sangat dianjurkan secara medis. Latihan disesuaikan dengan kondisi fisik lansia (beban adaptif) untuk memperkuat sendi lutut, mencegah osteoporosis, dan melatih keseimbangan tubuh agar tidak mudah jatuh.",
  },
];

export default function KhairulLanding() {
  const [navOpen, setNavOpen] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeSection, setActiveSection] = useState("home");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [statValues, setStatValues] = useState<Record<string, number>>({
    clients: 0,
    success: 0,
    experience: 0,
    research: 0,
  });

  const navToggleRef = useRef<HTMLButtonElement | null>(null);
  const navLinksRef = useRef<HTMLUListElement | null>(null);
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const countersStartedRef = useRef(false);

  // Mobile nav outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        navToggleRef.current &&
        navLinksRef.current &&
        !navToggleRef.current.contains(target) &&
        !navLinksRef.current.contains(target)
      ) {
        setNavOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  // Scroll progress bar & ScrollSpy
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      setScrollPercent(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);

      const sections = document.querySelectorAll<HTMLElement>("section[id]");
      sections.forEach((current) => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute("id");
        if (
          sectionId &&
          scrollTop > sectionTop &&
          scrollTop <= sectionTop + sectionHeight
        ) {
          setActiveSection(sectionId);
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Reveal on scroll
  useEffect(() => {
    const revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("active");
              observer.unobserve(entry.target);
            }
          });
        },
        {
          root: null,
          threshold: 0.12,
          rootMargin: "0px 0px -40px 0px",
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
      return () => revealObserver.disconnect();
    } else {
      revealElements.forEach((el) => el.classList.add("active"));
    }
  }, []);

  // Animated stats counter
  useEffect(() => {
    const runCounters = () => {
      if (countersStartedRef.current) return;
      countersStartedRef.current = true;

      const duration = 1800;
      const startTime = performance.now();

      const updateAll = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);

        const nextValues: Record<string, number> = {};
        STATS.forEach((stat) => {
          nextValues[stat.id] =
            progress < 1 ? Math.floor(easeProgress * stat.target) : stat.target;
        });
        setStatValues(nextValues);

        if (progress < 1) {
          requestAnimationFrame(updateAll);
        }
      };

      requestAnimationFrame(updateAll);
    };

    const statsEl = statsSectionRef.current;
    if (statsEl && "IntersectionObserver" in window) {
      const statsObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            runCounters();
            statsObserver.unobserve(statsEl);
          }
        },
        { threshold: 0.3 }
      );
      statsObserver.observe(statsEl);
      return () => statsObserver.disconnect();
    } else {
      runCounters();
    }
  }, []);

  // 3D Tilt effect on desktop
  useEffect(() => {
    if (!window.matchMedia("(min-width: 992px)").matches) return;

    const tiltCards = document.querySelectorAll<HTMLElement>(
      ".program-card, .price-card, .stat-card, .gender-card"
    );

    const listeners: Array<{
      card: HTMLElement;
      onMove: (e: MouseEvent) => void;
      onLeave: () => void;
    }> = [];

    tiltCards.forEach((card) => {
      const onMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
          2
        )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px)`;
      };

      const onLeave = () => {
        card.style.transform = "";
      };

      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseleave", onLeave);
      listeners.push({ card, onMove, onLeave });
    });

    return () => {
      listeners.forEach(({ card, onMove, onLeave }) => {
        card.removeEventListener("mousemove", onMove);
        card.removeEventListener("mouseleave", onLeave);
      });
    };
  }, []);

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const selectEl = form.elements.namedItem(
      "program_interest"
    ) as HTMLSelectElement | null;
    const program = selectEl
      ? selectEl.options[selectEl.selectedIndex]?.text || ""
      : "";
    const message = String(formData.get("message") || "").trim();

    const waMessage =
      `Halo Coach Khairul, saya ingin konsultasi program:\n` +
      `• Nama: ${name}\n` +
      `• No. WA: ${phone}\n` +
      `• Program Pilihan: ${program}\n` +
      `• Catatan / Target: ${message}`;

    const waUrl = `https://wa.me/6283193063683?text=${encodeURIComponent(
      waMessage
    )}`;
    window.open(waUrl, "_blank");
  };

  return (
    <>
      {/* Scroll Progress Indicator */}
      <div
        className="scroll-progress-bar"
        id="scrollBar"
        style={{ width: `${scrollPercent}%` }}
      />

      {/* Navbar */}
      <header>
        <nav className="navbar">
          <a href="#home" className="logo">
            KHAIRUL<span>.FIT</span>
          </a>
          <button
            ref={navToggleRef}
            className={`nav-toggle ${navOpen ? "active" : ""}`}
            id="navToggle"
            aria-label="Buka menu navigasi"
            onClick={(e) => {
              e.stopPropagation();
              setNavOpen((prev) => !prev);
            }}
          >
            <span />
            <span />
            <span />
          </button>
          <ul
            ref={navLinksRef}
            className={`nav-links ${navOpen ? "active" : ""}`}
            id="navLinks"
          >
            {[
              { href: "#home", label: "Home", id: "home" },
              { href: "#program", label: "Program Diet & BB", id: "program" },
              {
                href: "#angkat-beban",
                label: "Angkat Beban",
                id: "angkat-beban",
              },
              { href: "#paket", label: "Paket Coaching", id: "paket" },
              { href: "#faq", label: "FAQ", id: "faq" },
              { href: "#kontak", label: "Konsultasi", id: "kontak" },
            ].map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  className={activeSection === link.id ? "active-link" : ""}
                  onClick={() => setNavOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="hero-overlay" />
        <div className="hero-ambient-orb orb-1" />
        <div className="hero-ambient-orb orb-2" />

        {/* Floating Fitness Particles */}
        <div className="hero-floating-elements">
          <span className="float-item item-1">⚡</span>
          <span className="float-item item-2">🔥</span>
          <span className="float-item item-3">💪</span>
          <span className="float-item item-4">🏋️‍♂️</span>
        </div>

        <div className="hero-content">
          <span className="badge hero-animate-badge">
            CERTIFIED PERSONAL TRAINER &bull; FITNESS ENTHUSIAST
          </span>
          <h1 className="hero-animate-title">
            Bentuk Tubuh <span className="gradient-text">Ideal &amp; Kuat</span>{" "}
            Bersama Coach Khairul
          </h1>
          <p className="hero-animate-desc">
            Berawal dari hobi fitness bertahun-tahun, kini saya mendedikasikan
            diri sebagai Personal Trainer (PT) profesional untuk memandu Anda
            menaikkan berat badan (bulking), membakar lemak (cutting), dan
            membangun otot secara ilmiah tanpa diet menyiksa.
          </p>
          <div className="hero-buttons hero-animate-btn">
            <a href="#program" className="btn primary">
              Pelajari Panduan Diet
            </a>
            <a href="#kontak" className="btn secondary">
              Mulai Konsultasi PT
            </a>
          </div>
        </div>
      </section>

      {/* Stats Banner Counter Section */}
      <section className="stats-banner" ref={statsSectionRef}>
        <div className="container">
          <div className="stats-grid">
            {STATS.map((stat) => (
              <div
                key={stat.id}
                className={`stat-card reveal ${stat.delayClass || ""}`}
                data-stat-id={stat.id}
              >
                <div className="stat-number-wrapper">
                  <span className="stat-number" data-target={stat.target}>
                    {statValues[stat.id]}
                  </span>
                  <span className="stat-suffix">{stat.suffix}</span>
                </div>
                <p className="stat-label">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Paket Coaching */}
      <section id="paket" className="section-padding">
        <div className="container">
          <h2 className="section-title reveal">
            Program Personal Training Bersama Coach Khairul
          </h2>
          <p className="section-subtitle reveal">
            Pilih metode pendampingan yang paling tepat untuk gaya hidup dan
            kebutuhan Anda.
          </p>
          <div className="pricing-grid">
            {/* Paket 1: Reguler Sekali Pertemuan */}
            <div
              className="price-card reveal reveal-delay-1"
              data-price-id="reguler-harian"
            >
              <h3>Reguler (Harian)</h3>
              <p className="price">
                <span className="price-amount">Rp 20.000</span>
                <span className="price-period">/sesi</span>
              </p>
              <ul>
                <li>1 Sesi Latihan Tatap Muka di Gym</li>
                <li>Panduan Teknik &amp; Form Gerakan Dasar</li>
                <li>Koreksi Postur &amp; Penggunaan Alat Gym</li>
                <li>Konsultasi Singkat Target Latihan</li>
              </ul>
              <a href="#kontak" className="btn outline">
                Pilih Paket
              </a>
            </div>

            {/* Paket 2: Reguler Paket Sebulan */}
            <div
              className="price-card reveal reveal-delay-2"
              data-price-id="reguler-bulanan"
            >
              <h3>Reguler (Sebulan)</h3>
              <p className="price">
                <span className="price-amount">Rp 200.000</span>
                <span className="price-period">/bulan</span>
              </p>
              <ul>
                <li>Pendampingan Rutin Latihan Gym 1 Bulan</li>
                <li>Rencana Latihan (Split Workout) Terstruktur</li>
                <li>Panduan Pola Makan Dasar (Bulking/Cutting)</li>
                <li>Monitoring Progres Berat Badan Berkala</li>
                <li>Konsultasi WhatsApp Seputar Latihan</li>
              </ul>
              <a href="#kontak" className="btn outline">
                Pilih Paket
              </a>
            </div>

            {/* Paket 3: VIP Sekali Pertemuan */}
            <div
              className="price-card reveal reveal-delay-3"
              data-price-id="vip-harian"
            >
              <div className="vip-tag">VIP Sesi</div>
              <h3>VIP (Harian)</h3>
              <p className="price">
                <span className="price-amount">Rp 60.000</span>
                <span className="price-period">/sesi</span>
              </p>
              <ul>
                <li>1 Sesi Privat Eksklusif Intensif (1-on-1)</li>
                <li>Analisis Biomekanik &amp; Koreksi Beban Bebas</li>
                <li>Spotting &amp; Bantuan Teknik Angkat Maksimal</li>
                <li>Konsultasi Nutrisi &amp; Rekomendasi Suplemen</li>
              </ul>
              <a href="#kontak" className="btn outline">
                Pilih Paket
              </a>
            </div>

            {/* Paket 4: VIP Paket Sebulan (Featured) */}
            <div
              className="price-card featured reveal reveal-delay-1"
              data-price-id="vip-bulanan"
            >
              <div className="popular-badge">Paling Lengkap &amp; Hemat</div>
              <h3>VIP (Sebulan)</h3>
              <p className="price">
                <span className="price-amount">Rp 500.000</span>
                <span className="price-period">/bulan</span>
              </p>
              <ul>
                <li>Pendampingan Penuh 1-on-1 Intensif 1 Bulan</li>
                <li>Custom Meal Plan Spesifik (Bulking / Cutting)</li>
                <li>Evaluasi Progres Mingguan &amp; Cek Body Fat</li>
                <li>Program Hypertrophy &amp; Progressive Overload Khusus</li>
                <li>Prioritas Konsultasi WhatsApp 24/7 Langsung</li>
              </ul>
              <a href="#kontak" className="btn primary">
                Daftar VIP
              </a>
            </div>

            {/* Paket 5: Diet & Tambah BB (Bulking) */}
            <div
              className="price-card reveal reveal-delay-2"
              data-price-id="bulking"
            >
              <h3>Diet &amp; Tambah BB (Bulking)</h3>
              <p className="price">
                <span className="price-amount">Rp 50.000</span>
                <span className="price-period">/sesi</span>
              </p>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "#ff7043",
                  fontWeight: 600,
                  marginTop: "-8px",
                  marginBottom: "14px",
                }}
              >
                Paket Sebulan: Rp 300.000/bulan
              </p>
              <ul>
                <li>Program Surplus Kalori &amp; Meal Plan Bulking</li>
                <li>Latihan Hypertrophy &amp; Progressive Overload</li>
                <li>Monitoring Kenaikan Berat Badan Mingguan</li>
                <li>Panduan Suplemen &amp; Recovery Otot</li>
              </ul>
              <a href="#kontak" className="btn outline">
                Pilih Program Bulking
              </a>
            </div>

            {/* Paket 6: Program Cutting */}
            <div
              className="price-card reveal reveal-delay-3"
              data-price-id="cutting"
            >
              <h3>Program Cutting</h3>
              <p className="price">
                <span className="price-amount">Rp 50.000</span>
                <span className="price-period">/sesi</span>
              </p>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "#ff7043",
                  fontWeight: 600,
                  marginTop: "-8px",
                  marginBottom: "14px",
                }}
              >
                Paket Sebulan: Rp 300.000/bulan
              </p>
              <ul>
                <li>Program Defisit Kalori &amp; Meal Plan Cutting</li>
                <li>Latihan Pembakaran Lemak &amp; Pertahankan Otot</li>
                <li>Monitoring Penurunan Berat Badan Mingguan</li>
                <li>Panduan Kardio &amp; Aktivitas Harian (NEAT)</li>
              </ul>
              <a href="#kontak" className="btn outline">
                Pilih Program Cutting
              </a>
            </div>

            {/* Paket 7: Program Kebugaran Orang Tua / Lansia */}
            <div
              className="price-card reveal reveal-delay-3"
              data-price-id="lansia"
            >
              <h3>Program Kebugaran Orang Tua / Lansia</h3>
              <p className="price">
                <span className="price-amount">Rp 50.000</span>
                <span className="price-period">/sesi</span>
              </p>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "#ff7043",
                  fontWeight: 600,
                  marginTop: "-8px",
                  marginBottom: "14px",
                }}
              >
                Paket Sebulan: Rp 300.000/bulan
              </p>
              <ul>
                <li>Latihan Beban Adaptif &amp; Aman untuk Sendi</li>
                <li>Penguatan Otot Lutut, Pinggul &amp; Punggung</li>
                <li>Latihan Keseimbangan &amp; Mobilitas Harian</li>
                <li>Pendampingan Sabar &amp; Terkontrol 1-on-1</li>
              </ul>
              <a href="#kontak" className="btn outline">
                Pilih Program Lansia
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="section-padding">
        <div className="container">
          <h2 className="section-title reveal">Pertanyaan Umum (FAQ)</h2>
          <p className="section-subtitle reveal">
            Jawaban seputar latihan gym, diet penambah berat badan, dan program
            coaching.
          </p>

          <div className="faq-accordion reveal">
            {FAQ_ITEMS.map((item, idx) => {
              const isActive = activeFaq === idx;
              return (
                <div
                  key={item.question}
                  className={`faq-item ${isActive ? "active" : ""}`}
                >
                  <button
                    type="button"
                    className="faq-question"
                    onClick={() => setActiveFaq(isActive ? null : idx)}
                  >
                    <span>{item.question}</span>
                    <span className="faq-icon">+</span>
                  </button>
                  <div className="faq-answer">
                    <p>{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kontak & Konsultasi Section */}
      <section id="kontak" className="section-padding bg-darker">
        <div className="container">
          <h2 className="section-title reveal">Konsultasi &amp; Mulai Latihan</h2>
          <p className="section-subtitle reveal">
            Punya pertanyaan seputar cara menambah berat badan, program gym, atau
            jadwal coaching? Hubungi Coach Khairul sekarang.
          </p>

          <form
            className="contact-form reveal"
            id="consultationForm"
            onSubmit={handleFormSubmit}
          >
            <input
              type="text"
              name="name"
              placeholder="Nama Lengkap Anda"
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Nomor WhatsApp (Aktif)"
              required
            />
            <select name="program_interest" defaultValue="" required>
              <option value="" disabled>
                Pilih Paket / Program yang Diinginkan
              </option>
              <option value="reguler-harian">
                Reguler - Sekali Pertemuan (Rp 20.000)
              </option>
              <option value="reguler-sebulan">
                Reguler - Paket Sebulan (Rp 200.000)
              </option>
              <option value="vip-harian">
                VIP - Sekali Pertemuan (Rp 60.000)
              </option>
              <option value="vip-sebulan">
                VIP - Paket Sebulan (Rp 500.000)
              </option>
              <option value="bulking">
                Diet &amp; Program Tambah Berat Badan (Bulking) (Rp 50.000/sesi | Rp 300.000/bulan)
              </option>
              <option value="senior-fitness">
                Program Kebugaran Orang Tua / Lansia (Rp 50.000/sesi | Rp 300.000/bulan)
              </option>
            </select>
            <textarea
              name="message"
              rows={4}
              placeholder="Ceritakan kondisi tubuh Anda saat ini (Berat badan, tinggi, kendala makan, atau tujuan fitness...)"
              required
            />
            <button type="submit" className="btn primary">
              Kirim via WhatsApp
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <p>
          &copy; 2026 Coach Khairul | Personal Trainer (PT) Gym &amp; Fitness
          Nutrition Specialist.
        </p>
        <div className="social-links">
          <a href="#" target="_blank" rel="noreferrer">
            Instagram: @khairul.fitness
          </a>
          <a
            href="https://wa.me/6283193063683?text=Halo%20Coach%20Khairul,%20saya%20ingin%20konsultasi%20program%20fitness"
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp: +62 831-9306-3683
          </a>
          <a href="#" target="_blank" rel="noreferrer">
            TikTok: @coach.khairul
          </a>
        </div>
      </footer>

      {/* Floating WhatsApp Button for Quick Mobile Access with Pulse Effect */}
      <div className="floating-wa-wrapper">
        <span className="wa-pulse-ring" />
        <a
          href="https://wa.me/6283193063683?text=Halo%20Coach%20Khairul,%20saya%20tertarik%20dengan%20program%20coaching%20gym"
          className="floating-wa"
          target="_blank"
          rel="noreferrer"
          aria-label="Hubungi WhatsApp Coach Khairul"
        >
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>
        </a>
      </div>
    </>
  );
}
