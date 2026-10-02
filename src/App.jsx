import { useState, useEffect, useRef, createContext, useContext } from "react";
import { profile, projects, shots } from "./data/profile";
import PixelScene from "./components/PixelScene";
import ErrorBoundary from "./components/ErrorBoundary";
import DecryptedText from "./components/reactbits/DecryptedText";
import GlitchText from "./components/reactbits/GlitchText";
import PixelCard from "./components/reactbits/PixelCard";
import ClickSpark from "./components/reactbits/ClickSpark";
import AnimatedContent from "./components/reactbits/AnimatedContent";
import AcidSquares from "./components/reactbits/AcidSquares";

const MotionContext = createContext(true);
const base = import.meta.env.BASE_URL;
const nav = [
  ["about", "关于"],
  ["projects", "作品"],
  ["shots", "摄影"],
  ["strengths", "技能"],
];
function Reveal({ children, className = "", delay = 0 }) {
  const motion = useContext(MotionContext);
  return motion ? (
    <AnimatedContent
      distance={35}
      duration={0.7}
      delay={delay}
      className={className}
      data-effect="AnimatedContent"
    >
      {children}
    </AnimatedContent>
  ) : (
    <div className={className}>{children}</div>
  );
}
function Decode({ text, className = "" }) {
  const motion = useContext(MotionContext);
  return motion ? (
    <span className="decode-wrapper">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <DecryptedText
          text={text}
          animateOn="view"
          speed={35}
          maxIterations={12}
          className={className}
          encryptedClassName="cipher"
          parentClassName="decoded"
        />
      </span>
    </span>
  ) : (
    <span className={className}>{text}</span>
  );
}
function SectionHead({ no, code, title, children }) {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow">
          <span>{no}</span> / {code}
        </p>
        <h2>
          {title}
          <span className="accent">.</span>
        </h2>
      </div>
      {children && <p className="section-note">{children}</p>}
    </div>
  );
}
function useMotionPreference() {
  const [motion, setMotion] = useState(() => {
    try {
      const saved = localStorage.getItem("px-motion");
      return saved === null
        ? !matchMedia("(prefers-reduced-motion: reduce)").matches
        : saved === "on";
    } catch {
      return !matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.motion = motion ? "on" : "off";
  }, [motion]);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      try {
        if (localStorage.getItem("px-motion") === null)
          setMotion(!query.matches);
      } catch {
        setMotion(!query.matches);
      }
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const toggle = () =>
    setMotion((value) => {
      try {
        localStorage.setItem("px-motion", value ? "off" : "on");
      } catch {}
      return !value;
    });
  return [motion, toggle];
}
function Navbar({ motion, toggle }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="Pxander 首页">
        <span className="pixel-logo">P</span>PXANDER
        <span className="logo-dot">_</span>
      </a>
      <nav
        aria-label="主导航"
        className={open ? "nav-links is-open" : "nav-links"}
        id="navigation"
      >
        {nav.map(([id, name], i) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            <small>0{i + 1}</small>
            {name}
          </a>
        ))}
        <a
          href="#contact"
          className="mobile-contact"
          onClick={() => setOpen(false)}
        >
          联系我 ↗
        </a>
      </nav>
      <div className="nav-actions">
        <button
          className="motion-toggle"
          onClick={toggle}
          aria-label={motion ? "关闭动效" : "开启动效"}
          title={motion ? "关闭动效" : "开启动效"}
        >
          <span
            className={motion ? "motion-indicator on" : "motion-indicator"}
          />
          <span className="motion-label">FX {motion ? "ON" : "OFF"}</span>
        </button>
        <a className="nav-contact" href="#contact">
          LET’S TALK <span>↗</span>
        </a>
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? "关闭导航" : "打开导航"}
          onClick={() => setOpen(!open)}
        >
          {open ? "×" : "☰"}
        </button>
      </div>
    </header>
  );
}
function Hero() {
  const motion = useContext(MotionContext);
  const content = (
    <section id="home" className="hero">
      <div className="hero-topline">
        <span>
          <i className="status-dot" /> SYSTEM ONLINE
        </span>
        <span>
          NINGBO, CN <span className="muted">//</span> EST. 2024
        </span>
      </div>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">HELLO, WORLD. I’M</p>
          <h1 aria-label="Pxander 蒋沪昇">
            {motion ? (
              <GlitchText speed={3.8} enableOnHover className="hero-name">
                PXANDER
              </GlitchText>
            ) : (
              <span className="hero-name">PXANDER</span>
            )}
          </h1>
          <h2>
            从车间，
            <br />到<span>数字世界</span>。
          </h2>
          <p className="hero-description">
            我是蒋沪昇。探索机械、AI 与设计的交汇处，
            <br className="desktop-br" />
            把脑海里的好想法，做成真实的东西。
          </p>
          <div className="hero-buttons">
            <a className="button primary" href="#projects">
              探索我的作品 <span>↘</span>
            </a>
            <a className="button secondary" href="#about">
              认识我 <span>+</span>
            </a>
          </div>
          <div className="hero-caption">
            <span className="crosshair">+</span>
            <Decode text="THINK IT. BUILD IT. MAKE IT REAL." />
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-toolbar">
            <span>
              <i /> <i /> <i />
            </span>
            <span>CREATIVE_ENGINE.EXE</span>
            <span>[_]</span>
          </div>
          <div className="city-stage">
            <div
              className="acid-layer"
              data-effect="AcidSquares"
              aria-hidden="true"
            >
              {motion && (
                <ErrorBoundary fallback={<div className="static-grid" />}>
                  <AcidSquares
                    color1="#091c15"
                    color2="#387750"
                    color3="#b6ff6a"
                    speed={0.18}
                    detail="low"
                    exposure={4200}
                    opacity={0.55}
                    grain={false}
                    mouseInteraction
                    brightness={0.75}
                  />
                </ErrorBoundary>
              )}
            </div>
            <div className="visual-coordinate">
              WORLD_001
              <br />
              <span>22:08 / CREATIVE MODE</span>
            </div>
            <PixelScene />
            <div className="city-tag">↗ IDEAS UNDER CONSTRUCTION</div>
            <span className="stage-corner c1" />
            <span className="stage-corner c2" />
          </div>
          <div className="visual-bottom">
            <span>
              <span className="status-dot" /> RENDERING POSSIBILITIES
            </span>
            <span className="bar-code">▌▍▎▌▌▍▎▍▌</span>
          </div>
        </div>
      </div>
      <div className="hero-footer">
        <div>
          <small>01 / THE FOUNDATION</small>
          <span>
            机械数控 <b>↗</b>
          </span>
        </div>
        <div>
          <small>02 / THE EXPLORATION</small>
          <span>
            AI × 数字创作 <b>↗</b>
          </span>
        </div>
        <div>
          <small>03 / THE PERSPECTIVE</small>
          <span>
            摄影与视觉 <b>↗</b>
          </span>
        </div>
        <a href="#about" className="scroll-link">
          SCROLL TO EXPLORE <span>↓</span>
        </a>
      </div>
    </section>
  );
  return motion ? (
    <div data-effect="ClickSpark">
      <ClickSpark
        sparkColor="#b6ff6a"
        sparkCount={6}
        sparkRadius={25}
        duration={450}
      >
        {content}
      </ClickSpark>
    </div>
  ) : (
    content
  );
}
function About() {
  return (
    <section id="about" className="section about-section">
      <Reveal>
        <SectionHead no="01" code="PLAYER PROFILE" title="不止一种身份">
          机械是起点，探索没有边界。
        </SectionHead>
      </Reveal>
      <div className="about-grid">
        <Reveal className="profile-card">
          <div className="profile-top">
            <span>PLAYER_001</span>
            <span className="tag-green">CREATOR</span>
          </div>
          <div className="avatar-frame">
            <img
              src={`${base}photos/avatar.png`}
              alt="蒋沪昇的头像"
              loading="lazy"
            />
            <div className="avatar-cross">+</div>
            <span className="avatar-label">PXANDER / 蒋沪昇</span>
          </div>
          <div className="profile-bottom">
            <span>
              <i className="status-dot" /> 宁波 · 中国
            </span>
            <span>LV. EXPLORING</span>
          </div>
        </Reveal>
        <Reveal className="about-copy" delay={0.12}>
          <p className="big-bio">
            把<span>车间和代码</span>缝在一起。
            <br />用 AI，让动手做的速度
            <br />
            再快一点。
          </p>
          <p className="body-copy">
            {profile.aboutParagraphs[0]}
            {profile.aboutParagraphs[2]}
          </p>
          <div className="bio-tags">
            <span>机械数控专业</span>
            <span>2024 — 2027</span>
            <span>Vibe Coding</span>
          </div>
          <div className="profile-facts">
            <div>
              <small>EDUCATION</small>
              <p>宁波大学附属北仑职业技术高级中学</p>
            </div>
            <div>
              <small>NEXT CHAPTER</small>
              <p>产品设计 / AI + 智能制造</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Projects({ onOpen }) {
  return (
    <section id="projects" className="section projects-section">
      <Reveal>
        <SectionHead no="02" code="SELECTED WORK / 2026" title="想法，正在运行">
          从一个小工具，到一个聊天品牌。
          <br />
          每个作品都是一次动手探索。
        </SectionHead>
      </Reveal>
      <div className="project-grid">
        {projects.map((project, i) => (
          <Reveal key={project.id} delay={i * 0.12}>
            <article className={`project-card project-${i}`}>
              <div className="project-image">
                <img
                  src={project.cover}
                  alt={
                    i === 0
                      ? "DeepSeek 余额小组件实际界面"
                      : "砖墙与光影摄影作品"
                  }
                  loading="lazy"
                />
                <div className="project-image-label">
                  <span>PROJECT_0{i + 1}</span>
                  <span>{i === 0 ? "APPLICATION" : "PHOTOGRAPHY"}</span>
                </div>
                <button
                  className="project-open"
                  aria-label={i === 0 ? "查看 DeepSeek 项目" : "查看摄影项目"}
                  onClick={() => onOpen(project)}
                >
                  <span>↗</span>
                </button>
              </div>
              <div className="project-info">
                <p className="eyebrow">{project.tag}</p>
                <h3>
                  {i === 0 ? "让数据，停留在桌面。" : "在平凡里，收集光。"}
                </h3>
                <p>{project.title}</p>
                <div className="project-meta">
                  <span>{project.tags.join(" / ")}</span>
                  <button onClick={() => onOpen(project)}>
                    查看项目 <span>↗</span>
                  </button>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
        <Reveal className="jexa-project-wrap">
          <a
            className="jexa-project"
            href="https://0811-git.github.io/jexa-website/"
            target="_blank"
            rel="noreferrer"
            aria-label="打开 jexa 网站"
          >
            <div className="jexa-project-copy">
              <p className="eyebrow">PROJECT_03 / MOBILE CHAT CONCEPT</p>
              <div className="jexa-brand">
                <img src={`${base}jexa-icon.svg`} alt="" loading="lazy" />
                <span>jexa.</span>
                <span className="jexa-status">WEBSITE ONLINE</span>
              </div>
              <h3>一条消息，拉近距离。</h3>
              <p>
                我的手机聊天软件品牌与官网设计。
                <br />
                用更简单的界面，让对话自然发生。
              </p>
              <span className="jexa-project-cta">
                打开 jexa 网站 <span>↗</span>
              </span>
            </div>
            <div className="jexa-mini-scene" aria-hidden="true">
              <span className="jexa-float-label">HELLO, CONNECTION.</span>
              <div className="jexa-mini-phone">
                <div className="jexa-island" />
                <div className="jexa-phone-top">
                  <span>9:41</span>
                  <span>▰ ▰</span>
                </div>
                <div className="jexa-phone-header">
                  <span>‹</span>
                  <img src={`${base}jexa-icon.svg`} alt="" loading="lazy" />
                  <span>
                    好想法俱乐部<small>让沟通回归自然</small>
                  </span>
                </div>
                <div className="jexa-chat">
                  <small>今天 · 对话自然发生</small>
                  <span>有个新想法，想和你聊聊 ✨</span>
                  <span>好巧，我也正想找你！</span>
                  <span>一起把它做出来？</span>
                  <span>走，开始吧。↗</span>
                </div>
                <div className="jexa-phone-input">
                  <span>＋</span>说点什么…<b>↑</b>
                </div>
                <div className="jexa-home-indicator" />
              </div>
              <span className="jexa-corner-mark">JEXA / CONNECTED</span>
            </div>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
function Photography({ onOpen }) {
  return (
    <section id="shots" className="section shots-section">
      <Reveal>
        <SectionHead no="03" code="THROUGH MY LENS" title="现实世界的像素">
          NIKON D90 / LIGHTROOM
          <br />
          把路过的瞬间，留在这里。
        </SectionHead>
      </Reveal>
      <div className="photo-grid">
        {shots.map((shot, i) => (
          <Reveal
            key={shot.src}
            className={`photo-cell shot-${i}`}
            delay={(i % 3) * 0.06}
          >
            <button
              className="photo-button"
              onClick={() => onOpen(i)}
              aria-label={`查看照片：${shot.alt}`}
            >
              <img src={shot.src} alt={shot.alt} loading="lazy" />
              <span className="photo-overlay">
                <span>
                  <small>FRAME_0{i + 1}</small>
                  {shot.alt}
                </span>
                <b>＋</b>
              </span>
            </button>
          </Reveal>
        ))}
      </div>
      <div className="film-footer">
        <span>9 FRAMES / NO PERFECT MOMENTS, JUST REAL ONES.</span>
        <span className="film-mark">＋ ＋ ＋</span>
      </div>
    </section>
  );
}
function Strengths() {
  const motion = useContext(MotionContext);
  return (
    <section id="strengths" className="section strengths-section">
      <Reveal>
        <SectionHead no="04" code="SKILL INVENTORY" title="我的工具与能力">
          持续学习，持续升级。
        </SectionHead>
      </Reveal>
      <div className="skill-grid">
        {profile.strengths.map((skill, i) => {
          const content = (
            <div className="skill-content">
              <div className="skill-top">
                <span>MODULE_{skill.no}</span>
                <span className="skill-icon">{["⌘", "✳", "▧", "◈"][i]}</span>
              </div>
              <h3>{skill.title}</h3>
              <p>{skill.desc}</p>
              <div className="skill-tags">
                {skill.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className="module-status">
                <span className="status-dot" /> ALWAYS LEARNING <span>↗</span>
              </div>
            </div>
          );
          return (
            <Reveal key={skill.no} delay={(i % 2) * 0.1}>
              {motion ? (
                <PixelCard
                  className="skill-card"
                  gap={12}
                  speed={24}
                  colors={
                    i % 2
                      ? "#b897ff,#695095,#392b51"
                      : "#b6ff6a,#678c45,#314e31"
                  }
                  noFocus
                  data-effect="PixelCard"
                >
                  {content}
                </PixelCard>
              ) : (
                <div className="skill-card pixel-card">{content}</div>
              )}
            </Reveal>
          );
        })}
      </div>
      <div className="certification-row">
        <span className="eyebrow">UNLOCKED ACHIEVEMENTS</span>
        {profile.certificates.map((cert) => (
          <span key={cert}>✦ {cert}</span>
        ))}
      </div>
    </section>
  );
}
function Contact() {
  const [message, setMessage] = useState("");
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setMessage("邮箱已复制");
    } catch {
      setMessage("复制失败，请使用右侧邮件按钮");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 3500);
  }
  return (
    <section id="contact" className="section contact-section">
      <Reveal>
        <div className="contact-top">
          <p className="eyebrow">05 / OPEN A NEW CONNECTION</p>
          <span className="tag-green">LET’S MAKE SOMETHING</span>
        </div>
        <h2 className="contact-title">
          <Decode text="NEXT IDEA?" />
          <br />
          <span className="contact-subtitle">一起，把它做出来。</span>
        </h2>
        <p className="contact-copy">
          聊聊机械、AI、设计，或者一个还没成形的好想法。
          <br />
          下一次有趣的探索，可能就从一句你好开始。
        </p>
        <div className="contact-actions">
          <button className="email-copy" onClick={copy} aria-label="复制邮箱">
            <span>{profile.email}</span>
            <span>⧉</span>
          </button>
          <a href={`mailto:${profile.email}`} className="button primary">
            发一封邮件 <span>↗</span>
          </a>
          <a
            className="github-link"
            href="https://github.com/0811-git"
            target="_blank"
            rel="noreferrer"
          >
            GITHUB ↗
          </a>
        </div>
        <p className="copy-message" role="status">
          {message}
        </p>
      </Reveal>
      <div className="contact-pixels" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} style={{ "--i": i }} />
        ))}
      </div>
    </section>
  );
}
function Dialog({ project, photo, onClose, onPhoto }) {
  const ref = useRef();
  useEffect(() => {
    const previous = document.activeElement;
    ref.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      className={project ? "content-dialog" : "content-dialog photo-dialog"}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      onKeyDown={(e) => {
        if (photo !== null && e.key === "ArrowRight") {
          e.preventDefault();
          onPhoto((photo + 1) % shots.length);
        }
        if (photo !== null && e.key === "ArrowLeft") {
          e.preventDefault();
          onPhoto((photo + shots.length - 1) % shots.length);
        }
      }}
      aria-label={project ? "项目详情" : "摄影作品查看器"}
    >
      <button className="dialog-close" onClick={onClose} aria-label="关闭">
        ×
      </button>
      {project ? (
        <>
          <p className="eyebrow">PROJECT / {project.no}</p>
          <h2>{project.title}</h2>
          <img
            className="dialog-cover"
            src={project.cover}
            alt={project.title}
          />
          <p className="body-copy">{project.desc}</p>
          <ul>
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <div className="bio-tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </>
      ) : (
        <>
          <img
            className="lightbox-image"
            src={shots[photo].src}
            alt={shots[photo].alt}
          />
          <div className="lightbox-footer">
            <button
              onClick={() => onPhoto((photo + shots.length - 1) % shots.length)}
              aria-label="上一张"
            >
              ←
            </button>
            <p>
              {shots[photo].alt}
              <small>FRAME {String(photo + 1).padStart(2, "0")} / 09</small>
            </p>
            <button
              onClick={() => onPhoto((photo + 1) % shots.length)}
              aria-label="下一张"
            >
              →
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
export default function App() {
  const [motion, toggle] = useMotionPreference();
  const [project, setProject] = useState(null);
  const [photo, setPhoto] = useState(null);
  return (
    <MotionContext.Provider value={motion}>
      <a className="skip-link" href="#main">
        跳到内容
      </a>
      <Navbar motion={motion} toggle={toggle} />
      <main id="main">
        <Hero />
        <div className="signal-strip" aria-hidden="true">
          <span>MECHANICS × CODE × IMAGINATION</span>
          <b>✦</b>
          <span>BUILDING MY OWN WORLD</span>
          <b>✦</b>
          <span>STAY CURIOUS. KEEP MAKING.</span>
        </div>
        <About />
        <Projects onOpen={setProject} />
        <Photography onOpen={setPhoto} />
        <Strengths />
        <Contact />
      </main>
      <footer className="site-footer">
        <a className="wordmark" href="#home">
          <span className="pixel-logo">P</span>PXANDER_
        </a>
        <p>© {new Date().getFullYear()} 蒋沪昇 / MADE OF IDEAS & PIXELS</p>
        <a href="#home">BACK TO TOP ↑</a>
      </footer>
      {(project || photo !== null) && (
        <Dialog
          project={project}
          photo={photo}
          onPhoto={setPhoto}
          onClose={() => {
            setProject(null);
            setPhoto(null);
          }}
        />
      )}
    </MotionContext.Provider>
  );
}
