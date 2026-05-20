// frontend/src/pages/ResumeBuilder.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/authApi';
import { resumeAPI } from '../services/resumeApi';
import {
  User, Mail, Phone, MapPin, Linkedin, Github,
  FileText, Briefcase, GraduationCap, Code2, Award,
  Languages, FolderGit2, Sparkles, Eye, Download,
  Save, Target, Plus, Trash2, CheckCircle, Loader2, Shield,
  AlertCircle, XCircle
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   PROFESSIONAL CV HTML GENERATOR
   ───────────────────────────────────────────────────────────── */
const generateProfessionalHTML = (formData) => {
  const {
    fullName, email, phone, location, linkedin, portfolio,
    summary, experiences, education, skills, certifications,
    languages, projects,
  } = formData;

  const fs  = skills.filter(s => s.trim());
  const fc  = certifications.filter(c => c.trim());
  const fl  = languages.filter(l => l.trim());
  const fp  = projects.filter(p => p.name.trim());
  const fex = experiences.filter(e => e.title.trim() || e.company.trim());
  const fed = education.filter(e => e.degree.trim() || e.institution.trim());

  const initials = (fullName || 'YN').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${fullName || 'Resume'} — CV</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{
    --navy:#0d1b2a;--blue:#1a56db;--blue-light:#e8f0fe;
    --teal:#0ea5e9;--text:#1e293b;--muted:#64748b;
    --border:#e2e8f0;--white:#ffffff;--bg:#f8fafc;
    --accent:#f59e0b;
  }
  body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);line-height:1.6;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  a{color:var(--blue);text-decoration:none}

  .page{max-width:960px;margin:32px auto;background:var(--white);border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.12)}

  .hd{background:linear-gradient(135deg,var(--navy) 0%,#162032 60%,#1e3a5f 100%);padding:44px 52px 36px;display:flex;align-items:center;gap:32px;position:relative;overflow:hidden}
  .hd::before{content:'';position:absolute;right:-60px;top:-60px;width:280px;height:280px;border-radius:50%;background:rgba(26,86,219,.18);pointer-events:none}
  .hd::after{content:'';position:absolute;right:60px;bottom:-80px;width:180px;height:180px;border-radius:50%;background:rgba(14,165,233,.12);pointer-events:none}
  .avatar{width:84px;height:84px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--teal));display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-size:28px;font-weight:700;color:var(--white);flex-shrink:0;border:3px solid rgba(255,255,255,.2);position:relative;z-index:1}
  .hd-info{flex:1;position:relative;z-index:1}
  .hd-name{font-family:'Playfair Display',serif;font-size:36px;font-weight:700;color:var(--white);letter-spacing:-.5px;line-height:1.1}
  .hd-role{font-size:15px;font-weight:400;color:rgba(255,255,255,.65);margin-top:6px;letter-spacing:.3px}
  .hd-contacts{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:18px}
  .hd-ct{display:flex;align-items:center;gap:7px;font-size:13px;color:rgba(255,255,255,.75)}
  .hd-ct svg{width:13px;height:13px;stroke:var(--teal);flex-shrink:0}

  .body{display:grid;grid-template-columns:260px 1fr}

  .left{background:#f1f5f9;padding:36px 28px;border-right:1px solid var(--border)}
  .left-section{margin-bottom:32px}
  .left-section:last-child{margin-bottom:0}
  .left-title{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:2px;color:var(--blue);margin-bottom:14px;display:flex;align-items:center;gap:8px}
  .left-title::after{content:'';flex:1;height:1px;background:var(--blue);opacity:.25}

  .skill-chip{display:inline-flex;align-items:center;background:var(--white);border:1px solid var(--border);border-radius:6px;font-size:12.5px;font-weight:500;padding:4px 10px;margin:3px 3px 3px 0;color:var(--text)}
  .skill-chip span{width:6px;height:6px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--teal));margin-right:6px;flex-shrink:0}

  .cert-item,.lang-item{display:flex;align-items:flex-start;gap:8px;margin-bottom:10px;font-size:13px;color:var(--text)}
  .cert-item::before{content:'✦';color:var(--blue);font-size:9px;margin-top:3px;flex-shrink:0}
  .lang-item::before{content:'◆';color:var(--teal);font-size:9px;margin-top:3px;flex-shrink:0}

  .right{padding:40px 44px}
  .section{margin-bottom:36px}
  .section:last-child{margin-bottom:0}
  .sec-title{font-family:'Playfair Display',serif;font-size:17px;font-weight:600;color:var(--navy);margin-bottom:18px;display:flex;align-items:center;gap:10px}
  .sec-title::after{content:'';flex:1;height:2px;background:linear-gradient(90deg,var(--blue) 0%,transparent 100%);border-radius:2px}

  .summary-text{font-size:14px;color:var(--muted);line-height:1.75;background:var(--blue-light);border-left:3px solid var(--blue);padding:14px 16px;border-radius:0 8px 8px 0}

  .exp-item{position:relative;padding-left:20px;margin-bottom:22px}
  .exp-item::before{content:'';position:absolute;left:0;top:7px;width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--teal));flex-shrink:0}
  .exp-item::after{content:'';position:absolute;left:3px;top:18px;width:2px;height:calc(100% - 14px);background:var(--border)}
  .exp-item:last-child::after{display:none}
  .exp-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
  .exp-title{font-weight:600;font-size:14.5px;color:var(--navy)}
  .exp-date{font-size:12px;color:var(--muted);white-space:nowrap;background:#f1f5f9;padding:2px 10px;border-radius:20px}
  .exp-company{font-size:13px;color:var(--blue);font-weight:500;margin:3px 0 8px}
  .exp-ach{list-style:none;padding:0}
  .exp-ach li{font-size:13px;color:var(--muted);padding-left:16px;position:relative;margin-bottom:5px;line-height:1.55}
  .exp-ach li::before{content:'›';position:absolute;left:0;color:var(--teal);font-weight:700;font-size:15px;line-height:1.3}

  .edu-item{background:#f8fafc;border:1px solid var(--border);border-radius:10px;padding:14px 18px;margin-bottom:12px}
  .edu-degree{font-weight:600;font-size:14px;color:var(--navy)}
  .edu-inst{font-size:13px;color:var(--blue);margin:3px 0}
  .edu-meta{font-size:12px;color:var(--muted);display:flex;gap:12px;flex-wrap:wrap}

  .proj-item{border:1px solid var(--border);border-radius:10px;padding:14px 18px;margin-bottom:12px;position:relative;overflow:hidden}
  .proj-item::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,var(--blue),var(--teal))}
  .proj-name{font-weight:600;font-size:14px;color:var(--navy);display:flex;justify-content:space-between;align-items:center}
  .proj-link{font-size:12px;color:var(--blue)}
  .proj-tech{font-size:12px;color:var(--teal);margin:4px 0 6px;font-weight:500}
  .proj-desc{font-size:13px;color:var(--muted);line-height:1.55}

  .footer{text-align:center;padding:14px;font-size:11.5px;color:var(--muted);background:var(--bg);border-top:1px solid var(--border)}

  @media print{body{background:white;margin:0}.page{margin:0;border-radius:0;box-shadow:none}}

  @media(max-width:700px){
    .hd{flex-direction:column;align-items:flex-start;padding:28px 24px 24px;gap:16px}
    .hd-name{font-size:26px}
    .body{grid-template-columns:1fr}
    .left{border-right:none;border-bottom:1px solid var(--border);padding:24px 20px}
    .right{padding:24px 20px}
  }
