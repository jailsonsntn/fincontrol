import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Landing() {
  useEffect(() => {
    document.title = 'FinControl – Controle Financeiro Pessoal Inteligente | Gerencie Receitas, Despesas e Cartões'

    // FAQ accordion
    const questions = document.querySelectorAll<HTMLButtonElement>('.lp-faq-question')
    const handlers: Array<() => void> = []
    questions.forEach(btn => {
      const handler = () => {
        const item = btn.closest('.lp-faq-item')
        if (!item) return
        const isOpen = item.classList.contains('open')
        document.querySelectorAll('.lp-faq-item.open').forEach(el => {
          el.classList.remove('open')
          el.querySelector('.lp-faq-question')?.setAttribute('aria-expanded', 'false')
        })
        if (!isOpen) {
          item.classList.add('open')
          btn.setAttribute('aria-expanded', 'true')
        }
      }
      btn.addEventListener('click', handler)
      handlers.push(handler)
    })

    // Scroll animations
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement
          el.style.opacity = '1'
          el.style.transform = 'translateY(0)'
        }
      })
    }, { threshold: 0.1 })

    document.querySelectorAll<HTMLElement>('.lp-card').forEach(el => {
      el.style.opacity = '0'
      el.style.transform = 'translateY(24px)'
      el.style.transition = 'opacity 0.55s ease, transform 0.55s ease'
      observer.observe(el)
    })

    // Nav scroll spy
    const sections = document.querySelectorAll<HTMLElement>('section[id]')
    const navLinks = document.querySelectorAll<HTMLAnchorElement>('.lp-nav a')
    const scrollSpy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.removeAttribute('style'))
          const active = document.querySelector<HTMLElement>(`.lp-nav a[href="#${entry.target.id}"]`)
          if (active) active.style.color = '#a5b4fc'
        }
      })
    }, { rootMargin: '-40% 0px -50% 0px' })
    sections.forEach(s => scrollSpy.observe(s))

    return () => {
      questions.forEach((btn, i) => btn.removeEventListener('click', handlers[i]))
      observer.disconnect()
      scrollSpy.disconnect()
    }
  }, [])

  return (
    <>
      <style>{`
        .lp-wrap *, .lp-wrap *::before, .lp-wrap *::after { box-sizing: border-box; }
        .lp-wrap {
          font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
          color: #f0f2ff;
          min-height: 100vh;
        }
        /* ── Utilities ── */
        .lp-container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
        .lp-gradient-text {
          background: linear-gradient(135deg, #a5b4fc 0%, #c4b5fd 50%, #6ee7b7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .lp-badge {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 600;
          background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3);
          color: #a5b4fc; letter-spacing: 0.04em; text-transform: uppercase;
        }
        .lp-btn {
          display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px;
          border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer;
          text-decoration: none; transition: all 0.2s; border: none; font-family: inherit;
        }
        .lp-btn-primary {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff; box-shadow: 0 8px 32px rgba(99,102,241,0.35);
        }
        .lp-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(99,102,241,0.45); }
        .lp-btn-outline {
          background: transparent; color: #f0f2ff;
          border: 1px solid rgba(255,255,255,0.14);
        }
        .lp-btn-outline:hover { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.25); }
        .lp-card {
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px; backdrop-filter: blur(12px);
          transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
        }
        .lp-card:hover { border-color: rgba(255,255,255,0.14); transform: translateY(-3px); box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
        .lp-section-tag { text-align: center; margin-bottom: 16px; }
        .lp-section-title { font-size: clamp(28px,4vw,42px); font-weight: 800; letter-spacing: -0.02em; text-align: center; line-height: 1.2; margin-bottom: 16px; }
        .lp-section-desc { font-size: 17px; color: #7b839e; text-align: center; max-width: 580px; margin: 0 auto 60px; line-height: 1.7; }
        .lp-sep { width: 60px; height: 3px; border-radius: 2px; background: linear-gradient(90deg, #6366f1, #8b5cf6); margin: 0 auto 20px; }

        /* ── HEADER ── */
        .lp-header {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          background: rgba(7,8,15,0.75); backdrop-filter: blur(24px) saturate(180%);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .lp-header-inner {
          display: flex; align-items: center; gap: 12px;
          padding: 0 24px; height: 64px; max-width: 1200px; margin: 0 auto;
        }
        .lp-logo {
          display: flex; align-items: center; gap: 10px;
          font-size: 17px; font-weight: 800; color: #f0f2ff; text-decoration: none;
        }
        .lp-logo-icon {
          width: 34px; height: 34px; border-radius: 9px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 16px rgba(99,102,241,0.4);
        }
        .lp-nav { display: flex; align-items: center; gap: 4px; margin-left: 24px; flex: 1; }
        .lp-nav a {
          padding: 7px 14px; border-radius: 8px; font-size: 14px; font-weight: 500;
          color: #7b839e; text-decoration: none; transition: all 0.15s; white-space: nowrap;
        }
        .lp-nav a:hover { background: rgba(255,255,255,0.06); color: #f0f2ff; }
        .lp-header-cta { display: flex; align-items: center; gap: 8px; margin-left: auto; }
        @media (max-width: 768px) { .lp-nav { display: none; } }

        /* ── HERO ── */
        .lp-hero {
          padding: 140px 0 100px; position: relative; overflow: hidden;
        }
        .lp-hero::before {
          content: ''; position: absolute; top: 0; left: 50%; transform: translateX(-50%);
          width: 800px; height: 600px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(99,102,241,0.14) 0%, transparent 70%);
          pointer-events: none;
        }
        .lp-hero-content { text-align: center; position: relative; z-index: 1; }
        .lp-hero h1 {
          font-size: clamp(36px,6vw,72px); font-weight: 900; letter-spacing: -0.03em;
          line-height: 1.08; margin: 16px 0 24px;
        }
        .lp-hero-subtitle {
          font-size: clamp(16px,2.2vw,20px); color: #7b839e;
          max-width: 640px; margin: 0 auto 40px; line-height: 1.7;
        }
        .lp-hero-actions { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
        .lp-hero-stats { display: flex; align-items: center; justify-content: center; gap: 32px; margin-top: 64px; flex-wrap: wrap; }
        .lp-hero-stat { text-align: center; }
        .lp-hero-stat-value { font-size: 30px; font-weight: 800; letter-spacing: -0.02em; }
        .lp-hero-stat-label { font-size: 13px; color: #7b839e; margin-top: 3px; }
        .lp-hero-divider { width: 1px; height: 40px; background: rgba(255,255,255,0.08); }

        /* ── Dashboard Mockup ── */
        .lp-preview { margin-top: 80px; }
        .lp-preview-inner {
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px; overflow: hidden; backdrop-filter: blur(12px);
          box-shadow: 0 40px 120px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.15);
        }
        .lp-mock-topbar {
          height: 52px; background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; padding: 0 20px; gap: 12px;
        }
        .lp-mock-dot { width: 10px; height: 10px; border-radius: 50%; }
        .lp-mock-logo { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; margin-left: 4px; }
        .lp-mock-logo-icon {
          width: 24px; height: 24px; border-radius: 6px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: flex; align-items: center; justify-content: center;
        }
        .lp-mock-nav { display: flex; gap: 4px; margin-left: 16px; }
        .lp-mock-nav-item { padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 500; color: #7b839e; }
        .lp-mock-nav-item.active { background: rgba(99,102,241,0.18); color: #a5b4fc; }
        .lp-mock-body { padding: 24px; }
        .lp-mock-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 20px; }
        .lp-mock-stat-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 16px;
        }
        .lp-mock-stat-label { font-size: 10px; color: #7b839e; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; }
        .lp-mock-stat-val { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
        .lp-mock-charts { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; }
        .lp-mock-chart-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 16px; min-height: 130px; display: flex; flex-direction: column;
        }
        .lp-mock-chart-title { font-size: 11px; color: #7b839e; font-weight: 600; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.06em; }
        .lp-mock-bars { display: flex; align-items: flex-end; gap: 5px; flex: 1; }
        .lp-mock-bar { flex: 1; border-radius: 4px 4px 0 0; min-height: 10px; }
        .lp-mock-pie { display: flex; align-items: center; justify-content: center; flex: 1; }
        @media (max-width: 640px) {
          .lp-mock-stats { grid-template-columns: repeat(2,1fr); }
          .lp-mock-charts { grid-template-columns: 1fr; }
        }

        /* ── FEATURES ── */
        .lp-features { padding: 100px 0; }
        .lp-features-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; }
        @media (max-width: 900px) { .lp-features-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 560px) { .lp-features-grid { grid-template-columns: 1fr; } }
        .lp-feature-card { padding: 28px; }
        .lp-feature-icon {
          width: 52px; height: 52px; border-radius: 14px; margin-bottom: 20px;
          display: flex; align-items: center; justify-content: center;
        }
        .lp-feature-card h3 { font-size: 17px; font-weight: 700; margin-bottom: 10px; }
        .lp-feature-card p { font-size: 14px; color: #7b839e; line-height: 1.7; }

        /* ── HOW TO ── */
        .lp-how-to { padding: 100px 0; background: radial-gradient(ellipse 60% 50% at 50% 50%, rgba(99,102,241,0.07) 0%, transparent 70%); }
        .lp-steps-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; }
        @media (max-width: 900px) { .lp-steps-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 500px) { .lp-steps-grid { grid-template-columns: 1fr; } }
        .lp-step-card { padding: 28px; }
        .lp-step-num {
          font-size: 48px; font-weight: 900; letter-spacing: -0.04em; line-height: 1; margin-bottom: 14px;
          background: linear-gradient(135deg, #a5b4fc, #c4b5fd);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .lp-step-card h3 { font-size: 16px; font-weight: 700; margin-bottom: 8px; }
        .lp-step-card p { font-size: 13.5px; color: #7b839e; line-height: 1.7; }

        /* ── BENEFITS ── */
        .lp-benefits { padding: 100px 0; }
        .lp-benefits-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
        @media (max-width: 768px) { .lp-benefits-inner { grid-template-columns: 1fr; } }
        .lp-benefits-text h2 { font-size: clamp(28px,3.5vw,40px); font-weight: 800; letter-spacing: -0.02em; line-height: 1.2; margin-bottom: 20px; }
        .lp-benefits-text p { font-size: 15px; color: #7b839e; line-height: 1.8; margin-bottom: 24px; }
        .lp-benefit-list { display: flex; flex-direction: column; gap: 14px; }
        .lp-benefit-item { display: flex; align-items: flex-start; gap: 12px; }
        .lp-benefit-check {
          width: 22px; height: 22px; border-radius: 6px; flex-shrink: 0; margin-top: 1px;
          background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3);
          display: flex; align-items: center; justify-content: center; font-size: 11px; color: #10b981;
        }
        .lp-benefit-item-text h4 { font-size: 14px; font-weight: 600; margin-bottom: 2px; }
        .lp-benefit-item-text p { font-size: 13px; color: #7b839e; margin-bottom: 0; }
        .lp-benefits-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .lp-benefit-stat-card {
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px; padding: 24px; text-align: center;
        }
        .lp-benefit-stat-card .val { font-size: 36px; font-weight: 900; letter-spacing: -0.03em; margin-bottom: 4px; }
        .lp-benefit-stat-card .lbl { font-size: 13px; color: #7b839e; }

        /* ── BLOG ── */
        .lp-blog { padding: 100px 0; background: radial-gradient(ellipse 50% 40% at 80% 60%, rgba(16,185,129,0.06) 0%, transparent 60%); }
        .lp-blog-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 22px; margin-bottom: 48px; }
        @media (max-width: 900px) { .lp-blog-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 580px) { .lp-blog-grid { grid-template-columns: 1fr; } }
        .lp-blog-card { overflow: hidden; }
        .lp-blog-thumb { height: 170px; display: flex; align-items: center; justify-content: center; font-size: 48px; border-bottom: 1px solid rgba(255,255,255,0.08); }
        .lp-blog-body { padding: 22px; }
        .lp-blog-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .lp-blog-category { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 10px; border-radius: 20px; }
        .lp-blog-date { font-size: 12px; color: #7b839e; }
        .lp-blog-card h3 { font-size: 16px; font-weight: 700; line-height: 1.45; margin-bottom: 10px; }
        .lp-blog-card p { font-size: 13.5px; color: #7b839e; line-height: 1.7; margin-bottom: 16px; }
        .lp-blog-read-more { font-size: 13px; font-weight: 600; color: #a5b4fc; text-decoration: none; display: inline-flex; align-items: center; gap: 5px; transition: gap 0.2s; }
        .lp-blog-read-more:hover { gap: 9px; }
        .lp-blog-featured-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
        @media (max-width: 768px) { .lp-blog-featured-inner { grid-template-columns: 1fr; } }
        .lp-blog-feature-card { padding: 28px; }
        .lp-blog-feature-card h3 { font-size: 18px; font-weight: 700; margin: 12px 0; line-height: 1.4; }
        .lp-blog-feature-card > p { font-size: 14px; color: #7b839e; line-height: 1.8; }
        .lp-blog-tips h4 { font-size: 13px; font-weight: 700; margin: 16px 0 10px; color: #7b839e; text-transform: uppercase; letter-spacing: 0.06em; }
        .lp-blog-tip-item { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; font-size: 13.5px; color: #7b839e; }
        .lp-blog-tip-dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; margin-top: 7px; flex-shrink: 0; }

        /* ── FAQ ── */
        .lp-faq { padding: 100px 0; }
        .lp-faq-list { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
        .lp-faq-item { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; overflow: hidden; transition: border-color 0.2s; }
        .lp-faq-item:hover { border-color: rgba(255,255,255,0.14); }
        .lp-faq-question {
          width: 100%; padding: 20px 24px; background: none; border: none;
          color: #f0f2ff; text-align: left; font-size: 15px; font-weight: 600;
          cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 12px;
          font-family: inherit;
        }
        .lp-faq-chevron { transition: transform 0.2s; flex-shrink: 0; }
        .lp-faq-item.open .lp-faq-chevron { transform: rotate(180deg); }
        .lp-faq-answer { padding: 0 24px; max-height: 0; overflow: hidden; transition: max-height 0.35s ease, padding 0.2s; font-size: 14.5px; color: #7b839e; line-height: 1.75; }
        .lp-faq-item.open .lp-faq-answer { max-height: 300px; padding: 0 24px 20px; }

        /* ── CTA ── */
        .lp-cta-section { padding: 100px 0; }
        .lp-cta-inner {
          background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1));
          border: 1px solid rgba(99,102,241,0.25); border-radius: 28px;
          padding: 72px 40px; text-align: center; position: relative; overflow: hidden;
        }
        .lp-cta-inner::before {
          content: ''; position: absolute; top: -50%; left: 50%; transform: translateX(-50%);
          width: 600px; height: 400px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%);
          pointer-events: none;
        }
        .lp-cta-inner h2 { font-size: clamp(28px,4vw,46px); font-weight: 900; letter-spacing: -0.02em; margin-bottom: 16px; position: relative; }
        .lp-cta-inner > p { font-size: 17px; color: #7b839e; margin-bottom: 36px; position: relative; }
        .lp-cta-actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; position: relative; }

        /* ── FOOTER ── */
        .lp-footer { border-top: 1px solid rgba(255,255,255,0.08); padding: 56px 0 32px; }
        .lp-footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 40px; margin-bottom: 48px; }
        @media (max-width: 768px) { .lp-footer-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 480px) { .lp-footer-grid { grid-template-columns: 1fr; } }
        .lp-footer-brand p { font-size: 13px; color: #7b839e; line-height: 1.75; margin-top: 12px; max-width: 260px; }
        .lp-footer-col h4 { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #7b839e; margin-bottom: 16px; }
        .lp-footer-col a { display: block; font-size: 13.5px; color: #7b839e; text-decoration: none; margin-bottom: 10px; transition: color 0.15s; }
        .lp-footer-col a:hover { color: #f0f2ff; }
        .lp-footer-bottom { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.08); }
        .lp-footer-bottom p { font-size: 13px; color: #7b839e; }

        /* ── Animations ── */
        @keyframes lp-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes lp-fade-in-up { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
        .lp-anim { opacity:0; animation: lp-fade-in-up 0.65s ease forwards; }
        .lp-anim-d1 { animation-delay: 0.1s; }
        .lp-anim-d2 { animation-delay: 0.22s; }
        .lp-anim-d3 { animation-delay: 0.34s; }
        .lp-float { animation: lp-float 4s ease-in-out infinite; }
      `}</style>

      <div className="lp-wrap">

        {/* ── HEADER ── */}
        <header className="lp-header">
          <div className="lp-header-inner">
            <a href="#inicio" className="lp-logo" aria-label="FinControl – Início">
              <div className="lp-logo-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
              </div>
              <span>FinControl</span>
            </a>
            <nav className="lp-nav" aria-label="Navegação principal">
              <a href="#funcionalidades">Funcionalidades</a>
              <a href="#como-usar">Como Usar</a>
              <a href="#beneficios">Benefícios</a>
              <a href="#blog">Blog</a>
              <a href="#faq">FAQ</a>
            </nav>
            <div className="lp-header-cta">
              <Link to="/login" className="lp-btn lp-btn-outline" style={{ padding: '9px 18px', fontSize: 14 }}>Entrar</Link>
              <Link to="/login" className="lp-btn lp-btn-primary" style={{ padding: '9px 18px', fontSize: 14 }}>Começar grátis</Link>
            </div>
          </div>
        </header>

        <main>

          {/* ── HERO ── */}
          <section className="lp-hero" id="inicio" aria-labelledby="hero-title">
            <div className="lp-container">
              <div className="lp-hero-content">
                <div className="lp-badge lp-anim">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/></svg>
                  Controle Financeiro Pessoal
                </div>
                <h1 id="hero-title" className="lp-anim lp-anim-d1">
                  Tome o controle do<br />
                  <span className="lp-gradient-text">seu dinheiro hoje</span>
                </h1>
                <p className="lp-hero-subtitle lp-anim lp-anim-d2">
                  O <strong>FinControl</strong> é o aplicativo web gratuito que reúne todas as ferramentas que você precisa para organizar receitas, despesas, cartões de crédito e gerar relatórios financeiros detalhados <em>em um único painel intuitivo</em>.
                </p>
                <div className="lp-hero-actions lp-anim lp-anim-d3">
                  <Link to="/login" className="lp-btn lp-btn-primary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
                    Criar conta grátis
                  </Link>
                  <a href="#funcionalidades" className="lp-btn lp-btn-outline">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                    Ver funcionalidades
                  </a>
                </div>

                <div className="lp-hero-stats lp-anim lp-anim-d3">
                  <div className="lp-hero-stat"><div className="lp-hero-stat-value lp-gradient-text">1.200+</div><div className="lp-hero-stat-label">Usuários ativos</div></div>
                  <div className="lp-hero-divider" />
                  <div className="lp-hero-stat"><div className="lp-hero-stat-value lp-gradient-text">100%</div><div className="lp-hero-stat-label">Gratuito</div></div>
                  <div className="lp-hero-divider" />
                  <div className="lp-hero-stat"><div className="lp-hero-stat-value lp-gradient-text">4.9★</div><div className="lp-hero-stat-label">Avaliação dos usuários</div></div>
                  <div className="lp-hero-divider" />
                  <div className="lp-hero-stat"><div className="lp-hero-stat-value lp-gradient-text">5</div><div className="lp-hero-stat-label">Módulos integrados</div></div>
                </div>

                {/* Dashboard mockup */}
                <div className="lp-preview lp-float">
                  <div className="lp-preview-inner">
                    <div className="lp-mock-topbar">
                      <div className="lp-mock-dot" style={{ background: '#f43f5e' }} />
                      <div className="lp-mock-dot" style={{ background: '#f59e0b' }} />
                      <div className="lp-mock-dot" style={{ background: '#10b981' }} />
                      <div className="lp-mock-logo">
                        <div className="lp-mock-logo-icon">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/></svg>
                        </div>
                        <span>FinControl</span>
                      </div>
                      <div className="lp-mock-nav">
                        <div className="lp-mock-nav-item active">Dashboard</div>
                        <div className="lp-mock-nav-item">Transações</div>
                        <div className="lp-mock-nav-item">Cartões</div>
                        <div className="lp-mock-nav-item">Relatórios</div>
                      </div>
                    </div>
                    <div className="lp-mock-body">
                      <div className="lp-mock-stats">
                        <div className="lp-mock-stat-card"><div className="lp-mock-stat-label">Saldo do mês</div><div className="lp-mock-stat-val" style={{ color: '#10b981' }}>R$ 1.840</div></div>
                        <div className="lp-mock-stat-card"><div className="lp-mock-stat-label">Receitas</div><div className="lp-mock-stat-val" style={{ color: '#10b981' }}>R$ 5.200</div></div>
                        <div className="lp-mock-stat-card"><div className="lp-mock-stat-label">Despesas</div><div className="lp-mock-stat-val" style={{ color: '#f43f5e' }}>R$ 3.360</div></div>
                        <div className="lp-mock-stat-card"><div className="lp-mock-stat-label">Cartão crédito</div><div className="lp-mock-stat-val" style={{ color: '#f59e0b' }}>R$ 890</div></div>
                      </div>
                      <div className="lp-mock-charts">
                        <div className="lp-mock-chart-card">
                          <div className="lp-mock-chart-title">Receitas vs Despesas – últimos 6 meses</div>
                          <div className="lp-mock-bars">
                            {[55,40,70,50,85,60,90,65,75,55,95,70].map((h, i) => (
                              <div key={i} className="lp-mock-bar" style={{ height: `${h}%`, background: i % 2 === 0 ? 'rgba(16,185,129,0.6)' : 'rgba(244,63,94,0.6)' }} />
                            ))}
                          </div>
                        </div>
                        <div className="lp-mock-chart-card">
                          <div className="lp-mock-chart-title">Por categoria</div>
                          <div className="lp-mock-pie">
                            <svg width="90" height="90" viewBox="0 0 36 36">
                              <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6366f1" strokeWidth="4" strokeDasharray="35 65" strokeDashoffset="25" transform="rotate(-90 18 18)" />
                              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="25 75" strokeDashoffset="-10" transform="rotate(-90 18 18)" />
                              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="20 80" strokeDashoffset="-35" transform="rotate(-90 18 18)" />
                              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f43f5e" strokeWidth="4" strokeDasharray="20 80" strokeDashoffset="-55" transform="rotate(-90 18 18)" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ── FEATURES ── */}
          <section className="lp-features" id="funcionalidades" aria-labelledby="features-title">
            <div className="lp-container">
              <div className="lp-section-tag"><span className="lp-badge">Funcionalidades</span></div>
              <h2 className="lp-section-title" id="features-title">Tudo o que você precisa para organizar<br /><span className="lp-gradient-text">suas finanças pessoais</span></h2>
              <p className="lp-section-desc">Cinco módulos completamente integrados que cobrem 100% da sua gestão financeira pessoal.</p>
              <div className="lp-features-grid">
                {[
                  { icon: '🗂️', color: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.25)', title: 'Dashboard Inteligente', desc: 'Painel completo com resumo do mês, saldo geral, evolução de receitas e despesas nos últimos 6 meses e gráfico de pizza por categoria. Tudo em tempo real.' },
                  { icon: '💸', color: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', title: 'Controle de Transações', desc: 'Registre receitas e despesas com data, categoria e descrição. Filtre por mês, busque qualquer lançamento e mantenha o histórico sempre organizado.' },
                  { icon: '💳', color: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', title: 'Cartões de Crédito', desc: 'Gerencie múltiplos cartões. Cadastre compras à vista ou parceladas e o FinControl calcula automaticamente o impacto de cada parcela no orçamento de cada mês.' },
                  { icon: '🏷️', color: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.25)', title: 'Categorias Personalizadas', desc: 'Crie e personalize categorias com ícones e cores. Classifique cada gasto e receita para uma visão clara de para onde seu dinheiro está indo.' },
                  { icon: '📊', color: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.25)', title: 'Relatórios Avançados', desc: 'Visualize gráficos detalhados: comparativo mensal, evolução de categorias, análise de gastos com cartão e tendências ao longo do ano.' },
                  { icon: '🔒', color: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', title: 'Dados Seguros na Nuvem', desc: 'Seus dados ficam sincronizados e protegidos no Supabase com autenticação segura. Acesse de qualquer dispositivo, a qualquer hora.' },
                ].map((f, i) => (
                  <article className="lp-card lp-feature-card" key={i}>
                    <div className="lp-feature-icon" style={{ background: f.color, border: `1px solid ${f.border}` }}>
                      <span style={{ fontSize: 22 }}>{f.icon}</span>
                    </div>
                    <h3>{f.title}</h3>
                    <p>{f.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* ── HOW TO USE ── */}
          <section className="lp-how-to" id="como-usar" aria-labelledby="howto-title">
            <div className="lp-container">
              <div className="lp-section-tag"><span className="lp-badge">Passo a passo</span></div>
              <h2 className="lp-section-title" id="howto-title">Como usar o <span className="lp-gradient-text">FinControl</span></h2>
              <p className="lp-section-desc">Comece a controlar suas finanças em menos de 5 minutos. Sem configurações complexas.</p>
              <div className="lp-steps-grid">
                {[
                  { n: '01', title: 'Crie sua conta grátis', desc: 'Acesse o FinControl e cadastre-se com seu e-mail. Nenhum cartão de crédito exigido. Sua conta é criada em segundos.' },
                  { n: '02', title: 'Configure suas categorias', desc: 'Crie categorias personalizadas para receitas e despesas como Alimentação, Transporte, Salário, Freelance, etc.' },
                  { n: '03', title: 'Cadastre transações e cartões', desc: 'Lance suas receitas e despesas. Adicione seus cartões de crédito e registre compras parceladas com facilidade.' },
                  { n: '04', title: 'Analise seus relatórios', desc: 'Acompanhe o Dashboard diariamente e consulte os Relatórios para entender seus padrões de gasto e planejar melhor.' },
                ].map((s, i) => (
                  <article className="lp-card lp-step-card" key={i}>
                    <div className="lp-step-num">{s.n}</div>
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* ── BENEFITS ── */}
          <section className="lp-benefits" id="beneficios" aria-labelledby="benefits-title">
            <div className="lp-container">
              <div className="lp-benefits-inner">
                <div className="lp-benefits-text">
                  <div style={{ marginBottom: 16 }}><span className="lp-badge">Por que escolher</span></div>
                  <h2 id="benefits-title">Por que usar o FinControl para controlar suas finanças pessoais?</h2>
                  <p>Diferente de planilhas complicadas ou apps pagos, o FinControl foi construído com foco total na experiência do usuário e na inteligência dos dados.</p>
                  <div className="lp-benefit-list">
                    {[
                      { title: 'Visão 360° das suas finanças', desc: 'Receitas, despesas manuais e cartões integrados em um único saldo consolidado.' },
                      { title: 'Controle de parcelamentos inteligente', desc: 'Distribui automaticamente cada parcela no mês correto do seu orçamento.' },
                      { title: 'Design moderno e fácil de usar', desc: 'Interface limpa, responsiva e que funciona em qualquer dispositivo.' },
                      { title: '100% gratuito, sem anúncios', desc: 'Nenhum custo, nenhuma propaganda. Só você e o controle do seu dinheiro.' },
                    ].map((b, i) => (
                      <div className="lp-benefit-item" key={i}>
                        <div className="lp-benefit-check">✓</div>
                        <div className="lp-benefit-item-text">
                          <h4>{b.title}</h4>
                          <p>{b.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lp-benefits-stats">
                  {[
                    { val: '5min', color: 'linear-gradient(135deg,#a5b4fc,#6366f1)', lbl: 'Para começar do zero' },
                    { val: 'R$ 0', color: 'linear-gradient(135deg,#6ee7b7,#10b981)', lbl: 'Custo mensal, para sempre' },
                    { val: '∞', color: 'linear-gradient(135deg,#fcd34d,#f59e0b)', lbl: 'Transações e categorias' },
                    { val: '4.9★', color: 'linear-gradient(135deg,#fda4af,#f43f5e)', lbl: 'Satisfação dos usuários' },
                  ].map((s, i) => (
                    <div className="lp-benefit-stat-card lp-card" key={i}>
                      <div className="val" style={{ background: s.color, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.val}</div>
                      <div className="lbl">{s.lbl}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── BLOG ── */}
          <section className="lp-blog" id="blog" aria-labelledby="blog-title">
            <div className="lp-container">
              <div className="lp-section-tag"><span className="lp-badge">Blog & Dicas</span></div>
              <h2 className="lp-section-title" id="blog-title">Aprenda a <span className="lp-gradient-text">gerir melhor seu dinheiro</span></h2>
              <p className="lp-section-desc">Conteúdo prático sobre gestão financeira pessoal, educação financeira e dicas para alcançar a liberdade financeira mais rápido.</p>

              <div className="lp-blog-grid">
                {[
                  { thumb: '💰', catColor: 'rgba(99,102,241,0.15)', catText: '#a5b4fc', catBorder: 'rgba(99,102,241,0.3)', cat: 'Orçamento', date: 'Fev 2026', title: 'Como criar um orçamento pessoal eficiente do zero', desc: 'Descubra o método 50/30/20: 50% para necessidades, 30% para desejos e 20% para investimentos e reservas de emergência.', bg: 'linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.15))' },
                  { thumb: '💳', catColor: 'rgba(245,158,11,0.15)', catText: '#fcd34d', catBorder: 'rgba(245,158,11,0.3)', cat: 'Cartão', date: 'Fev 2026', title: '5 estratégias para controlar os gastos no cartão de crédito', desc: 'Como usar o limite a seu favor, evitar juros e manter o controle dos parcelamentos sem surpresas na fatura.', bg: 'linear-gradient(135deg,rgba(245,158,11,0.15),rgba(234,88,12,0.1))' },
                  { thumb: '📊', catColor: 'rgba(16,185,129,0.15)', catText: '#6ee7b7', catBorder: 'rgba(16,185,129,0.3)', cat: 'Relatórios', date: 'Jan 2026', title: 'Por que monitorar suas finanças mensalmente muda tudo', desc: 'Pessoas que acompanham suas finanças mensalmente economizam até 3x mais. Entenda como revisar gastos transforma seu comportamento.', bg: 'linear-gradient(135deg,rgba(16,185,129,0.15),rgba(5,150,105,0.1))' },
                  { thumb: '🎯', catColor: 'rgba(244,63,94,0.15)', catText: '#fda4af', catBorder: 'rgba(244,63,94,0.3)', cat: 'Metas', date: 'Jan 2026', title: 'Como definir metas financeiras realistas e alcançá-las', desc: 'Metas SMART aplicadas às finanças: objetivos específicos, mensuráveis e com prazo para viagem, emergência ou investimento.', bg: 'linear-gradient(135deg,rgba(244,63,94,0.15),rgba(219,39,119,0.1))' },
                  { thumb: '🏷️', catColor: 'rgba(139,92,246,0.15)', catText: '#c4b5fd', catBorder: 'rgba(139,92,246,0.3)', cat: 'Organização', date: 'Dez 2025', title: 'Como usar categorias financeiras para identificar gastos desnecessários', desc: 'Ao categorizar cada gasto, você enxerga padrões invisíveis: o café diário que custa R$ 180/mês, as assinaturas esquecidas e muito mais.', bg: 'linear-gradient(135deg,rgba(139,92,246,0.15),rgba(124,58,237,0.1))' },
                  { thumb: '📈', catColor: 'rgba(16,185,129,0.15)', catText: '#6ee7b7', catBorder: 'rgba(16,185,129,0.3)', cat: 'Investimento', date: 'Dez 2025', title: 'Investir ou quitar dívidas? A regra matemática para decidir', desc: 'Quando vale a pena quitar uma dívida antes de investir? A resposta está na comparação entre juros da dívida e rentabilidade.', bg: 'linear-gradient(135deg,rgba(16,185,129,0.15),rgba(6,182,212,0.1))' },
                ].map((post, i) => (
                  <article className="lp-card lp-blog-card" key={i} itemScope itemType="https://schema.org/Article">
                    <div className="lp-blog-thumb" style={{ background: post.bg }}>{post.thumb}</div>
                    <div className="lp-blog-body">
                      <div className="lp-blog-meta">
                        <span className="lp-blog-category" style={{ background: post.catColor, color: post.catText, border: `1px solid ${post.catBorder}` }}>{post.cat}</span>
                        <span className="lp-blog-date">{post.date}</span>
                      </div>
                      <h3 itemProp="headline">{post.title}</h3>
                      <p itemProp="description">{post.desc}</p>
                      <a href="#blog" className="lp-blog-read-more">Ler artigo <span>→</span></a>
                    </div>
                  </article>
                ))}
              </div>

              {/* Featured articles */}
              <div className="lp-blog-featured-inner">
                <article className="lp-card lp-blog-feature-card" itemScope itemType="https://schema.org/Article">
                  <span className="lp-badge">Guia Completo</span>
                  <h3 itemProp="headline">10 erros mais comuns na gestão financeira pessoal (e como evitá-los)</h3>
                  <p itemProp="description">A maioria das pessoas comete os mesmos erros financeiros sem perceber. Identificar esses padrões é o primeiro passo para construir uma vida financeira saudável.</p>
                  <div className="lp-blog-tips">
                    <h4>Os erros mais frequentes:</h4>
                    {['Não ter uma reserva de emergência (ao menos 3 meses de despesas)', 'Pagar apenas o mínimo da fatura do cartão de crédito', 'Não registrar lançamentos pequenos — eles acumulam', 'Confundir renda bruta com renda disponível para gastar', 'Não revisar assinaturas e gastos recorrentes mensalmente'].map((tip, i) => (
                      <div className="lp-blog-tip-item" key={i}><div className="lp-blog-tip-dot" /><span>{tip}</span></div>
                    ))}
                  </div>
                </article>
                <article className="lp-card lp-blog-feature-card" itemScope itemType="https://schema.org/Article">
                  <span className="lp-badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#6ee7b7', borderColor: 'rgba(16,185,129,0.3)' }}>Educação Financeira</span>
                  <h3 itemProp="headline">Glossário financeiro: termos que todo brasileiro precisa conhecer</h3>
                  <p itemProp="description">Entender o vocabulário das finanças pessoais é fundamental para tomar melhores decisões. Confira os principais termos com explicações simples.</p>
                  <div className="lp-blog-tips">
                    <h4>Termos essenciais:</h4>
                    {[
                      { term: 'Fluxo de caixa:', def: 'diferença entre receitas e despesas em um período' },
                      { term: 'Reserva de emergência:', def: 'valor guardado para imprevistos (3–6 meses de gastos)' },
                      { term: 'Inflação:', def: 'aumento geral dos preços que corrói seu poder de compra' },
                      { term: 'Juros compostos:', def: 'juros sobre juros — funciona para investimento e dívida' },
                      { term: 'Liquidez:', def: 'facilidade de converter um ativo em dinheiro rapidamente' },
                    ].map((item, i) => (
                      <div className="lp-blog-tip-item" key={i}>
                        <div className="lp-blog-tip-dot" style={{ background: '#6366f1' }} />
                        <span><strong style={{ color: '#f0f2ff' }}>{item.term}</strong> {item.def}</span>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* ── FAQ ── */}
          <section className="lp-faq" id="faq" aria-labelledby="faq-title">
            <div className="lp-container">
              <div className="lp-section-tag"><span className="lp-badge">Dúvidas frequentes</span></div>
              <h2 className="lp-section-title" id="faq-title">Perguntas <span className="lp-gradient-text">frequentes</span></h2>
              <p className="lp-section-desc">Tudo o que você precisa saber antes de começar a usar o FinControl.</p>
              <div className="lp-faq-list">
                {[
                  { q: 'O FinControl é realmente gratuito?', a: 'Sim, o FinControl é 100% gratuito. Basta criar sua conta com e-mail e senha e você já tem acesso ilimitado a todas as funcionalidades: Dashboard, Transações, Cartões, Categorias e Relatórios. Sem planos pagos, sem limitações ocultas.' },
                  { q: 'Como funciona o controle de cartão de crédito com parcelas?', a: 'Você cadastra seus cartões e registra as compras informando o valor total e o número de parcelas. O FinControl divide automaticamente o gasto e o distribui no orçamento de cada mês correspondente, como uma "agenda de cobranças". Nunca mais seja surpreendido pela fatura.' },
                  { q: 'Meus dados financeiros ficam seguros?', a: 'Absolutamente. O FinControl utiliza o Supabase com autenticação segura via JWT, criptografia em trânsito (HTTPS) e políticas de Row Level Security (RLS). Cada usuário acessa apenas seus próprios dados.' },
                  { q: 'Preciso instalar algum aplicativo?', a: 'Não! O FinControl é um aplicativo web que funciona diretamente no navegador. Acesse pelo computador, smartphone ou tablet sem precisar baixar nada. A interface é totalmente responsiva.' },
                  { q: 'Posso ter mais de um cartão de crédito cadastrado?', a: 'Sim! Você pode cadastrar quantos cartões quiser. Cada cartão tem seu próprio limite, bandeira e cor personalizada. O Dashboard consolida o gasto total de todos os cartões no resumo do mês.' },
                  { q: 'Como funciona o cálculo de saldo geral?', a: 'O saldo geral considera todas as receitas e despesas manuais, menos o valor total de todas as compras de cartão realizadas. Isso te dá uma visão precisa do seu patrimônio líquido acumulado.' },
                ].map((item, i) => (
                  <div className="lp-faq-item" key={i}>
                    <button className="lp-faq-question" aria-expanded="false">
                      {item.q}
                      <svg className="lp-faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>
                    </button>
                    <div className="lp-faq-answer"><p>{item.a}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── CTA ── */}
          <section className="lp-cta-section" aria-labelledby="cta-title">
            <div className="lp-container">
              <div className="lp-cta-inner">
                <h2 id="cta-title">Pronto para assumir o controle<br /><span className="lp-gradient-text">das suas finanças?</span></h2>
                <p>Junte-se a mais de 1.200 pessoas que já usam o FinControl para transformar sua relação com o dinheiro. É grátis, sempre.</p>
                <div className="lp-cta-actions">
                  <Link to="/login" className="lp-btn lp-btn-primary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
                    Criar conta gratuitamente
                  </Link>
                  <a href="#funcionalidades" className="lp-btn lp-btn-outline">Conhecer funcionalidades</a>
                </div>
              </div>
            </div>
          </section>

        </main>

        {/* ── FOOTER ── */}
        <footer className="lp-footer" aria-label="Rodapé">
          <div className="lp-container">
            <div className="lp-footer-grid">
              <div className="lp-footer-brand">
                <a href="#inicio" className="lp-logo" style={{ textDecoration: 'none' }}>
                  <div className="lp-logo-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
                  </div>
                  <span>FinControl</span>
                </a>
                <p>Controle financeiro pessoal inteligente. Organize receitas, despesas e cartões de crédito em um único painel bonito e intuitivo.</p>
              </div>
              <div className="lp-footer-col">
                <h4>Produto</h4>
                <a href="#funcionalidades">Funcionalidades</a>
                <a href="#como-usar">Como usar</a>
                <a href="#beneficios">Benefícios</a>
                <Link to="/login">Acessar app</Link>
              </div>
              <div className="lp-footer-col">
                <h4>Blog</h4>
                <a href="#blog">Gestão de orçamento</a>
                <a href="#blog">Controle de cartões</a>
                <a href="#blog">Educação financeira</a>
                <a href="#blog">Dicas de economia</a>
              </div>
              <div className="lp-footer-col">
                <h4>Suporte</h4>
                <a href="#faq">Perguntas frequentes</a>
                <a href="#como-usar">Guia de início</a>
                <Link to="/login">Entrar na conta</Link>
              </div>
            </div>
            <div className="lp-footer-bottom">
              <p>© 2026 FinControl. Todos os direitos reservados.</p>
              <p style={{ fontSize: 12, color: '#7b839e' }}>Controle financeiro pessoal · Gestão de despesas · Cartões de crédito</p>
            </div>
          </div>
        </footer>

      </div>
    </>
  )
}
