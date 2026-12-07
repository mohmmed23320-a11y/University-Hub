
import { useNavigate } from "react-router-dom";
import landingScene from "../assets/landing-scene.webp";
import "./LandingPage.css";

function LandingPage() {
  const navigate = useNavigate();

  const services = [
    { icon: "bi-book", title: "المواد الدراسية", description: "جميع موادك في مكان واحد" },
    { icon: "bi-play-btn", title: "المحاضرات", description: "شاهد وحمّل محاضراتك" },
    { icon: "bi-calendar3", title: "الجدول الجامعي", description: "تابع محاضراتك ومواعيدك" },
    { icon: "bi-check2-square", title: "المهام والواجبات", description: "نظم مهامك وأنجزها في وقتها" },
    { icon: "bi-bell", title: "الإشعارات", description: "ابقَ على اطلاع دائم" },
  ];

  const features = [
    {
      icon: "bi-people",
      title: "مصمم للطلاب",
      description: "منصة مصممة خصيصًا لتلبية احتياجات الطالب الجامعي",
    },
    {
      icon: "bi-lightning-charge",
      title: "سريع وسهل",
      description: "واجهة بسيطة وسريعة تساعدك على إنجاز مهامك بسهولة",
    },
    {
      icon: "bi-bar-chart",
      title: "متكامل",
      description: "جميع الخدمات الأكاديمية التي تحتاجها في منصة واحدة",
    },
    {
      icon: "bi-shield-check",
      title: "آمن وموثوق",
      description: "حماية بياناتك وخصوصيتك بأعلى معايير الأمان",
    },
  ];

  const aboutCards = [
    {
      icon: "bi-journal-bookmark",
      title: "نظّم دراستك",
      description: "اجمع موادك ومحاضراتك ومصادرك الدراسية في مساحة واحدة منظمة.",
    },
    {
      icon: "bi-calendar2-check",
      title: "خطّط ليومك",
      description: "تابع جدولك الجامعي ومواعيد محاضراتك ومهامك بسهولة.",
    },
    {
      icon: "bi-graph-up-arrow",
      title: "تابع تقدمك",
      description: "كن على اطلاع دائم بمهامك وأنشطتك الأكاديمية وما تحتاج إلى إنجازه.",
    },
  ];

  return (
    <main className="landing-page" dir="rtl">
      {/* Navigation */}
      <header className="landing-navbar">
        <div className="landing-container navbar-content">
          <a href="#home" className="landing-brand">
            <i className="bi bi-mortarboard brand-icon"></i>
            <span>
              <strong>UNIVERSITY <b>HUB</b></strong>
              <small>بوابتك الجامعية</small>
            </span>
          </a>

          <nav className="landing-nav-links">
            <a className="active" href="#home">الرئيسية</a>
            <a href="#features">المميزات</a>
            <a href="#about">عن المنصة</a>
            <a href="#contact">تواصل معنا</a>
          </nav>

          <div className="landing-auth-buttons">
            <button
              className="landing-register-btn"
              onClick={() => navigate("/register")}
            >
              إنشاء حساب
            </button>

            <button
              className="landing-login-btn"
              onClick={() => navigate("/login")}
            >
              تسجيل الدخول
              <i className="bi bi-arrow-left"></i>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero" id="home">
        <div className="hero-stars"></div>

        <div className="hero-content">
          <span className="hero-eyebrow">
            <i className="bi bi-stars"></i>
            مساحتك الأكاديمية الذكية
          </span>

          <h1>
            كل حياتك الجامعية
            <br />
            في مكان <span>واحد</span>
          </h1>

          <p>
            منصة متكاملة تساعدك على تنظيم دراستك، متابعة محاضراتك،
            <br className="desktop-break" />
            وإنجاز مهامك الأكاديمية بسهولة وكفاءة.
          </p>

          <div className="hero-actions">
            <button
              className="hero-primary-btn"
              onClick={() => navigate("/register")}
            >
              ابدأ رحلتك الآن
              <i className="bi bi-arrow-left"></i>
            </button>

            <a href="#features" className="hero-secondary-btn">
              اكتشف المنصة
              <i className="bi bi-play-circle"></i>
            </a>
          </div>

          <div className="hero-trust-note">
            <i className="bi bi-check-circle-fill"></i>
            كل أدواتك الأكاديمية في تجربة واحدة
          </div>
        </div>

        {/* 3D Scene */}
        <div className="hero-scene">
          <img
            src={landingScene}
            alt="مشهد ثلاثي الأبعاد للحياة الجامعية"
          />

          <div className="floating-info-card subjects-card">
            <i className="bi bi-book"></i>
            <div>
              <strong>موادك</strong>
              <span>كل موادك الدراسية</span>
            </div>
          </div>

          <div className="floating-info-card schedule-card">
            <i className="bi bi-calendar3"></i>
            <div>
              <strong>جدولك</strong>
              <span>نظّم أسبوعك</span>
            </div>
          </div>

          <div className="floating-info-card tasks-card">
            <i className="bi bi-check-circle"></i>
            <div>
              <strong>مهامك</strong>
              <span>تابع إنجازاتك</span>
            </div>
          </div>
        </div>

        {/* Services */}
        <div className="landing-services">
          {services.map((service) => (
            <div className="landing-service" key={service.title}>
              <div className="service-icon">
                <i className={`bi ${service.icon}`}></i>
              </div>

              <div>
                <strong>{service.title}</strong>
                <span>{service.description}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span>لماذا تختار منصتنا؟</span>

          <h2>
            نجعل تجربتك الجامعية <b>أفضل</b>
          </h2>

          <p>
            نقدم لك الأدوات التي تحتاجها للنجاح والتفوق في مسيرتك الأكاديمية
          </p>
        </div>

        <div className="landing-features-grid">
          {features.map((feature) => (
            <article className="landing-feature-card" key={feature.title}>
              <i className={`bi ${feature.icon}`}></i>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="landing-about" id="about">
        <div className="about-heading">
          <span className="about-eyebrow">اكتشف University Hub</span>

          <h2>
            جامعتك أصبحت <b>أكثر تنظيمًا</b>
          </h2>

          <p>
            University Hub ليست مجرد منصة دراسية، بل مساحة تجمع أدواتك
            الأكاديمية وتساعدك على إدارة يومك الجامعي بصورة أسهل وأكثر وضوحًا.
          </p>
        </div>

        <div className="about-cards">
          {aboutCards.map((card) => (
            <article className="about-card" key={card.title}>
              <div className="about-card-icon">
                <i className={`bi ${card.icon}`}></i>
              </div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>

        <div className="about-cta">
          <div>
            <span>مستعد تبدأ؟</span>
            <h3>خلّي تجربتك الجامعية أكثر سهولة وتنظيمًا</h3>
            <p>أنشئ حسابك وابدأ استخدام أدواتك الأكاديمية من مكان واحد.</p>
          </div>

          <button
            className="hero-primary-btn"
            onClick={() => navigate("/register")}
          >
            انضم إلينا الآن
            <i className="bi bi-arrow-left"></i>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer" id="contact">
        <div className="footer-main">
          {/* Brand */}
          <div className="footer-brand-column">
            <a href="#home" className="landing-brand">
              <i className="bi bi-mortarboard brand-icon"></i>
              <span>
                <strong>UNIVERSITY <b>HUB</b></strong>
                <small>بوابتك الجامعية</small>
              </span>
            </a>

            <p>
              مساحتك الجامعية التي تجمع أدواتك الأكاديمية في مكان واحد،
              لتساعدك على تنظيم دراستك ومتابعة رحلتك التعليمية.
            </p>

            <div className="footer-tagline">
              <i className="bi bi-stars"></i>
              تعلّم، نظّم، وتقدّم.
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-links-column">
            <h3>روابط سريعة</h3>
            <a href="#home">الرئيسية</a>
            <a href="#features">مميزات المنصة</a>
            <a href="#about">عن University Hub</a>
            <a href="#contact">تواصل معنا</a>
          </div>

          {/* Services */}
          <div className="footer-links-column">
            <h3>خدمات المنصة</h3>
            <a href="#home">المواد الدراسية</a>
            <a href="#home">المحاضرات</a>
            <a href="#home">الجدول الجامعي</a>
            <a href="#home">المهام والإشعارات</a>
          </div>

          {/* Account */}
          <div className="footer-links-column footer-account-column">
            <h3>حسابك الجامعي</h3>
            <p>ابدأ رحلتك واستفد من الأدوات الأكاديمية المتاحة لك.</p>

            <button
              className="footer-register-btn"
              onClick={() => navigate("/register")}
            >
              إنشاء حساب جديد
              <i className="bi bi-arrow-left"></i>
            </button>

            <button
              className="footer-login-btn"
              onClick={() => navigate("/login")}
            >
              لديك حساب بالفعل؟ تسجيل الدخول
            </button>
          </div>

          {/* Contact */}
          <div className="footer-links-column footer-contact-column">
            <h3>تواصل مع المسؤول</h3>

            <p>
              للاستفسارات أو المساعدة، يمكنك التواصل معنا مباشرة.
            </p>

            <a href="tel:01024805097" className="footer-contact-link">
              <i className="bi bi-telephone-fill"></i>
              01024805097
            </a>

            <a
              href="https://wa.me/201024805097"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-whatsapp-link"
            >
              <i className="bi bi-whatsapp"></i>
              تواصل عبر واتساب
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} University Hub. جميع الحقوق محفوظة.
          </span>

          <a href="#home">
            العودة إلى الأعلى
            <i className="bi bi-arrow-up"></i>
          </a>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