</style>
</head>
<body>
<div class="page">

  <div class="hd">
    <div class="avatar">${initials}</div>
    <div class="hd-info">
      <div class="hd-name">${fullName || 'Your Full Name'}</div>
      ${fex[0]?.title ? `<div class="hd-role">${fex[0].title}${fex[0].company ? ' · ' + fex[0].company : ''}</div>` : '<div class="hd-role">Professional Resume</div>'}
      <div class="hd-contacts">
        ${email    ? `<div class="hd-ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>${email}</div>` : ''}
        ${phone    ? `<div class="hd-ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.02 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>${phone}</div>` : ''}
        ${location ? `<div class="hd-ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>${location}</div>` : ''}
        ${linkedin ? `<div class="hd-ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>${linkedin}</div>` : ''}
        ${portfolio? `<div class="hd-ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>${portfolio}</div>` : ''}
      </div>
    </div>
  </div>

  <div class="body">
    <div class="left">
      ${fs.length > 0 ? `
      <div class="left-section">
        <div class="left-title">Core Skills</div>
        <div>${fs.map(s => `<div class="skill-chip"><span></span>${s}</div>`).join('')}</div>
      </div>` : ''}
      ${fc.length > 0 ? `
      <div class="left-section">
        <div class="left-title">Certifications</div>
        ${fc.map(c => `<div class="cert-item">${c}</div>`).join('')}
      </div>` : ''}
      ${fl.length > 0 ? `
      <div class="left-section">
        <div class="left-title">Languages</div>
        ${fl.map(l => `<div class="lang-item">${l}</div>`).join('')}
      </div>` : ''}
    </div>

    <div class="right">
      ${summary ? `
      <div class="section">
        <div class="sec-title">Professional Summary</div>
        <div class="summary-text">${summary}</div>
      </div>` : ''}
      ${fex.length > 0 ? `
      <div class="section">
        <div class="sec-title">Work Experience</div>
        ${fex.map(exp => `
        <div class="exp-item">
          <div class="exp-top">
            <div class="exp-title">${exp.title}</div>
            <div class="exp-date">${exp.startDate || ''}${exp.startDate ? ' – ' : ''}${exp.current ? 'Present' : exp.endDate || ''}</div>
          </div>
          <div class="exp-company">${exp.company}${exp.location ? ' · ' + exp.location : ''}</div>
          ${exp.achievements.filter(a => a.trim()).length > 0 ? `<ul class="exp-ach">${exp.achievements.filter(a => a.trim()).map(a => `<li>${a}</li>`).join('')}</ul>` : ''}
        </div>`).join('')}
      </div>` : ''}
      ${fed.length > 0 ? `
      <div class="section">
        <div class="sec-title">Education</div>
        ${fed.map(edu => `
        <div class="edu-item">
          <div class="edu-degree">${edu.degree}</div>
          <div class="edu-inst">${edu.institution}${edu.location ? ' · ' + edu.location : ''}</div>
          <div class="edu-meta">
            ${edu.graduationYear ? `<span>📅 ${edu.graduationYear}</span>` : ''}
            ${edu.grade ? `<span>🎓 GPA: ${edu.grade}</span>` : ''}
          </div>
        </div>`).join('')}
      </div>` : ''}
      ${fp.length > 0 ? `
      <div class="section">
        <div class="sec-title">Projects</div>
        ${fp.map(p => `
        <div class="proj-item">
          <div class="proj-name">
            <span>${p.name}</span>
            ${p.link ? `<a class="proj-link" href="${p.link}" target="_blank">🔗 View</a>` : ''}
          </div>
          ${p.technologies ? `<div class="proj-tech">⚙ ${p.technologies}</div>` : ''}
          ${p.description ? `<div class="proj-desc">${p.description}</div>` : ''}
        </div>`).join('')}
      </div>` : ''}
    </div>
  </div>

  <div class="footer">Generated by Career Copilot AI · Professional Resume Builder</div>
