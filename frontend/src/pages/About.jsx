// frontend/src/pages/About.jsx
import React, { useEffect, useRef } from 'react';
import { 
  Rocket, 
  Cpu, 
  Shield, 
  Users, 
  Target, 
  BarChart3, 
  Sparkles,
  CheckCircle2,
  Award,
  Globe,
  TrendingUp,
  Zap
} from 'lucide-react';

const About = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-10');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const processSteps = [
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Profile Creation',
      description: 'Share your skills, interests, and career aspirations',
      color: 'indigo'
    },
    {
      icon: <Cpu className="w-6 h-6" />,
      title: 'AI Analysis',
      description: 'Our engine processes your data with advanced algorithms',
      color: 'emerald'
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: 'Smart Matching',
      description: 'Get matched with careers that fit your unique profile',
      color: 'amber'
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: 'Actionable Insights',
      description: 'Receive personalized recommendations and next steps',
      color: 'rose'
    }
  ];

  const techStack = [
    { name: 'React 18', category: 'Frontend', icon: '⚛️', color: 'cyan' },
    { name: 'Node.js', category: 'Backend', icon: '🟢', color: 'emerald' },
    { name: 'Express', category: 'API', icon: '🚂', color: 'slate' },
    { name: 'MongoDB', category: 'Database', icon: '🍃', color: 'green' },
    { name: 'Tailwind', category: 'Styling', icon: '🎨', color: 'indigo' },
    { name: 'OpenAI', category: 'AI Engine', icon: '🧠', color: 'purple' }
  ];

  const stats = [
    { value: '98%', label: 'User Satisfaction', icon: <Award className="w-5 h-5" /> },
    { value: '500+', label: 'Career Paths', icon: <Globe className="w-5 h-5" /> },
    { value: '24/7', label: 'AI Support', icon: <Zap className="w-5 h-5" /> },
    { value: '50K+', label: 'Active Users', icon: <Users className="w-5 h-5" /> }
  ];

  const values = [
    {
      title: 'Innovation First',
      description: 'Leveraging cutting-edge AI to solve real career challenges',
      icon: <Rocket className="w-5 h-5 text-indigo-500" />
    },
    {
      title: 'User Privacy',
      description: 'Your data is encrypted and never shared with third parties',
      icon: <Shield className="w-5 h-5 text-emerald-500" />
    },
    {
      title: 'Continuous Learning',
      description: 'Regular updates based on latest market trends and feedback',
      icon: <TrendingUp className="w-5 h-5 text-amber-500" />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-10 w-72 h-72 bg-indigo-200/30 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <div className="inline-flex items-center gap-2 bg-indigo-100 rounded-full px-4 py-1.5 mb-6">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-medium text-indigo-700">Our Story</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
              Empowering Careers with{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                AI Intelligence
              </span>
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              We're on a mission to democratize career guidance using artificial intelligence,
              helping professionals worldwide make informed decisions about their future.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700 bg-white rounded-2xl p-6 text-center shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
                style={{ transitionDelay: `${idx * 100}ms` }}
              >
                <div className="flex items-center justify-center gap-2 text-3xl font-bold text-slate-900 mb-2">
                                  {stat.value}
                  <span className="text-indigo-500">{stat.icon}</span>
                </div>
                <p className="text-slate-500 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
              <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider">Who We Are</span>
              <h2 className="text-3xl font-bold text-slate-900 mt-2 mb-6">
                Redefining Career Guidance for the Modern Era
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Career Copilot was born from a simple observation: career guidance should be 
                personalized, data-driven, and accessible to everyone. Traditional career counseling 
                is often expensive, subjective, and limited by human bias.
              </p>
              <p className="text-slate-600 leading-relaxed mb-6">
                By combining rule-based career expertise with advanced AI capabilities, we've created 
                a platform that provides accurate, unbiased, and actionable career insights tailored 
                to each user's unique profile.
              </p>
              
              <div className="space-y-3">
                {values.map((value, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="mt-1">{value.icon}</div>
                    <div>
                      <h4 className="font-semibold text-slate-900">{value.title}</h4>
                      <p className="text-sm text-slate-500">{value.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700 delay-200">
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/30 rounded-2xl p-8 border border-indigo-100">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-indigo-200">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="font-medium text-slate-700">10,000+ successful career transitions</span>
                  </div>
                  <div className="flex items-center gap-3 pb-3 border-b border-indigo-200">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="font-medium text-slate-700">94% of users report improved career clarity</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="font-medium text-slate-700">Trusted by Fortune 500 companies</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider">How It Works</span>
            <h2 className="text-3xl font-bold text-slate-900 mt-2 mb-4">
              Your Journey to Career Clarity
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              A simple, four-step process that delivers powerful, personalized career insights
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step, idx) => (
              <div
                key={idx}
                className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700 group"
                style={{ transitionDelay: `${idx * 100}ms` }}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 mx-auto bg-${step.color}-100 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <div className={`text-${step.color}-600`}>{step.icon}</div>
                  </div>
                  <div className="absolute -right-3 top-8 hidden lg:block">
                    {idx < 3 && <div className="w-8 h-0.5 bg-slate-200"></div>}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider">Technology</span>
            <h2 className="text-3xl font-bold text-slate-900 mt-2 mb-4">
              Built with Modern Tech Stack
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Leveraging the best tools and frameworks to deliver a seamless experience
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {techStack.map((tech, idx) => (
              <div
                key={idx}
                className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700 bg-white rounded-xl p-4 text-center border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                <div className="text-2xl mb-2">{tech.icon}</div>
                <div className="font-medium text-slate-900 text-sm">{tech.name}</div>
                <div className="text-xs text-slate-400 mt-1">{tech.category}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-indigo-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="reveal-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Discover Your Perfect Career?
            </h2>
            <p className="text-indigo-100 mb-8 text-lg">
              Join thousands of professionals who have transformed their career journey with our AI guidance.
            </p>
            <button
              onClick={() => window.location.href = '/questions'}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50 transition-all duration-300 hover:shadow-lg active:scale-95"
            >
              Start Your Assessment
              <Rocket className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;