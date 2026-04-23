import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trail, setTrail] = useState([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let animationId: number;
    let currentPos = { x: 0, y: 0 };
    let targetPos = { x: 0, y: 0 };
    
    const handleMouseMove = (e: MouseEvent) => {
      targetPos = { x: e.clientX, y: e.clientY };
    };
    
    const animate = () => {
      currentPos.x += (targetPos.x - currentPos.x) * 0.15;
      currentPos.y += (targetPos.y - currentPos.y) * 0.15;
      
      setTrail(prev => {
        const newTrail = [...prev];
        newTrail[0] = { ...currentPos };
        for (let i = 1; i < newTrail.length; i++) {
          newTrail[i].x += (newTrail[i - 1].x - newTrail[i].x) * 0.3;
          newTrail[i].y += (newTrail[i - 1].y - newTrail[i].y) * 0.3;
        }
        return newTrail;
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    animationId = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationId);
    };
  }, []);

  const departments = [
    { name: 'Automotive Engineering', icon: '🚗', desc: 'Engine systems, vehicle dynamics, EV technology' },
    { name: 'Civil Engineering', icon: '🏗️', desc: 'Structural design, construction, surveying' },
    { name: 'Architecture', icon: '🏛️', desc: 'Building design, sustainable architecture, BIM' },
    { name: 'Fashion Design', icon: '👗', desc: 'Textile science, garment construction, merchandising' },
    { name: 'Information Technology', icon: '💻', desc: 'Networking, web development, databases' },
    { name: 'Software Engineering', icon: '⚙️', desc: 'SDLC, Agile, design patterns, DevOps' },
  ];

  const stats = [
    { value: '6+', label: 'Departments' },
    { value: '2000+', label: 'Students' },
    { value: '100+', label: 'Faculty Members' },
    { value: '2018', label: 'Established' },
  ];

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Cursor Bubbles */}
      <div className="pointer-events-none fixed inset-0 z-[100]">
        {trail.map((pos, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-ptut-red-600"
            style={{
              left: pos.x - (4 + i * 2),
              top: pos.y - (4 + i * 2),
              width: (8 + i * 4),
              height: (8 + i * 4),
              opacity: 1 - i * 0.15,
              boxShadow: `0 0 ${10 - i}px rgba(183, 28, 28, ${0.8 - i * 0.1})`,
              transition: 'none',
            }}
          />
        ))}
      </div>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <img src="/images/ptut-logo.png" alt="PTUT Logo" className="w-10 h-10 sm:w-12 sm:h-12 object-contain" />
              </div>
              <div>
                <h1 className={`text-lg sm:text-xl font-bold leading-tight transition-colors ${scrolled ? 'text-ptut-red-800' : 'text-white'}`}>PTUT</h1>
                <p className={`text-[10px] sm:text-xs font-medium transition-colors ${scrolled ? 'text-ptut-red-600' : 'text-red-200'}`}>Punjab Tianjin University</p>
              </div>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {['Home', 'About', 'Departments', 'Quiz System'].map((item) => (
                <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
                  className={`text-sm font-medium transition-colors hover:text-ptut-red-500 ${scrolled ? 'text-gray-700' : 'text-white/90'}`}>
                  {item}
                </a>
              ))}
              <button onClick={() => navigate('/login')}
                className="bg-white text-ptut-red-700 px-5 py-2 rounded-lg text-sm font-bold hover:bg-ptut-red-50 transition shadow-lg">
                Login / Register
              </button>
            </div>

            {/* Mobile menu button */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg transition ${scrolled ? 'text-ptut-red-700' : 'text-white'}`}>
              <span className="text-2xl">{mobileMenuOpen ? '✕' : '☰'}</span>
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white rounded-xl shadow-xl p-4 mb-4 animate-fade-in">
              {['Home', 'About', 'Departments', 'Quiz System'].map((item) => (
                <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 text-gray-700 font-medium hover:bg-ptut-red-50 hover:text-ptut-red-700 rounded-lg transition">
                  {item}
                </a>
              ))}
              <button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }}
                className="w-full mt-2 bg-ptut-red-700 text-white px-5 py-3 rounded-lg text-sm font-bold hover:bg-ptut-red-800 transition">
                Login / Register
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img src="/images/ptut-campus.jpg" alt="PTUT Campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ptut-red-900/95 via-ptut-red-800/90 to-ptut-red-700/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-red-400/10 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-32 sm:py-40">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-white/90 text-xs sm:text-sm font-medium">Pakistan's First Technology University</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
              Punjab Tianjin
              <br />
              <span className="text-red-200">University of</span>
              <br />
              <span className="bg-gradient-to-r from-red-200 to-white bg-clip-text text-transparent">Technology</span>
            </h1>

            <p className="text-base sm:text-lg text-white/80 max-w-xl mb-8 leading-relaxed">
              Innovation with Purpose, Excellence with Vision. Empowering students with applied knowledge and market-oriented skills through world-class technical education.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => navigate('/login')}
                className="bg-white text-ptut-red-800 px-8 py-4 rounded-xl text-base font-bold hover:bg-red-50 transition shadow-2xl shadow-black/20 flex items-center justify-center gap-2">
                🎓 Access Quiz Portal
              </button>
              <a href="#about"
                className="border-2 border-white/30 text-white px-8 py-4 rounded-xl text-base font-medium hover:bg-white/10 transition backdrop-blur-sm flex items-center justify-center gap-2">
                📖 Learn More
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 sm:mt-16">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4 text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs sm:text-sm text-white/70 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Images */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/ptut-campus.jpg" alt="PTUT Campus" className="w-full h-48 sm:h-64 object-cover" />
                  </div>
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/ptut-library.jpg" alt="PTUT Library" className="w-full h-32 sm:h-40 object-cover" />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/ptut-lab.jpg" alt="PTUT Lab" className="w-full h-32 sm:h-40 object-cover" />
                  </div>
                  <div className="rounded-2xl overflow-hidden shadow-xl">
                    <img src="/images/ptut-campus.jpg" alt="PTUT Building" className="w-full h-48 sm:h-64 object-cover" />
                  </div>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -right-4 sm:bottom-4 sm:right-4 bg-ptut-red-700 text-white rounded-xl p-4 shadow-xl">
                <div className="text-2xl font-bold">HEC</div>
                <div className="text-xs text-red-200">Recognized</div>
              </div>
            </div>

            {/* Content */}
            <div>
              <div className="inline-flex items-center gap-2 bg-ptut-red-50 rounded-full px-4 py-2 mb-4">
                <span className="w-2 h-2 bg-ptut-red-600 rounded-full" />
                <span className="text-ptut-red-700 text-sm font-medium">About PTUT</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                Pakistan's Premier
                <span className="text-ptut-red-700"> Technology University</span>
              </h2>
              <p className="text-gray-600 text-base leading-relaxed mb-6">
                Established in 2018 by the Government of Punjab in collaboration with Tianjin University of Technology, China, PTUT is Pakistan's first technology-focused university. Located near Green Town, Township, Lahore, we embrace a vision of being a world-class institution adopting state-of-the-art technical and vocational training at the graduation level.
              </p>
              <p className="text-gray-600 text-base leading-relaxed mb-8">
                PTUT focuses on applied knowledge and skills required for market-oriented jobs. Our philosophy centers on student-centered learning, cultivating professional competence alongside integrity, empathy, and resilience.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { icon: '🎯', title: 'Vision', desc: 'World-class technology education' },
                  { icon: '🤝', title: 'Collaboration', desc: 'Tianjin University, China' },
                  { icon: '📋', title: 'Chartered By', desc: 'Government of Punjab' },
                  { icon: '🏅', title: 'Recognized', desc: 'HEC Pakistan' },
                ].map((item) => (
                  <div key={item.title} className="bg-gray-50 rounded-xl p-4 hover:bg-ptut-red-50 transition group">
                    <div className="text-2xl mb-2">{item.icon}</div>
                    <h4 className="font-bold text-gray-900 text-sm">{item.title}</h4>
                    <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-ptut-red-50 border border-ptut-red-100 rounded-xl p-4">
                <p className="text-sm text-ptut-red-800">
                  <strong>📍 Address:</strong> Near Green Town Police Station, Township, Lahore, Punjab, Pakistan
                </p>
                <p className="text-sm text-ptut-red-800 mt-2">
                  <strong>📞 Contact:</strong> +92 42 9933 2438-39 &nbsp;|&nbsp; <strong>📧 Email:</strong> info@ptut.edu.pk
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vice Chancellor Message */}
      <section className="py-20 bg-gradient-to-br from-ptut-red-800 via-ptut-red-700 to-ptut-red-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center">
          <div className="text-5xl mb-6">💬</div>
          <blockquote className="text-xl sm:text-2xl font-medium leading-relaxed mb-8 italic text-red-100">
            "The role of universities has never been more vital. They are the engines of new knowledge, the birthplace of technologies that serve humanity, and the institutions that equip students with the skills, values, and character to thrive."
          </blockquote>
          <div className="flex items-center justify-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-xl font-bold">AA</div>
            <div className="text-left">
              <div className="font-bold text-lg">Prof. Dr. Adeel Akram</div>
              <div className="text-red-200 text-sm">Vice Chancellor, PTUT Lahore</div>
            </div>
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section id="departments" className="py-20 sm:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-ptut-red-50 rounded-full px-4 py-2 mb-4">
              <span className="w-2 h-2 bg-ptut-red-600 rounded-full" />
              <span className="text-ptut-red-700 text-sm font-medium">Academic Programs</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Our <span className="text-ptut-red-700">Departments</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              PTUT offers cutting-edge programs across six departments, each designed to prepare students for industry-ready careers.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => (
              <div key={dept.name}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 card-hover group cursor-pointer">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{dept.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-ptut-red-700 transition-colors">{dept.name}</h3>
                <p className="text-sm text-gray-500 mb-4">{dept.desc}</p>
                <div className="flex items-center gap-2 text-ptut-red-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Take Quiz</span>
                  <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Offered */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Programs <span className="text-ptut-red-700">Offered</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              B.Tech and BS programs across multiple engineering and technology disciplines
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'Automobile Engineering Technology',
              'Civil Engineering Technology',
              'Electrical Engineering Technology',
              'Mechanical Engineering Technology',
              'Architecture Technology',
              'Fashion Design & Technology',
              'Information Technology',
              'Software Engineering',
            ].map((program) => (
              <div key={program}
                className="flex items-center gap-3 bg-gray-50 rounded-xl p-4 hover:bg-ptut-red-50 hover:border-ptut-red-200 border border-transparent transition group">
                <div className="w-8 h-8 bg-ptut-red-100 text-ptut-red-700 rounded-lg flex items-center justify-center text-sm font-bold group-hover:bg-ptut-red-700 group-hover:text-white transition">✓</div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-ptut-red-800">{program}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiz System Feature */}
      <section id="quiz-system" className="py-20 sm:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-ptut-red-50 rounded-full px-4 py-2 mb-4">
              <span className="w-2 h-2 bg-ptut-red-600 rounded-full" />
              <span className="text-ptut-red-700 text-sm font-medium">Online Assessment Platform</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              PTUT <span className="text-ptut-red-700">Quiz System</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              A comprehensive online assessment platform designed for PTUT students and faculty
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '📝', title: 'Department Quizzes', desc: 'Quizzes tailored for each of the 6 departments with relevant questions' },
              { icon: '⏱️', title: 'Timed Assessment', desc: 'Secure timed environment with auto-submit and anti-cheat detection' },
              { icon: '🏆', title: 'Leaderboards', desc: 'Compete with peers through real-time department-wise rankings' },
              { icon: '📊', title: 'Analytics', desc: 'Track your performance with detailed score reports and insights' },
            ].map((feature) => (
              <div key={feature.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center card-hover">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button onClick={() => navigate('/login')}
              className="bg-ptut-red-700 text-white px-8 py-4 rounded-xl text-base font-bold hover:bg-ptut-red-800 transition shadow-xl shadow-ptut-red-700/25 inline-flex items-center gap-2">
              🚀 Get Started Now
            </button>
          </div>
        </div>
      </section>

      {/* Affiliations */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-center text-sm text-gray-400 font-medium mb-8 uppercase tracking-wider">Affiliated With</p>
          <div className="flex flex-wrap justify-center items-center gap-8 sm:gap-12">
            {['HEC Pakistan', 'National Technology Council', 'Tianjin University of Technology', 'Tianjin Polytechnic University', 'Tianjin Chengjian University'].map((org) => (
              <div key={org} className="text-center">
                <div className="text-sm sm:text-base font-bold text-gray-700">{org}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <img src="/images/ptut-logo.png" alt="PTUT Logo" className="w-12 h-12 object-contain" />
                <div>
                  <h3 className="text-lg font-bold">PTUT</h3>
                  <p className="text-xs text-gray-400">Punjab Tianjin University of Technology</p>
                </div>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Pakistan's first technology university, established in 2018 in collaboration with Tianjin University of Technology, China.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-gray-300">Quick Links</h4>
              <ul className="space-y-2">
                {['Home', 'About PTUT', 'Departments', 'Admissions', 'Quiz Portal'].map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-gray-400 hover:text-white transition">{link}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Departments */}
            <div>
              <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-gray-300">Departments</h4>
              <ul className="space-y-2">
                {departments.map((dept) => (
                  <li key={dept.name}>
                    <span className="text-sm text-gray-400">{dept.icon} {dept.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-bold text-sm uppercase tracking-wider mb-4 text-gray-300">Contact Us</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li>📍 Near Green Town Police Station, Township, Lahore</li>
                <li>📞 +92 42 9933 2438-39</li>
                <li>📧 info@ptut.edu.pk</li>
                <li>🌐 ptut.edu.pk</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">© 2025 Punjab Tianjin University of Technology. All rights reserved.</p>
            <div className="flex gap-4">
              <span className="text-sm text-gray-500">Innovation with Purpose, Excellence with Vision</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
