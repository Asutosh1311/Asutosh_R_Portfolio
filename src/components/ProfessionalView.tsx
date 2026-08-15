/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Briefcase, 
  GraduationCap, 
  Terminal, 
  Database, 
  Map, 
  Mail, 
  Github, 
  Linkedin, 
  FileText, 
  Dribbble, 
  Globe, 
  ChevronRight, 
  ExternalLink, 
  Cpu, 
  LineChart,
  Code2,
  Trophy,
  Brain
} from 'lucide-react';
import { PROJECTS, EXPERIENCES, CERTIFICATIONS, SKILLS } from '../data';

interface ProfessionalViewProps {
  onUnlockSecret: () => void;
}

export default function ProfessionalView({ onUnlockSecret }: ProfessionalViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Triple click detector for name
  const clickCount = useRef(0);
  const lastClick = useRef(0);

  const handleNameClick = () => {
    const now = Date.now();
    if (now - lastClick.current < 3000) {
      clickCount.current += 1;
      if (clickCount.current >= 3) {
        onUnlockSecret();
        clickCount.current = 0;
      }
    } else {
      clickCount.current = 1;
    }
    lastClick.current = now;
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setFormSubmitted(true);
      setTimeout(() => {
        setFormSubmitted(false);
        setContactForm({ name: '', email: '', message: '' });
      }, 4000);
    }
  };

  const categories = ['All', 'Machine Learning', 'Data Analysis'];
  const filteredProjects = selectedCategory === 'All' 
    ? PROJECTS 
    : PROJECTS.filter(p => p.category === selectedCategory);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('asutoshrath2000@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500 selection:text-slate-950 overflow-x-hidden">
      {/* Background radial soft light */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-950/20 to-transparent pointer-events-none" />

      {/* Navigation bar */}
      <nav id="navbar" className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2.5 cursor-pointer select-none group"
            onClick={handleNameClick}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-teal-400/20 rounded-lg blur-xs animate-pulse" />
              <div className="relative w-9 h-9 rounded-lg bg-slate-900 border border-teal-500/40 flex items-center justify-center font-bold text-teal-400 transition-all duration-300 group-hover:border-teal-400 group-hover:bg-teal-505 group-hover:text-teal-300">
                <svg viewBox="0 0 100 100" className="w-5 h-5 stroke-current fill-none stroke-[8px]">
                  <polygon points="50,15 85,35 85,75 50,95 15,75 15,35" />
                  <polyline points="35,45 50,35 65,45 50,75 50,35" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-xs tracking-widest text-slate-100 font-bold group-hover:text-teal-400 transition-colors">
                ASUTOSH RATH
              </span>
              <span className="text-[9px] font-mono tracking-widest text-teal-500/60 uppercase">
                Data Intel Core
              </span>
            </div>
          </motion.div>

          <div className="hidden md:flex space-x-8 text-xs font-mono tracking-wider text-slate-400">
            <a href="#about" className="hover:text-teal-400 transition-colors">// ABOUT</a>
            <a href="#skills" className="hover:text-teal-400 transition-colors">// SKILLS</a>
            <a href="#projects" className="hover:text-teal-400 transition-colors">// PROJECTS</a>
            <a href="#experience" className="hover:text-teal-400 transition-colors">// EXPERIENCE</a>
            <a href="#certifications" className="hover:text-teal-400 transition-colors">// CERTIFICATIONS</a>
            <a href="#contact" className="hover:text-teal-400 transition-colors">// CONTACT</a>
          </div>

          <motion.a 
            href="#contact"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-4 py-1.5 border border-teal-500/30 rounded-full text-xs font-mono text-teal-400 bg-teal-500/5 hover:bg-teal-500/20 transition-all duration-300"
          >
            Work With Me
          </motion.a>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header id="home" className="relative min-h-[85vh] flex items-center px-6 pt-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
          {/* Main Info */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-teal-950/50 border border-teal-500/20 rounded-full text-teal-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              <span>Available for Summer opportunities</span>
            </div>

            <div className="space-y-4">
              <h1 
                onClick={handleNameClick}
                className="text-4xl sm:text-6xl font-bold tracking-tight select-none cursor-pointer group active:scale-[0.98] transition-transform"
                title="Double click? Triple click?"
              >
                <span className="text-slate-400 block text-lg font-mono tracking-widest uppercase mb-2 font-normal">
                  DATA ANALYST & ML DEV
                </span>
                <span className="bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent group-hover:from-teal-300 group-hover:to-teal-500 transition-all duration-500">
                  Asutosh Rath
                </span>
              </h1>
              <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed font-light">
                Builder. Explorer. Problem Solver.
              </p>
            </div>

            <p className="text-slate-400 max-w-xl text-base leading-relaxed">
              I enjoy understanding architecture, uncovering hidden relationships in data matrices, and designing elegant models. 
              My focus spans data intelligence, machine learning pipelines, robotics, and learning how everyday systems function.
            </p>

            {/* Subtle Hero Profiles indicator */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-slate-500">
              <a href="https://github.com/asutosh2000" target="_blank" rel="noreferrer" className="hover:text-teal-400 transition-colors flex items-center space-x-1">
                <span>GitHub</span>
                <span className="text-[9px] opacity-60">↗</span>
              </a>
              <span className="text-slate-800">•</span>
              <a href="https://linkedin.com/in/asutosh-rath" target="_blank" rel="noreferrer" className="hover:text-teal-400 transition-colors flex items-center space-x-1">
                <span>LinkedIn</span>
                <span className="text-[9px] opacity-60">↗</span>
              </a>
              <span className="text-slate-800">•</span>
              <a href="https://leetcode.com/u/asutosh2000" target="_blank" rel="noreferrer" className="hover:text-teal-400 transition-colors flex items-center space-x-1">
                <span>LeetCode</span>
                <span className="text-[9px] opacity-60">↗</span>
              </a>
              <span className="text-slate-800">•</span>
              <a href="https://www.hackerrank.com/profile/asutosh2000" target="_blank" rel="noreferrer" className="hover:text-teal-400 transition-colors flex items-center space-x-1">
                <span>HackerRank</span>
                <span className="text-[9px] opacity-60">↗</span>
              </a>
              <span className="text-slate-800">•</span>
              <a href="https://www.kaggle.com/asutosh2000" target="_blank" rel="noreferrer" className="hover:text-teal-400 transition-colors flex items-center space-x-1">
                <span>Kaggle</span>
                <span className="text-[9px] opacity-60">↗</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <a 
                href="#projects" 
                className="px-6 py-3 bg-slate-100 text-slate-950 font-semibold rounded-lg hover:bg-teal-400 hover:text-slate-950 transition-all duration-300 text-sm shadow-lg shadow-slate-950/40"
              >
                View Projects
              </a>
              <a 
                href="#contact" 
                className="px-6 py-3 bg-slate-900 border border-slate-800 text-slate-300 font-medium rounded-lg hover:border-teal-500/50 hover:bg-slate-950 transition-all duration-300 text-sm"
              >
                Download Resume
              </a>
            </div>
          </div>

          {/* Graphical decorative block */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 hover:scale-105 transition-transform duration-500">
              {/* Spinning technical bounds */}
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-teal-500/10 animate-spin" style={{ animationDuration: '60s' }} />
              <div className="absolute inset-4 rounded-full border border-slate-800" />
              <div className="absolute inset-10 rounded-full bg-gradient-to-tr from-slate-950 to-slate-900 flex flex-col items-center justify-center border border-slate-800/80 shadow-2xl overflow-hidden p-6 text-center">
                <Database className="w-12 h-12 text-teal-500 mb-4 animate-pulse" />
                <span className="font-mono text-[11px] text-teal-400 tracking-wider uppercase mb-1">Active Core</span>
                <span className="text-xs text-slate-400 leading-snug">Regression Models • Neural Networks • Cohort Analysis • SQL Pipelines</span>
                
                {/* Micro tech display lines */}
                <div className="absolute bottom-6 flex justify-center space-x-1 font-mono text-[8px] text-slate-600">
                  <span>SYS_STABLE: 100%</span>
                  <span>|</span>
                  <span>ML_PIPE: COMPLETED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ABOUT SECTION */}
      <section id="about" className="py-24 border-t border-slate-900 px-6 bg-slate-950/40">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start">
            <div className="md:sticky md:top-28">
              <h2 className="text-xs font-mono tracking-widest text-teal-400 uppercase">// ABOUT ME</h2>
              <h3 className="text-3xl font-bold tracking-tight text-slate-200 mt-2">The Transition</h3>
            </div>
            
            <div className="md:col-span-2 space-y-6 text-slate-400 text-base leading-relaxed">
              <p>
                Currently applying structured systems thinking within the <strong className="text-teal-400">Interior Design industry since May 2025</strong>. 
                This experience has developed my operational data structures, vendor-cost modeling, and meticulous coordination under strict project timelines.
              </p>
              <p>
                Previously, I executed structural client analytics as a <strong className="text-teal-400">Data Analytics Intern at Dakshah Analytics Academy (Aug 2024 – Jan 2025)</strong>,
                handling clean SQL aggregations, complex Power BI cross-filtering dashboards, and exploratory data validation.
              </p>
              <p>
                Driven by endless curiosity, I am transitioning rapidly into ML engineering and analytics architectures. Whether debugging multi-variable regression gradients, 
                optimizing query indexes, or wiring physical sensor nodes, I focus on the scientific truth of mechanics.
              </p>
              
              <div className="pt-4 grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 border border-slate-900 p-4 rounded-lg">
                  <div className="text-teal-400 font-mono text-2xl font-bold">5+</div>
                  <div className="text-xs text-slate-400 mt-1">Months Analytical Intern</div>
                </div>
                <div className="bg-slate-900/50 border border-slate-900 p-4 rounded-lg">
                  <div className="text-teal-400 font-mono text-2xl font-bold">12+</div>
                  <div className="text-xs text-slate-400 mt-1">Specialized ML Pipelines</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS SECTION */}
      <section id="skills" className="py-24 border-t border-slate-900 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-xs font-mono tracking-widest text-teal-400 uppercase">// EXPERT CAPABILITIES</h2>
            <h3 className="text-3xl font-bold tracking-tight text-slate-200">Technical Arsenal</h3>
            <p className="text-slate-400 max-w-lg mx-auto text-sm">
              Hover over a skill node to preview target proficiency and conceptual depth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SKILLS.map((skill) => (
              <motion.div
                key={skill.name}
                className="relative bg-slate-900/30 border border-slate-900 hover:border-teal-500/30 p-6 rounded-xl overflow-hidden transition-all duration-300"
                onMouseEnter={() => setHoveredSkill(skill.name)}
                onMouseLeave={() => setHoveredSkill(null)}
                whileHover={{ y: -4 }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs text-slate-500 font-mono block mb-1">{skill.category}</span>
                    <h4 className="text-lg font-semibold text-slate-200">{skill.name}</h4>
                  </div>
                  <div className="bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs px-2 py-0.5 rounded font-mono">
                    {skill.rating}%
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1 bg-slate-950 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-linear-to-r from-teal-500 to-cyan-400"
                    initial={{ width: 0 }}
                    animate={{ width: hoveredSkill === skill.name ? `${skill.rating}%` : '5%' }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
                
                <div className="mt-4 text-[11px] font-mono text-slate-500 flex justify-between items-center">
                  <span>STABLE NODE</span>
                  <span>PRO_LVL {Math.round(skill.rating / 10)}.0</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS SECTION */}
      <section id="projects" className="py-24 border-t border-slate-900 px-6 bg-slate-950/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-12 gap-6">
            <div className="space-y-4">
              <h2 className="text-xs font-mono tracking-widest text-teal-400 uppercase">// PRACTICAL SYSTEM PROJECTS</h2>
              <h3 className="text-3xl font-bold tracking-tight text-slate-200">Constructed Models</h3>
            </div>
            
            {/* Filter buttons */}
            <div className="flex space-x-2 border border-slate-900 rounded-full p-1 bg-slate-900/30 self-start">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 text-xs font-mono rounded-full tracking-wider transition-all duration-300 ${
                    selectedCategory === cat 
                      ? 'bg-teal-500 text-slate-950 font-bold' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <motion.div
                layout
                key={project.id}
                className="bg-slate-900/40 border border-slate-900 hover:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                {/* Card header */}
                <div className="p-6 space-y-4 flex-1">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-teal-400">// {project.category}</span>
                    <span className="text-slate-600">SYS_ID: {project.id.toUpperCase()}</span>
                  </div>

                  <h4 className="text-xl font-bold text-slate-100">{project.title}</h4>
                  <p className="text-sm text-slate-400">{project.description}</p>
                  
                  {/* Detailed Key learnings panel */}
                  <div className="space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-900/80">
                    <span className="font-mono text-[10px] uppercase text-teal-500 tracking-wider block font-bold">Key Insight</span>
                    <p className="text-xs text-slate-400 italic">
                      "{project.keyLearnings[0]}"
                    </p>
                  </div>
                </div>

                {/* Card footer */}
                <div className="p-6 pt-0 border-t border-slate-900/50 mt-4">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.technologies.map(tech => (
                      <span key={tech} className="px-2 py-0.5 text-[10px] font-mono bg-slate-950 border border-slate-900 text-slate-400 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex justify-between items-center text-xs font-mono pt-2">
                    <a 
                      href={project.githubUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1.5 text-slate-400 hover:text-teal-400 transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Code repository</span>
                    </a>
                    
                    <button 
                      onClick={() => alert(`This triggers a preview playground for ${project.title}. Code is fully mock integration.`)}
                      className="inline-flex items-center space-x-1 text-teal-400 hover:text-teal-300 font-bold"
                    >
                      <span>Interactive Demo</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERIENCE TIMELINE */}
      <section id="experience" className="py-24 border-t border-slate-900 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-xs font-mono tracking-widest text-teal-400 uppercase">// PROFESSIONAL PROGRESSION</h2>
            <h3 className="text-3xl font-bold tracking-tight text-slate-200">The Journey Map</h3>
          </div>

          <div className="relative border-l border-slate-800 ml-4 md:ml-32 space-y-16">
            {EXPERIENCES.map((exp, idx) => (
              <div key={exp.id} className="relative group pl-8">
                {/* Left side static marker */}
                <div className="absolute -left-10 top-0.5 hidden md:block w-24 text-right pr-4 font-mono text-xs text-slate-500">
                  {exp.period.split(' – ')[0]}
                </div>
                
                {/* Node icon */}
                <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full border-2 border-slate-950 bg-slate-900 flex items-center justify-center text-[10px] font-bold group-hover:border-teal-400 transition-all">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="font-mono text-xs text-teal-400 block md:hidden mb-2">{exp.period}</span>
                    <h4 className="text-xl font-bold text-slate-100 group-hover:text-teal-300 transition-colors">
                      {exp.role}
                    </h4>
                    <p className="text-xs font-mono text-slate-400">
                      {exp.company}
                    </p>
                  </div>

                  <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
                    {exp.description}
                  </p>

                  <ul className="space-y-2 max-w-xl">
                    {exp.highlights.map((hlt, hidx) => (
                      <li key={hidx} className="flex items-start text-xs text-slate-400">
                        <ChevronRight className="w-3.5 h-3.5 text-teal-500 shrink-0 mr-1 mt-0.5" />
                        <span>{hlt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS SECTION */}
      <section id="certifications" className="py-24 border-t border-slate-900 px-6 bg-slate-950/40">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-start">
            <div>
              <h2 className="text-xs font-mono tracking-widest text-teal-400 uppercase">// TRUSTED ACCREDITATIONS</h2>
              <h3 className="text-3xl font-bold tracking-tight text-slate-200 mt-2">Stanford & Coursera</h3>
            </div>
            
            <div className="md:col-span-2 space-y-6">
              {CERTIFICATIONS.map(cert => (
                <div key={cert.id} className="bg-slate-900/30 border border-slate-900 p-6 rounded-lg flex items-center justify-between hover:border-slate-800 transition-all">
                  <div className="space-y-1.5">
                    <h4 className="text-base font-semibold text-slate-200">{cert.title}</h4>
                    <p className="text-xs font-mono text-slate-400">{cert.issuer} • Issued {cert.year}</p>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg text-teal-500">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-24 border-t border-slate-900 px-6 relative">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          
          <div className="md:col-span-4 space-y-6">
            <h2 className="text-xs font-mono tracking-widest text-teal-400 uppercase">// INBOUND DISPATCH</h2>
            <h3 className="text-3xl font-bold tracking-tight text-slate-200">Start a Connection</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Open to learning alignments, consulting positions, data automation system builds, or discussing technical problems.
            </p>

            <div className="pt-4 space-y-3 font-mono text-xs">
              <div 
                onClick={handleCopyEmail}
                className="flex items-center space-x-2 text-slate-400 hover:text-teal-400 cursor-pointer p-2 bg-slate-900/30 rounded border border-slate-900 hover:border-slate-800 transition-all"
              >
                <Mail className="w-4 h-4 shrink-0 text-teal-500" />
                <span>asutoshrath2000@gmail.com</span>
                <span className="text-[10px] text-slate-600 block pl-2">
                  {copiedEmail ? 'COPIED!' : '(CLICK TO COPY)'}
                </span>
              </div>
              <div className="flex items-center space-x-2 text-slate-400 p-2 border border-transparent">
                <Map className="w-4 h-4 text-teal-500" />
                <span>Bhubaneswar, Odisha, India</span>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <label className="font-mono text-[10px] text-teal-400 uppercase tracking-widest block font-semibold">// CONNECT & EXPLORE PROFILES</label>
              <div className="flex flex-wrap gap-2.5">
                <a href="https://github.com/Asutosh1311" target="_blank" rel="noreferrer" className="px-3 py-2 bg-slate-900/50 border border-slate-900 text-slate-400 hover:text-teal-400 hover:border-teal-500/30 rounded-lg transition-all flex items-center space-x-1.5" title="GitHub">
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] font-mono">GitHub</span>
                </a>
                <a href="https://linkedin.com/in/asutosh1311" target="_blank" rel="noreferrer" className="px-3 py-2 bg-slate-900/50 border border-slate-900 text-slate-400 hover:text-teal-400 hover:border-teal-500/30 rounded-lg transition-all flex items-center space-x-1.5" title="LinkedIn">
                  <Linkedin className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] font-mono">LinkedIn</span>
                </a>
                <a href="https://leetcode.com/u/Asutosh1311" target="_blank" rel="noreferrer" className="px-3 py-2 bg-slate-900/50 border border-slate-900 text-slate-400 hover:text-teal-400 hover:border-teal-500/30 rounded-lg transition-all flex items-center space-x-1.5" title="LeetCode">
                  <Code2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] font-mono">LeetCode</span>
                </a>
                <a href="https://www.hackerrank.com/profile/Asutosh1311" target="_blank" rel="noreferrer" className="px-3 py-2 bg-slate-900/50 border border-slate-900 text-slate-400 hover:text-teal-400 hover:border-teal-500/30 rounded-lg transition-all flex items-center space-x-1.5" title="HackerRank">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] font-mono font-semibold">HackerRank</span>
                </a>
                <a href="https://www.kaggle.com/asutoshrath" target="_blank" rel="noreferrer" className="px-3 py-2 bg-slate-900/50 border border-slate-900 text-slate-400 hover:text-teal-400 hover:border-teal-500/30 rounded-lg transition-all flex items-center space-x-1.5" title="Kaggle">
                  <Brain className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[10px] font-mono">Kaggle</span>
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-8 bg-slate-900/40 border border-slate-900 p-6 sm:p-8 rounded-xl relative">
            {formSubmitted ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 space-y-4"
              >
                <div className="w-12 h-12 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Terminal className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-lg font-bold text-slate-100">Transmission Dispatched</h4>
                <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                  System simulated message log was registered perfectly. I will make sure to check files and reply to you asutosh!
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-slate-500 uppercase tracking-wider block">Your Name</label>
                    <input 
                      type="text" 
                      required
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                      placeholder="e.g. Recruit Staff Client" 
                      className="w-full bg-slate-950 border border-slate-900 focus:border-teal-500/50 rounded p-3 text-sm text-slate-200 outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-slate-500 uppercase tracking-wider block">Your Email</label>
                    <input 
                      type="email" 
                      required
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                      placeholder="e.g. recruiter@agency.com" 
                      className="w-full bg-slate-950 border border-slate-900 focus:border-teal-500/50 rounded p-3 text-sm text-slate-200 outline-none transition-colors"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] text-slate-500 uppercase tracking-wider block">Message Dispatch Body</label>
                  <textarea 
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={e => setContactForm({...contactForm, message: e.target.value})}
                    placeholder="Describe open positions, inquiries, or project briefs..." 
                    className="w-full bg-slate-950 border border-slate-900 focus:border-teal-500/50 rounded p-3 text-sm text-slate-200 outline-none resize-none transition-colors"
                  />
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="font-mono text-[9px] text-slate-600">ENCRYPTED_PORT: SECURE 3000</span>
                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-teal-500 text-slate-950 font-bold text-xs font-mono rounded tracking-widest hover:bg-teal-400 transition-colors uppercase"
                  >
                    Transmit Query
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </section>

      {/* Minimalistic footer */}
      <footer className="py-12 border-t border-slate-900 bg-slate-950 text-center text-slate-600 font-mono text-[10px] tracking-wider uppercase">
        <p>© 2026 Asutosh Rath. Built on curiosity, speed, and real metrics.</p>
        <p className="mt-2 text-[8px] text-slate-800">Sys status: Ready. Try clicking core items to discover details.</p>
      </footer>
    </div>
  );
}