</div>
</body>
</html>`;
};

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────────── */
const ResumeBuilder = () => {
  const [saving, setSaving]       = useState(false);
  const [generating, setGenerating] = useState(false);
  const [user, setUser]           = useState(null);
  const [savedCVs, setSavedCVs]   = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState('personal');
  const [validationErrors, setValidationErrors] = useState([]);
  const [showValidationModal, setShowValidationModal] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', location: '',
    linkedin: '', portfolio: '', summary: '',
    experiences:    [{ id: 1, title: '', company: '', location: '', startDate: '', endDate: '', current: false, achievements: [''] }],
    education:      [{ id: 1, degree: '', institution: '', location: '', graduationYear: '', grade: '' }],
    skills:         [''],
    certifications: [''],
    languages:      [''],
    projects:       [{ id: 1, name: '', description: '', technologies: '', link: '' }],
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (!authAPI.isAuthenticated()) { navigate('/login'); return; }
    fetchUserData();
    fetchSavedCVs();
  }, [navigate]);

  const fetchUserData = async () => {
    try {
      const res = await resumeAPI.getUserProfile();
      if (res.data.success) {
        const u = res.data.user;
        setUser(u);
        setFormData(prev => ({ ...prev, fullName: u.name || '', email: u.email || '', phone: u.phone || '', location: u.location || '' }));
      }
    } catch (e) { console.error(e); }
  };

  const fetchSavedCVs = async () => {
    try {
      const res = await resumeAPI.getUserCVs();
      if (res.data.success) setSavedCVs(res.data.data);
    } catch (e) { console.error(e); }
  };

  /* ─────────────────────────────────────────────────────────────
     VALIDATION FUNCTION
     ───────────────────────────────────────────────────────────── */
  const validateCV = () => {
    const errors = [];

    // 1. REQUIRED: Full Name
    if (!formData.fullName.trim()) {
      errors.push({ field: 'personal', message: 'Full Name is required' });
    }

    // 2. REQUIRED: At least one skill
    const hasSkills = formData.skills.some(s => s.trim());
    if (!hasSkills) {
      errors.push({ field: 'skills', message: 'Add at least one skill' });
    }

    // 3. REQUIRED: At least one work experience with title AND company
    const hasValidExperience = formData.experiences.some(exp => exp.title.trim() && exp.company.trim());
    if (!hasValidExperience) {
      errors.push({ field: 'experience', message: 'Add at least one work experience with Job Title and Company' });
    }

    // 4. RECOMMENDED: Professional Summary (warning only)
    if (!formData.summary.trim()) {
      errors.push({ field: 'summary', message: 'Professional Summary is recommended (optional but helps recruiters)', isWarning: true });
    }

    // 5. RECOMMENDED: Education (warning only)
    const hasValidEducation = formData.education.some(edu => edu.degree.trim() || edu.institution.trim());
    if (!hasValidEducation) {
      errors.push({ field: 'education', message: 'Education section is recommended (optional)', isWarning: true });
    }

    return errors;
  };

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    // Small delay to allow DOM update
    setTimeout(() => {
      const element = document.querySelector(`[data-section="${sectionId}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  /* ── Helpers ── */
  const fd = (key, val) => setFormData(prev => ({ ...prev, [key]: val }));

  // Experiences
  const addExperience    = () => fd('experiences', [...formData.experiences, { id: Date.now(), title: '', company: '', location: '', startDate: '', endDate: '', current: false, achievements: [''] }]);
  const updateExperience = (id, k, v) => fd('experiences', formData.experiences.map(e => e.id === id ? { ...e, [k]: v } : e));
  const removeExperience = (id)       => fd('experiences', formData.experiences.filter(e => e.id !== id));
  const addAchievement   = (expId)    => fd('experiences', formData.experiences.map(e => e.id === expId ? { ...e, achievements: [...e.achievements, ''] } : e));
  const updateAchievement= (expId, i, v) => fd('experiences', formData.experiences.map(e => e.id === expId ? { ...e, achievements: e.achievements.map((a, idx) => idx === i ? v : a) } : e));
  const removeAchievement= (expId, i) => fd('experiences', formData.experiences.map(e => e.id === expId ? { ...e, achievements: e.achievements.filter((_, idx) => idx !== i) } : e));

  // Education
  const addEducation    = () => fd('education', [...formData.education, { id: Date.now(), degree: '', institution: '', location: '', graduationYear: '', grade: '' }]);
  const updateEducation = (id, k, v) => fd('education', formData.education.map(e => e.id === id ? { ...e, [k]: v } : e));
  const removeEducation = (id)       => fd('education', formData.education.filter(e => e.id !== id));

  // Simple arrays
  const addItem    = (key, val='')  => fd(key, [...formData[key], val]);
  const updateItem = (key, i, v)    => fd(key, formData[key].map((x, idx) => idx === i ? v : x));
  const removeItem = (key, i)       => fd(key, formData[key].filter((_, idx) => idx !== i));

  // Projects
  const addProject    = () => fd('projects', [...formData.projects, { id: Date.now(), name: '', description: '', technologies: '', link: '' }]);
  const updateProject = (id, k, v) => fd('projects', formData.projects.map(p => p.id === id ? { ...p, [k]: v } : p));
  const removeProject = (id)       => fd('projects', formData.projects.filter(p => p.id !== id));

  const generateAISummary = async () => {
    setGenerating(true);
    try {
      const res = await resumeAPI.generateAISummary({
        skills: formData.skills.filter(s => s.trim()).join(', '),
        experience: formData.experiences.filter(e => e.title && e.company).map(e => `${e.title} at ${e.company}`).join(', '),
        currentRole: formData.experiences[0]?.title || '',
      });
      if (res.data.success) setFormData(prev => ({ ...prev, summary: res.data.summary }));
    } catch (e) { alert('Failed to generate AI summary'); }
    finally { setGenerating(false); }
  };

  const saveCV = async () => {
    const errors = validateCV();
    
    if (errors.length > 0) {
      const requiredErrors = errors.filter(e => !e.isWarning);
      if (requiredErrors.length > 0) {
        setValidationErrors(errors);
        setShowValidationModal(true);
        return;
      }
      // Show warnings but still allow save
      const confirmSave = window.confirm(
        `⚠️ Missing recommended sections:\n${errors.filter(e => e.isWarning).map(e => `• ${e.message}`).join('\n')}\n\nDo you want to save anyway?`
      );
      if (!confirmSave) return;
    }
    
    setSaving(true);
    try {
      const res = await resumeAPI.saveCV({ 
        htmlContent: generateProfessionalHTML(formData), 
        template: 'professional', 
        formData,
        title: `${formData.fullName || 'CV'} - ${new Date().toLocaleDateString()}`
      });
      if (res.data.success) { 
        setShowSuccess(true); 
        setTimeout(() => setShowSuccess(false), 5000); 
        fetchSavedCVs();
      }
    } catch (e) { alert('Failed to save CV: ' + (e.response?.data?.message || e.message)); }
    finally { setSaving(false); }
  };

  const downloadHTML = () => {
    const errors = validateCV();
    const requiredErrors = errors.filter(e => !e.isWarning);
    
    if (requiredErrors.length > 0) {
      setValidationErrors(errors);
      setShowValidationModal(true);
      return;
    }
    
    const blob = new Blob([generateProfessionalHTML(formData)], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `${formData.fullName || 'Resume'}_CV.html`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
    alert('HTML file downloaded! Open in browser and press Ctrl+P → Save as PDF.');
  };

  const goToJobAnalysis = () => {
    localStorage.setItem('userCVData', JSON.stringify({ 
      fullName: formData.fullName, 
      email: formData.email, 
      skills: formData.skills.filter(s => s.trim()), 
      experiences: formData.experiences.filter(e => e.title && e.company), 
      summary: formData.summary, 
      timestamp: new Date().toISOString() 
    }));
    navigate('/smart-cv-analyzer');
  };

  /* ── Sections config ── */
  const sections = [
    { id: 'personal',   label: 'Personal',    icon: User, required: true },
    { id: 'summary',    label: 'Summary',     icon: FileText, required: false },
    { id: 'experience', label: 'Experience',  icon: Briefcase, required: true },
    { id: 'education',  label: 'Education',   icon: GraduationCap, required: false },
    { id: 'skills',     label: 'Skills',      icon: Code2, required: true },
    { id: 'projects',   label: 'Projects',    icon: FolderGit2, required: false },
  ];

  /* ── Shared input class ── */
  const inp = 'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all placeholder:text-slate-400';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 py-6 lg:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">

        {/* ── Success toast ── */}
        {showSuccess && (
          <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-[slideInRight_.35s_ease-out]">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium text-sm">CV saved successfully!</span>
          </div>
        )}

        {/* ── Validation Modal ── */}
        {showValidationModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowValidationModal(false)}>
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl animate-[fadeIn_.25s_ease-out]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3 p-5 border-b border-red-100 bg-red-50 rounded-t-2xl">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-red-800">Cannot Save CV</h3>
                  <p className="text-sm text-red-600">Please complete required fields</p>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-slate-600 mb-3">The following information is required to create a professional CV:</p>
                <ul className="space-y-2">
                  {validationErrors.filter(e => !e.isWarning).map((error, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-red-600">
                      <XCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error.message}</span>
                      <button 
                        onClick={() => { setShowValidationModal(false); scrollToSection(error.field); }}
                        className="ml-auto text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Fix →
                      </button>
                    </li>
                  ))}
                </ul>
                {validationErrors.filter(e => e.isWarning).length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <p className="text-xs text-amber-600 mb-2">⚠️ Recommended (optional):</p>
                    <ul className="space-y-1">
                      {validationErrors.filter(e => e.isWarning).map((error, idx) => (
                        <li key={idx} className="text-xs text-amber-600 flex items-center gap-2">
                          <span>•</span> {error.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="p-5 pt-0">
                <button
                  onClick={() => setShowValidationModal(false)}
                  className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-medium"
                >
                  Got it, I'll fix it
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Page header ── */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-100 rounded-full px-4 py-1.5 mb-4">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-700">Professional Resume Builder</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-2 tracking-tight">
            Build Your Professional CV
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto">
            ATS-optimized, recruiter-ready — fill in your details and download in seconds
          </p>
          {/* Required fields indicator */}
          <div className="flex justify-center gap-3 mt-3 text-xs">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-500 rounded-full"></span> Required</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-amber-400 rounded-full"></span> Recommended</span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 items-start">

          {/* ═══════════════════════════════
              LEFT — EDITOR
          ═══════════════════════════════ */}
          <div className="xl:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

              {/* Section tabs — scrollable on mobile */}
              <div className="border-b border-slate-100 bg-slate-50/70 px-3 py-2.5 overflow-x-auto">
                <div className="flex gap-1 min-w-max sm:min-w-0 sm:flex-wrap">
                  {sections.map(({ id, label, icon: Icon, required }) => (
                    <button
                      key={id}
                      onClick={() => setActiveSection(id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                        activeSection === id
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                          : 'text-slate-600 hover:bg-white hover:shadow-sm'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {label}
                      {required && <span className="text-[10px] ml-0.5 text-red-400">*</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 sm:p-6" data-section="personal">
                {/* ── Required Fields Indicator in each section ── */}
                <div className="text-right text-[10px] text-slate-400 mb-2">
                  <span className="text-red-500">*</span> Required field
                </div>

                {/* ── PERSONAL ── */}
                {activeSection === 'personal' && (
                  <div className="animate-[fadeIn_.25s_ease-out]">
                    <SectionHeading icon={<User className="w-5 h-5 text-blue-600" />} title="Personal Information" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <Field label="Full Name *" required>
                        <input 
                          className={`${inp} ${!formData.fullName.trim() ? 'border-red-300 bg-red-50/30' : ''}`} 
                          placeholder="e.g. Sarah Johnson" 
                          value={formData.fullName} 
                          onChange={e => fd('fullName', e.target.value)} 
                        />
                        {!formData.fullName.trim() && (
                          <p className="text-xs text-red-500 mt-1">Full name is required</p>
                        )}
                      </Field>
                      <Field label="Email Address">
                        <input type="email" className={inp} placeholder="sarah@example.com" value={formData.email} onChange={e => fd('email', e.target.value)} />
                      </Field>
                      <Field label="Phone Number">
                        <input type="tel" className={inp} placeholder="+1 234 567 8900" value={formData.phone} onChange={e => fd('phone', e.target.value)} />
                      </Field>
                      <Field label="Location">
                        <input className={inp} placeholder="New York, NY" value={formData.location} onChange={e => fd('location', e.target.value)} />
                      </Field>
                      <Field label="LinkedIn URL">
                        <input className={inp} placeholder="linkedin.com/in/sarahjohnson" value={formData.linkedin} onChange={e => fd('linkedin', e.target.value)} />
                      </Field>
                      <Field label="Portfolio / GitHub">
                        <input className={inp} placeholder="github.com/sarahjohnson" value={formData.portfolio} onChange={e => fd('portfolio', e.target.value)} />
                      </Field>
                    </div>
                  </div>
                )}

                {/* ── SUMMARY ── */}
                {activeSection === 'summary' && (
                  <div className="animate-[fadeIn_.25s_ease-out]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <SectionHeading icon={<FileText className="w-5 h-5 text-blue-600" />} title="Professional Summary" noBorder />
                      <button
                        onClick={generateAISummary}
                        disabled={generating}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all shadow-sm disabled:opacity-60"
                      >
                        {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        {generating ? 'Generating…' : 'Generate with AI'}
                      </button>
                    </div>
                    <textarea
                      rows={7}
                      value={formData.summary}
                      onChange={e => fd('summary', e.target.value)}
                      className={`${inp} resize-none`}
                      placeholder="Write a compelling professional summary highlighting your key strengths, achievements, and career goals…"
                    />
                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" /> Tip: Fill in your skills & experience first, then use "Generate with AI" for best results.
                    </p>
                  </div>
                )}

                {/* ── EXPERIENCE ── */}
                {activeSection === 'experience' && (
                  <div className="animate-[fadeIn_.25s_ease-out]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <SectionHeading icon={<Briefcase className="w-5 h-5 text-blue-600" />} title="Work Experience *" noBorder />
                      <button onClick={addExperience} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-all">
                        <Plus className="w-4 h-4" /> Add Position
                      </button>
                    </div>
                    
                    {/* Experience validation warning */}
                    {!formData.experiences.some(exp => exp.title.trim() && exp.company.trim()) && (
                      <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        <p className="text-xs text-amber-700">At least one work experience with Job Title and Company is required</p>
                      </div>
                    )}
                    
                    <div className="space-y-4">
                      {formData.experiences.map((exp, expIdx) => {
                        const hasTitle = exp.title.trim();
                        const hasCompany = exp.company.trim();
                        const isInvalid = !hasTitle || !hasCompany;
                        return (
                          <div key={exp.id} className={`border rounded-xl overflow-hidden ${isInvalid ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'}`}>
                            <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Position {expIdx + 1}</span>
                              {formData.experiences.length > 1 && (
                                <button onClick={() => removeExperience(exp.id)} className="text-red-400 hover:text-red-600 flex items-center gap-1 text-xs">
                                  <Trash2 className="w-3 h-3" /> Remove
                                </button>
                              )}
                            </div>
                            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <input 
                                  className={`${inp} ${!hasTitle ? 'border-amber-300' : ''}`} 
                                  placeholder="Job Title *" 
                                  value={exp.title} 
                                  onChange={e => updateExperience(exp.id, 'title', e.target.value)} 
                                />
                                {!hasTitle && <p className="text-xs text-amber-500 mt-1">Required</p>}
                              </div>
                              <div>
                                <input 
                                  className={`${inp} ${!hasCompany ? 'border-amber-300' : ''}`} 
                                  placeholder="Company Name *" 
                                  value={exp.company} 
                                  onChange={e => updateExperience(exp.id, 'company', e.target.value)} 
                                />
                                {!hasCompany && <p className="text-xs text-amber-500 mt-1">Required</p>}
                              </div>
                              <input className={inp} placeholder="Location (e.g. Remote / New York)" value={exp.location} onChange={e => updateExperience(exp.id, 'location', e.target.value)} />
                              <div className="flex gap-2">
                                <input className={inp} placeholder="Start Date" value={exp.startDate} onChange={e => updateExperience(exp.id, 'startDate', e.target.value)} />
                                <input className={inp} placeholder="End Date" value={exp.endDate} onChange={e => updateExperience(exp.id, 'endDate', e.target.value)} disabled={exp.current} />
                              </div>
                              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer col-span-full">
                                <input type="checkbox" checked={exp.current} onChange={e => updateExperience(exp.id, 'current', e.target.checked)} className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500" />
                                Currently working here
                              </label>
                            </div>
                            <div className="px-4 pb-4">
                              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Key Achievements</p>
                              {exp.achievements.map((ach, i) => (
                                <div key={i} className="flex gap-2 mb-2">
                                  <span className="mt-2.5 text-blue-400 font-bold text-sm flex-shrink-0">›</span>
                                  <input
                                    className={`${inp} flex-1`}
                                    placeholder={`Achievement or responsibility ${i + 1}`}
                                    value={ach}
                                    onChange={e => updateAchievement(exp.id, i, e.target.value)}
                                  />
                                  {exp.achievements.length > 1 && (
                                    <button onClick={() => removeAchievement(exp.id, i)} className="text-slate-300 hover:text-red-400 text-lg leading-none flex-shrink-0 mt-1">×</button>
                                  )}
                                </div>
                              ))}
                              <button onClick={() => addAchievement(exp.id)} className="text-xs text-blue-600 hover:text-blue-700 font-medium mt-1">+ Add achievement</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── EDUCATION ── */}
                {activeSection === 'education' && (
                  <div className="animate-[fadeIn_.25s_ease-out]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <SectionHeading icon={<GraduationCap className="w-5 h-5 text-blue-600" />} title="Education" noBorder />
                      <button onClick={addEducation} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-all">
                        <Plus className="w-4 h-4" /> Add Education
                      </button>
                    </div>
                    <div className="space-y-4">
                      {formData.education.map((edu, eduIdx) => (
                        <div key={edu.id} className="border border-slate-200 rounded-xl overflow-hidden">
                          <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Education {eduIdx + 1}</span>
                            {formData.education.length > 1 && (
                              <button onClick={() => removeEducation(edu.id)} className="text-red-400 hover:text-red-600 flex items-center gap-1 text-xs">
                                <Trash2 className="w-3 h-3" /> Remove
                              </button>
                            )}
                          </div>
                          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input className={inp} placeholder="Degree / Qualification" value={edu.degree} onChange={e => updateEducation(edu.id, 'degree', e.target.value)} />
                            <input className={inp} placeholder="Institution Name" value={edu.institution} onChange={e => updateEducation(edu.id, 'institution', e.target.value)} />
                            <input className={inp} placeholder="Location (City, Country)" value={edu.location} onChange={e => updateEducation(edu.id, 'location', e.target.value)} />
                            <input className={inp} placeholder="Graduation Year (e.g. 2022)" value={edu.graduationYear} onChange={e => updateEducation(edu.id, 'graduationYear', e.target.value)} />
                            <input className={inp} placeholder="Grade / GPA (optional)" value={edu.grade} onChange={e => updateEducation(edu.id, 'grade', e.target.value)} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── SKILLS ── */}
                {activeSection === 'skills' && (
                  <div className="animate-[fadeIn_.25s_ease-out] space-y-8">
                    {/* Skills validation warning */}
                    {!formData.skills.some(s => s.trim()) && (
                      <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        <p className="text-xs text-amber-700">Add at least one skill (required)</p>
                      </div>
                    )}
                    
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <SectionHeading icon={<Code2 className="w-4 h-4 text-blue-600" />} title="Technical Skills *" noBorder small />
                        <button onClick={() => addItem('skills')} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">+ Add Skill</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.skills.map((skill, i) => (
                          <div key={i} className="flex items-center gap-1 bg-blue-50 border border-blue-100 rounded-full px-3 py-1.5">
                            <input
                              value={skill}
                              onChange={e => updateItem('skills', i, e.target.value)}
                              className="bg-transparent outline-none text-sm w-24 sm:w-28 text-blue-700 placeholder:text-blue-300"
                              placeholder="e.g. React.js"
                            />
                            <button onClick={() => removeItem('skills', i)} className="text-blue-300 hover:text-red-400 text-base leading-none">×</button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Certifications */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <SectionHeading icon={<Award className="w-4 h-4 text-blue-600" />} title="Certifications" noBorder small />
                        <button onClick={() => addItem('certifications')} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">+ Add Certification</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.certifications.map((cert, i) => (
                          <div key={i} className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1.5">
                            <input
                              value={cert}
                              onChange={e => updateItem('certifications', i, e.target.value)}
                              className="bg-transparent outline-none text-sm w-32 sm:w-36 text-emerald-700 placeholder:text-emerald-300"
                              placeholder="e.g. AWS Certified"
                            />
                            <button onClick={() => removeItem('certifications', i)} className="text-emerald-300 hover:text-red-400 text-base leading-none">×</button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Languages */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <SectionHeading icon={<Languages className="w-4 h-4 text-blue-600" />} title="Languages" noBorder small />
                        <button onClick={() => addItem('languages')} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">+ Add Language</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.languages.map((lang, i) => (
                          <div key={i} className="flex items-center gap-1 bg-purple-50 border border-purple-100 rounded-full px-3 py-1.5">
                            <input
                              value={lang}
                              onChange={e => updateItem('languages', i, e.target.value)}
                              className="bg-transparent outline-none text-sm w-32 sm:w-36 text-purple-700 placeholder:text-purple-300"
                              placeholder="e.g. English (Fluent)"
                            />
                            <button onClick={() => removeItem('languages', i)} className="text-purple-300 hover:text-red-400 text-base leading-none">×</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── PROJECTS ── */}
                {activeSection === 'projects' && (
                  <div className="animate-[fadeIn_.25s_ease-out]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <SectionHeading icon={<FolderGit2 className="w-5 h-5 text-blue-600" />} title="Projects" noBorder />
                      <button onClick={addProject} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-all">
                        <Plus className="w-4 h-4" /> Add Project
                      </button>
                    </div>
                    <div className="space-y-4">
                      {formData.projects.map((proj, projIdx) => (
                        <div key={proj.id} className="border border-slate-200 rounded-xl overflow-hidden">
                          <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Project {projIdx + 1}</span>
                            {formData.projects.length > 1 && (
                              <button onClick={() => removeProject(proj.id)} className="text-red-400 hover:text-red-600 flex items-center gap-1 text-xs">
                                <Trash2 className="w-3 h-3" /> Remove
                              </button>
                            )}
                          </div>
                          <div className="p-4 grid grid-cols-1 gap-3">
                            <input className={inp} placeholder="Project Name" value={proj.name} onChange={e => updateProject(proj.id, 'name', e.target.value)} />
                            <input className={inp} placeholder="Technologies Used (e.g. React, Node.js, MongoDB)" value={proj.technologies} onChange={e => updateProject(proj.id, 'technologies', e.target.value)} />
                            <textarea className={`${inp} resize-none`} rows={3} placeholder="Brief description of the project, your role, and key outcomes…" value={proj.description} onChange={e => updateProject(proj.id, 'description', e.target.value)} />
                            <input className={inp} placeholder="Live URL or GitHub link (optional)" value={proj.link} onChange={e => updateProject(proj.id, 'link', e.target.value)} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Action Buttons ── */}
                <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-6 border-t border-slate-100">
                  <button
                    onClick={saveCV}
                    disabled={saving}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all flex items-center justify-center gap-2 shadow-sm shadow-blue-200 disabled:opacity-60 text-sm"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? 'Saving…' : 'Save CV'}
                  </button>
                  <button
                    onClick={downloadHTML}
                    className="flex-1 px-4 py-3 bg-emerald-500 text-white font-medium rounded-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" /> Download CV
                  </button>
                </div>

                {/* Required fields summary */}
                <div className="mt-4 text-center text-[10px] text-slate-400">
                  <span className="text-red-500">*</span> Required fields: Full Name, Work Experience (at least 1), Skills (at least 1)
                </div>

              </div>
            </div>
          </div>

          {/* ═══════════════════════════════
              RIGHT — SIDEBAR
          ═══════════════════════════════ */}
          <div className="xl:col-span-1 space-y-5 xl:sticky xl:top-24">

            {/* Validation Status Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-blue-600" /> 
                  CV Completion Status
                </h3>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Full Name</span>
                  {formData.fullName.trim() ? 
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> : 
                    <XCircle className="w-4 h-4 text-red-400" />
                  }
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Work Experience (Title + Company)</span>
                  {formData.experiences.some(e => e.title.trim() && e.company.trim()) ? 
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> : 
                    <XCircle className="w-4 h-4 text-red-400" />
                  }
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Skills (min 1)</span>
                  {formData.skills.some(s => s.trim()) ? 
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> : 
                    <XCircle className="w-4 h-4 text-red-400" />
                  }
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Professional Summary</span>
                  {formData.summary.trim() ? 
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> : 
                    <div className="text-amber-500 text-xs">Recommended</div>
                  }
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Education</span>
                  {formData.education.some(e => e.degree.trim() || e.institution.trim()) ? 
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> : 
                    <div className="text-amber-500 text-xs">Recommended</div>
                  }
                </div>
                
                <div className="pt-3 mt-2 border-t border-slate-100">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    {(() => {
                      const requiredComplete = [
                        formData.fullName.trim(),
                        formData.experiences.some(e => e.title.trim() && e.company.trim()),
                        formData.skills.some(s => s.trim())
                      ].filter(Boolean).length;
                      const percentage = (requiredComplete / 3) * 100;
                      return (
                        <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                      );
                    })()}
                  </div>
                  <p className="text-xs text-center text-slate-500 mt-2">
                    {formData.fullName.trim() && 
                     formData.experiences.some(e => e.title.trim() && e.company.trim()) && 
                     formData.skills.some(s => s.trim()) 
                      ? "✅ Ready to save!" 
                      : "⚠️ Complete required fields to save"}
                  </p>
                </div>
              </div>
            </div>

            {/* Preview card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
                  <Eye className="w-4 h-4 text-blue-600" /> CV Preview
                </h3>
                <button onClick={() => setShowPreview(!showPreview)} className="text-xs font-medium text-blue-600 hover:text-blue-700">
                  {showPreview ? 'Hide' : 'Show'}
                </button>
              </div>

              {showPreview ? (
                <div className="p-4 max-h-96 overflow-y-auto">
                  <div className="bg-slate-900 rounded-lg p-3 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {(formData.fullName || 'YN').split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white text-xs font-semibold">{formData.fullName || 'Your Name'}</p>
                        <p className="text-slate-400 text-[10px]">{formData.email || 'email@example.com'}</p>
                      </div>
                    </div>
                    {formData.location && <p className="text-slate-400 text-[10px] mt-1.5 flex items-center gap-1"><MapPin className="w-2.5 h-2.5" />{formData.location}</p>}
                  </div>
                  {formData.summary && (
                    <div className="mb-3">
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Summary</p>
                      <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-3">{formData.summary}</p>
                    </div>
                  )}
                  {formData.skills.filter(s=>s.trim()).length > 0 && (
                    <div className="mb-3">
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Skills</p>
                      <div className="flex flex-wrap gap-1">
                        {formData.skills.filter(s=>s.trim()).slice(0,8).map((s,i) => (
                          <span key={i} className="text-[10px] bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full font-medium">{s}</span>
                        ))}
                        {formData.skills.filter(s=>s.trim()).length > 8 && <span className="text-[10px] text-slate-400">+{formData.skills.filter(s=>s.trim()).length - 8} more</span>}
                      </div>
                    </div>
                  )}
                  {formData.experiences.filter(e=>e.title&&e.company).length > 0 && (
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Experience</p>
                      {formData.experiences.filter(e=>e.title&&e.company).slice(0,2).map(exp => (
                        <div key={exp.id} className="mb-1.5">
                          <p className="text-[11px] font-semibold text-slate-700">{exp.title || '—'}</p>
                          <p className="text-[10px] text-blue-600">{exp.company}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="px-5 py-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-6 h-6 text-blue-400" />
                  </div>
                  <p className="text-sm text-slate-500">Click "Show" to preview your CV data</p>
                </div>
              )}

              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                <span className="text-xs text-slate-500">ATS-optimized · Recruiter-ready template</span>
              </div>
            </div>

            {/* Saved CVs */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
                  <Save className="w-4 h-4 text-emerald-600" />
                  Saved CVs
                  <span className="ml-auto bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full">{savedCVs.length}</span>
                </h3>
              </div>
              {savedCVs.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <FileText className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm text-slate-400 font-medium">No saved CVs yet</p>
                  <p className="text-xs text-slate-300 mt-0.5">Save your first CV above!</p>
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {savedCVs.map(cv => (
                    <div key={cv._id} className="px-5 py-3 hover:bg-slate-50 transition-colors">
                      <p className="font-medium text-slate-800 text-sm truncate">{cv.title || 'My CV'}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{new Date(cv.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <div className="flex gap-3 mt-2">
                        <button onClick={() => window.open(cv.fileUrl, '_blank')} className="text-xs font-medium text-blue-600 hover:text-blue-700">View</button>
                        <button onClick={() => { if (cv.formData) setFormData(cv.formData); }} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">Load & Edit</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideInRight { from{opacity:0;transform:translateX(80px)} to{opacity:1;transform:translateX(0)} }
      `}</style>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   SMALL REUSABLE COMPONENTS
   ───────────────────────────────────────────────────────────── */
const Field = ({ label, children, required }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const SectionHeading = ({ icon, title, noBorder, small }) => (
  <div className={`flex items-center gap-2 ${small ? 'mb-0' : 'mb-5'}`}>
    {icon}
    <h3 className={`font-semibold text-slate-900 ${small ? 'text-sm' : 'text-base sm:text-lg'}`}>{title}</h3>
  </div>
);

export default ResumeBuilder;