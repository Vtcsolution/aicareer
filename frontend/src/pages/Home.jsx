// frontend/src/pages/Home.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  BarChart3, 
  Brain, 
  ArrowRight, 
  CheckCircle2, 
  Zap, 
  TrendingUp, 
  Shield,
  Star,
  Users,
  Award,
  Clock,
  MessageSquare,
  FileText,
  Target,
  Briefcase,
  ChevronRight,
  Play,
  Github,
  Linkedin,
  Twitter
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    // Smooth scroll reveal animation
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-10');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    // Auto-rotate testimonials
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  const features = [
    {
      icon: <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: 'AI-Powered Matching',
      description: 'Advanced neural networks analyze your unique profile to find careers where you\'ll thrive.',
      gradient: 'from-indigo-50 to-blue-50',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      stats: '98% Match Accuracy',
      delay: 0
    },
    {
      icon: <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: 'Skill Gap Analysis',
      description: 'Comprehensive assessment of your skills with actionable insights for growth.',
      gradient: 'from-emerald-50 to-teal-50',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      stats: 'Identify 15+ Skill Gaps',
      delay: 100
    },
    {
      icon: <Brain className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: 'Career Intelligence',
      description: 'Real-time labor market data and future trend predictions for informed decisions.',
      gradient: 'from-amber-50 to-orange-50',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      stats: 'Live Market Data',
      delay: 200
    },
    {
      icon: <FileText className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: 'Smart CV Analyzer',
      description: 'Upload your CV and get instant AI analysis with personalized recommendations.',
      gradient: 'from-purple-50 to-pink-50',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      stats: 'Instant Analysis',
      delay: 300
    },
    {
      icon: <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: 'AI Career Chat',
      description: '24/7 conversational AI assistant to answer all your career questions.',
      gradient: 'from-cyan-50 to-blue-50',
      iconBg: 'bg-cyan-100',
      iconColor: 'text-cyan-600',
      stats: 'Always Available',
      delay: 400
    },
    {
      icon: <Target className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: 'Personalized Roadmap',
      description: 'Step-by-step action plan to achieve your career goals efficiently.',
      gradient: 'from-rose-50 to-red-50',
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      stats: '6-Month Plan',
      delay: 500
    }
  ];

  const stats = [
    { value: '94%', label: 'Success Rate', icon: <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-emerald-500' },
    { value: '10K+', label: 'Careers Mapped', icon: <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-blue-500' },
    { value: '50K+', label: 'Happy Users', icon: <Users className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-indigo-500' },
    { value: '24/7', label: 'AI Support', icon: <Shield className="w-4 h-4 sm:w-5 sm:h-5" />, color: 'text-amber-500' }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Product Manager',
      company: 'Tech Corp',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      content: 'Career Copilot helped me transition from marketing to product management. The AI recommendations were spot-on!',
      rating: 5
    },
    {
      name: 'Michael Rodriguez',
      role: 'Software Engineer',
      company: 'Startup Inc',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      content: 'The skill gap analysis showed me exactly what I needed to learn. Landed my dream job in 3 months!',
      rating: 5
    },
    {
      name: 'Emily Watson',
      role: 'Data Scientist',
      company: 'Analytics Co',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      content: 'Best career tool I\'ve ever used. The CV analyzer saved me hours of work and got me more interviews.',
      rating: 5
    }
  ];

  const steps = [
    { number: '01', title: 'Upload Your CV', description: 'Share your professional background and experience', icon: <FileText className="w-5 h-5" /> },
    { number: '02', title: 'AI Analysis', description: 'Our AI analyzes your skills and experience deeply', icon: <Brain className="w-5 h-5" /> },
    { number: '03', title: 'Get Matches', description: 'Receive personalized career recommendations', icon: <Target className="w-5 h-5" /> },
    { number: '04', title: 'Start Journey', description: 'Follow your roadmap to career success', icon: <Sparkles className="w-5 h-5" /> }
  ];

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section with gradient background */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
        {/* Abstract decorative elements - Responsive positioning */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-60 h-60 sm:w-80 sm:h-80 bg-indigo-200/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-60 h-60 sm:w-80 sm:h-80 bg-emerald-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-blue-100/20 rounded-full blur-3xl"></div>
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
              <div className="inline-flex items-center gap-2 bg-indigo-50 rounded-full px-3 py-1 sm:px-4 sm:py-1.5 mb-4 sm:mb-6 border border-indigo-100">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                <span className="text-xs sm:text-sm font-medium text-indigo-700">AI-Powered Career Guidance</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-4 sm:mb-6 leading-[1.2]">
                Your AI Career{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                  Copilot
                </span>
              </h1>
              
              <p className="text-base sm:text-lg lg:text-xl text-slate-600 mb-6 sm:mb-8 leading-relaxed max-w-lg">
                Discover your ideal career path, bridge skill gaps, and get personalized guidance powered by advanced AI.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={() => navigate('/questions')}
                  className="group px-6 sm:px-8 py-3 sm:py-3.5 bg-indigo-600 text-white rounded-xl font-medium overflow-hidden transition-all duration-300 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 active:scale-95"
                >
                  <span className="flex items-center justify-center gap-2">
                    Start Your Journey
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
                
                <button
                  onClick={() => navigate('/about')}
                  className="px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-slate-700 rounded-xl font-medium border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all duration-300"
                >
                  Learn More
                </button>
              </div>

              {/* Stats Row - Responsive grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-slate-100">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2 text-xl sm:text-2xl font-bold text-slate-900">
                      {stat.value}
                      <span className={stat.color}>{stat.icon}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Animated Illustration */}
            <div className="relative reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700 delay-200 mt-8 lg:mt-0">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-200/50 to-indigo-100/50 rounded-2xl sm:rounded-3xl blur-2xl transform rotate-6"></div>
                <div className="relative bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-xl border border-slate-100 p-4 sm:p-6">
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-indigo-50/50 rounded-lg sm:rounded-xl">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="h-2 w-24 sm:w-32 bg-indigo-200 rounded-full"></div>
                        <div className="h-2 w-36 sm:w-48 bg-indigo-100 rounded-full mt-2"></div>
                      </div>
                      <div className="text-[10px] sm:text-xs text-indigo-500 font-medium whitespace-nowrap">AI Analysis</div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-emerald-50/50 rounded-lg sm:rounded-xl">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                        <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="h-2 w-32 sm:w-40 bg-emerald-200 rounded-full"></div>
                        <div className="h-2 w-28 sm:w-36 bg-emerald-100 rounded-full mt-2"></div>
                      </div>
                      <div className="text-[10px] sm:text-xs text-emerald-500 font-medium whitespace-nowrap">Skill Match 92%</div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-amber-50/50 rounded-lg sm:rounded-xl">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Brain className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="h-2 w-36 sm:w-44 bg-amber-200 rounded-full"></div>
                        <div className="h-2 w-40 sm:w-52 bg-amber-100 rounded-full mt-2"></div>
                      </div>
                      <div className="text-[10px] sm:text-xs text-amber-500 font-medium whitespace-nowrap">5 Recommendations</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator - Hide on mobile */}
        <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden lg:block">
          <div className="w-5 h-8 sm:w-6 sm:h-10 border-2 border-slate-300 rounded-full flex justify-center">
            <div className="w-1 h-1.5 sm:h-2 bg-indigo-400 rounded-full mt-1.5 sm:mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <span className="text-indigo-600 font-semibold text-xs sm:text-sm uppercase tracking-wider">Simple Process</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-3 sm:mb-4">
              How It Works
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base px-4">
              Four simple steps to discover and achieve your dream career
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {steps.map((step, index) => (
              <div
                key={index}
                className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700 text-center group"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="relative">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <div className="text-indigo-600">{step.icon}</div>
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 sm:w-8 sm:h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold">
                    {step.number}
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-500">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - Responsive grid */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <span className="text-indigo-600 font-semibold text-xs sm:text-sm uppercase tracking-wider">Capabilities</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-3 sm:mb-4">
              Intelligent Features for Your Career
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base px-4">
              Combining cutting-edge AI with deep career expertise to guide your professional journey
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`group reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700`}
                style={{ transitionDelay: `${feature.delay}ms` }}
                onMouseEnter={() => setHoveredFeature(index)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                <div className={`relative bg-gradient-to-br ${feature.gradient} rounded-xl sm:rounded-2xl p-5 sm:p-6 lg:p-8 border border-slate-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full`}>
                  <div className={`${feature.iconBg} w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl flex items-center justify-center mb-4 sm:mb-5 lg:mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <div className={feature.iconColor}>{feature.icon}</div>
                  </div>
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-slate-900 mb-2 sm:mb-3">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-xs sm:text-sm lg:text-base">{feature.description}</p>
                  <div className="mt-3 sm:mt-4 flex items-center gap-1 text-indigo-600 font-medium text-[10px] sm:text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>{feature.stats}</span>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <span className="text-indigo-600 font-semibold text-xs sm:text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-3 sm:mb-4">
              What Our Users Say
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base px-4">
              Join thousands of satisfied users who transformed their careers
            </p>
          </div>

          <div className="relative">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${activeTestimonial * 100}%)` }}
              >
                {testimonials.map((testimonial, idx) => (
                  <div key={idx} className="w-full flex-shrink-0 px-4">
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-lg max-w-2xl mx-auto">
                      <div className="flex items-center gap-4 mb-4">
                        <img 
                          src={testimonial.image} 
                          alt={testimonial.name}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover ring-2 ring-indigo-100"
                        />
                        <div>
                          <h4 className="font-semibold text-slate-900">{testimonial.name}</h4>
                          <p className="text-sm text-slate-500">{testimonial.role} at {testimonial.company}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5 mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-slate-600 leading-relaxed text-sm sm:text-base italic">
                        "{testimonial.content}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dots indicator */}
            <div className="flex justify-center gap-2 mt-6 sm:mt-8">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`transition-all duration-300 ${
                    activeTestimonial === idx 
                      ? 'w-6 sm:w-8 h-2 bg-indigo-600 rounded-full' 
                      : 'w-2 h-2 bg-gray-300 rounded-full hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section with gradient */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-indigo-600 to-indigo-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 sm:mb-4">
              Ready to Transform Your Career?
            </h2>
            <p className="text-indigo-100 mb-6 sm:mb-8 max-w-2xl mx-auto text-sm sm:text-base px-4">
              Join thousands of professionals who discovered their ideal career path with our AI guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button
                onClick={() => navigate('/questions')}
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-white text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-300/30 active:scale-95"
              >
                Begin Free Assessment
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/chat')}
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-indigo-700 text-white rounded-xl font-semibold hover:bg-indigo-800 transition-all duration-300"
              >
                <MessageSquare className="w-4 h-4" />
                Chat with AI
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;