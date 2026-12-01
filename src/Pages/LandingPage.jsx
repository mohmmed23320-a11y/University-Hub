
import { useNavigate } from "react-router-dom";
import landingScene from "../assets/landing-scene.png";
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
              <span>24 مادة</span>
            </div>
          </div>

          <div className="floating-info-card schedule-card">
            <i className="bi bi-calendar3"></i>
            <div>
              <strong>جدولك</strong>
              <span>هذا الأسبوع</span>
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
        <h2>كل ما تحتاجه لحياتك الجامعية في مكان واحد</h2>

        <p>
          University Hub بوابتك لتنظيم دراستك ومتابعة تقدمك الأكاديمي
          بكل سهولة.
        </p>

        <button
          className="hero-primary-btn"
          onClick={() => navigate("/register")}
        >
          انضم إلينا الآن
          <i className="bi bi-arrow-left"></i>
        </button>
      </section>

      {/* Footer */}
      <footer className="landing-footer" id="contact">

        <a href="#home" className="landing-brand">
          <i className="bi bi-mortarboard brand-icon"></i>
          <span>
            <strong>UNIVERSITY <b>HUB</b></strong>
            <small>بوابتك الجامعية</small>
          </span>
        </a>

        <p>كل حياتك الجامعية في مكان واحد.</p>

        <span>
          © {new Date().getFullYear()} University Hub. جميع الحقوق محفوظة.
        </span>

      </footer>

    </main>
  );
}

export default LandingPage;
