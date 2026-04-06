
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import pptxgen from 'pptxgenjs';
import { 
  ChevronLeft, ChevronRight, Download, Target, CheckCircle2,
  LayoutDashboard, Tags, Receipt, Calculator, Plus, X,
  Loader2, Sparkles, FileType, Paperclip, FileText,
  ArrowRight, ShoppingCart, ClipboardList, Truck, Wallet,
  Landmark, CreditCard, Building, User, Layers, Code,
  RefreshCw, MessageSquare, Send
} from 'lucide-react';
import { generatePresentation, refinePresentation, Attachment, FINNEGANS_COLORS } from './services/geminiService';
import { Presentation, Slide } from './types';

// --- ICON MAPPING ---
const IconMap: Record<string, any> = {
  target: Target, 'check-circle-2': CheckCircle2, 'layout-dashboard': LayoutDashboard,
  tags: Tags, receipt: Receipt, calculator: Calculator, 'shopping-cart': ShoppingCart,
  'clipboard-list': ClipboardList, truck: Truck, wallet: Wallet, landmark: Landmark,
  'credit-card': CreditCard, building: Building, user: User, layers: Layers, 'arrow-right': ArrowRight
};

const DynamicIcon = ({ name, size = 24, className = "" }: { name?: string, size?: number, className?: string }) => {
  const Icon = name && IconMap[name] ? IconMap[name] : FileText;
  return <Icon size={size} className={className} />;
};

// --- BRAND HELPERS ---
const getMarcoColor = (bg: string) => {
  const b = bg.toLowerCase();
  if (b === '#04102d') return '#24365b';
  if (b === '#4cc3ff') return '#1fa2dc';
  if (b === '#8694ff') return '#6a7ce4';
  return '#d8d8d8';
};

const SlideWrapper = ({ theme, subtitle, children, presentationTitle, bg }: { theme: string, subtitle?: string, children: React.ReactNode, presentationTitle: string, bg: string }) => {
  const marcoColor = getMarcoColor(bg);
  return (
    <div className="w-full h-full relative overflow-hidden flex flex-col">
      {/* Marcos */}
      <div className="absolute inset-0 pointer-events-none p-10 flex flex-col justify-between z-50 font-bold text-[10px] tracking-[0.2em] uppercase" style={{ color: marcoColor }}>
        <div className="flex justify-between">
          <span className="max-w-[300px] truncate">{subtitle || "WEBINAR EXPERT"}</span>
          <span>PRESENTACIÓN A CLIENTES</span>
        </div>
        <div className="flex justify-between items-end">
          <span>FINNEGANS</span>
          <span className="max-w-[400px] truncate text-center flex-1 mx-10">{presentationTitle}</span>
          <span>2026</span>
        </div>
      </div>
      <div className="flex-1 relative z-10">
        {children}
      </div>
    </div>
  );
};

const FinnegansLogo = ({ color = '#ffffff', className = "" }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <div className="flex flex-col gap-[3px] w-[32px]">
      <div className="w-[28px] h-[10px] self-end" style={{ backgroundColor: color, borderRadius: '50%' }}></div>
      <div className="w-[22px] h-[10px] self-start" style={{ backgroundColor: color, borderRadius: '50%' }}></div>
      <div className="w-[10px] h-[10px] rounded-full self-start" style={{ backgroundColor: color }}></div>
    </div>
    <span className="font-bold text-3xl tracking-tight" style={{ color }}>Finnegans</span>
  </div>
);

// --- SLIDE RENDERERS ---
const SlideRenderer = ({ slide }: { slide: Slide }) => {
  const { layout, content, bg } = slide;
  const isDark = bg.toLowerCase() === '#04102d';
  const textColor = isDark ? 'text-white' : 'text-[#04102d]';
  const accentColor = isDark ? '#4cc3ff' : (bg.toLowerCase() === '#ffffff' ? '#4cc3ff' : '#04102d');

  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.2 + i * 0.1 } })
  };

  switch (layout) {
    case 'title':
      return (
        <div className="flex flex-col items-center justify-center h-full text-center px-24">
          <motion.h1 custom={0} variants={itemVariants} initial="initial" animate="animate" className="text-6xl md:text-7xl font-bold mb-6 tracking-tight leading-tight" style={{ color: accentColor }}>{content.title}</motion.h1>
          {content.subtitle && <motion.p custom={1} variants={itemVariants} initial="initial" animate="animate" className={`text-xl md:text-2xl font-medium ${isDark ? 'text-white/80' : 'text-[#04102d]/80'}`}>{content.subtitle}</motion.p>}
          {content.title.toLowerCase().includes('gracias') && <motion.div custom={2} variants={itemVariants} initial="initial" animate="animate" className="mt-12"><FinnegansLogo color={isDark ? '#ffffff' : '#04102d'} /></motion.div>}
        </div>
      );
    case 'list':
      return (
        <div className="flex flex-col justify-center h-full px-24 py-16 max-w-6xl mx-auto w-full text-left">
          <motion.div custom={0} variants={itemVariants} initial="initial" animate="animate"><DynamicIcon name={content.icon || 'target'} size={64} className="text-[#4cc3ff] mb-6" /></motion.div>
          <motion.h2 custom={1} variants={itemVariants} initial="initial" animate="animate" className={`text-4xl md:text-5xl font-bold mb-6 tracking-tight ${textColor}`}>{content.title}</motion.h2>
          {content.description && <motion.p custom={2} variants={itemVariants} initial="initial" animate="animate" className={`text-lg md:text-xl leading-relaxed mb-8 font-medium ${isDark ? 'text-white/80' : 'text-[#04102d]/80'}`}>{content.description}</motion.p>}
          <div className="space-y-4">
            {content.items?.map((item, i) => (
              <motion.div key={i} custom={i + 3} variants={itemVariants} initial="initial" animate="animate" className="flex items-start gap-4">
                <CheckCircle2 className="w-6 h-6 text-[#4cc3ff] shrink-0 mt-1" />
                <p className={`text-lg md:text-xl font-medium ${textColor} leading-tight`}>{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      );
    case 'process':
      return (
        <div className="flex flex-col justify-center h-full px-24 py-16 w-full">
          <motion.h2 custom={0} variants={itemVariants} initial="initial" animate="animate" className={`text-4xl md:text-5xl font-bold mb-16 text-center ${textColor}`}>{content.title}</motion.h2>
          <div className="flex justify-between items-start relative max-w-6xl mx-auto w-full">
            <div className="absolute top-10 left-0 w-full h-1 bg-[#04102d]/20 -z-10"></div>
            {content.items?.slice(0, 4).map((item, i) => (
              <motion.div key={i} custom={i + 1} variants={itemVariants} initial="initial" animate="animate" className="flex flex-col items-center text-center w-1/4 px-4">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white text-[#4cc3ff] flex items-center justify-center text-2xl md:text-3xl font-bold mb-6 shadow-2xl border-4 border-[#4cc3ff]/20">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <h3 className={`text-xl font-bold mb-3 ${textColor} leading-tight`}>{item.split(':')[0]}</h3>
                <p className={`text-sm md:text-base font-medium ${isDark ? 'text-white/70' : 'text-[#04102d]/70'} leading-snug`}>{item.split(':')[1] || ''}</p>
              </motion.div>
            ))}
          </div>
        </div>
      );
    case 'grid':
      return (
        <div className="flex flex-col justify-center h-full px-24 py-16 max-w-6xl mx-auto w-full text-left">
          <motion.div custom={0} variants={itemVariants} initial="initial" animate="animate" className="flex items-center gap-6 mb-10">
            <DynamicIcon name={content.icon || 'layout-dashboard'} size={64} className={isDark ? 'text-[#4cc3ff]' : 'text-[#04102d]'} />
            <h2 className={`text-4xl md:text-5xl font-bold ${textColor}`}>{content.title}</h2>
          </motion.div>
          <div className="grid grid-cols-3 gap-8">
            {content.gridItems?.map((item, i) => (
              <motion.div key={i} custom={i + 1} variants={itemVariants} initial="initial" animate="animate" className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-white/20 border-white/30'} border rounded-[2rem] p-8 backdrop-blur-md shadow-2xl flex flex-col hover:-translate-y-2 transition-transform duration-300`}>
                {item.icon && <DynamicIcon name={item.icon} size={32} className="mb-4 text-[#4cc3ff]" />}
                <h3 className={`text-xl font-bold mb-4 border-b pb-4 ${isDark ? 'text-[#4cc3ff] border-white/10' : 'text-[#04102d] border-[#04102d]/10'}`}>{item.title}</h3>
                <p className={`text-base leading-relaxed font-medium ${isDark ? 'text-white/80' : 'text-[#04102d]/80'} line-clamp-6`}>{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      );
    case 'concepts':
      return (
        <div className="flex flex-col justify-center h-full px-24 py-16 max-w-6xl mx-auto w-full text-left">
          <motion.h2 custom={0} variants={itemVariants} initial="initial" animate="animate" className={`text-4xl md:text-5xl font-bold mb-12 ${textColor}`}>{content.title}</motion.h2>
          <div className="grid grid-cols-3 gap-6">
            {content.gridItems?.map((item, i) => (
              <motion.div key={i} custom={i + 1} variants={itemVariants} initial="initial" animate="animate" className="bg-white/20 p-5 rounded-2xl flex items-center gap-4 border border-white/10 shadow-lg hover:-translate-y-1 transition-transform duration-300">
                <ArrowRight className="text-[#4cc3ff] shrink-0" size={20} />
                <span className={`text-lg font-bold ${textColor}`}>{item.title}</span>
              </motion.div>
            ))}
          </div>
        </div>
      );
    case 'highlight':
      return (
        <div className="flex flex-col justify-center h-full px-24 py-16 max-w-6xl mx-auto w-full text-left">
          <motion.div custom={0} variants={itemVariants} initial="initial" animate="animate"><DynamicIcon name={content.icon || 'receipt'} size={64} className="text-[#4cc3ff] mb-8" /></motion.div>
          <motion.h2 custom={1} variants={itemVariants} initial="initial" animate="animate" className={`text-4xl md:text-5xl font-bold mb-8 ${textColor}`}>{content.title}</motion.h2>
          <motion.div custom={2} variants={itemVariants} initial="initial" animate="animate" className="bg-[#04102d] text-white p-12 rounded-[2.5rem] mt-2 shadow-2xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#4cc3ff]/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            <div className="grid grid-cols-2 gap-12 relative z-10">
              <div>
                <h3 className="text-2xl font-bold mb-6 text-[#8694ff] uppercase tracking-wider flex items-center gap-3">
                  <X className="w-6 h-6" /> {content.leftColumn?.title || "El Desafío"}
                </h3>
                <p className="text-lg text-white/80 leading-relaxed font-medium">{content.leftColumn?.text || content.description}</p>
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-6 text-[#4cc3ff] uppercase tracking-wider flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6" /> {content.rightColumn?.title || "La Solución"}
                </h3>
                {content.rightColumn?.text ? (
                   <p className="text-lg text-white/90 leading-relaxed font-medium">{content.rightColumn.text}</p>
                ) : (
                   <ul className="space-y-4 text-lg font-medium text-white/90">
                    {content.items?.slice(0, 4).map((item, i) => (
                      <li key={i} className="flex items-start gap-3"><CheckCircle2 className="w-6 h-6 text-[#4cc3ff] shrink-0 mt-0.5" /> <span>{item}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      );
    case 'two-column':
      return (
        <div className="flex flex-col justify-center h-full px-24 py-16 max-w-6xl mx-auto w-full text-left">
          <motion.div custom={0} variants={itemVariants} initial="initial" animate="animate"><DynamicIcon name={content.icon || 'calculator'} size={64} className={isDark ? 'text-white' : 'text-[#04102d]'} /></motion.div>
          <motion.h2 custom={1} variants={itemVariants} initial="initial" animate="animate" className={`text-4xl md:text-5xl font-bold mb-6 mt-4 ${textColor}`}>{content.title}</motion.h2>
          <motion.p custom={2} variants={itemVariants} initial="initial" animate="animate" className={`text-xl mb-12 font-medium ${isDark ? 'text-white/80' : 'text-[#04102d]/80'} line-clamp-2`}>{content.description}</motion.p>
          <div className="grid grid-cols-2 gap-10">
            {[content.leftColumn, content.rightColumn].map((col, i) => col && (
              <motion.div key={i} custom={i + 3} variants={itemVariants} initial="initial" animate="animate" className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col relative overflow-hidden group hover:shadow-2xl transition-shadow duration-300">
                <div className={`absolute top-0 left-0 w-full h-2 ${i === 0 ? 'bg-[#4cc3ff]' : 'bg-[#8694ff]'}`}></div>
                <div className="flex items-center gap-4 mb-6 border-b pb-6 border-gray-100">
                  <div className={`p-3 rounded-2xl ${i === 0 ? 'bg-[#4cc3ff]/10 text-[#4cc3ff]' : 'bg-[#8694ff]/10 text-[#8694ff]'}`}>
                    <DynamicIcon name={col.icon || (i === 0 ? 'target' : 'check-circle-2')} size={28} />
                  </div>
                  <h3 className="text-2xl font-bold text-[#04102d]">{col.title}</h3>
                </div>
                <p className="text-lg text-[#04102d]/70 font-medium leading-relaxed">{col.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      );
    default: return <div className="p-20 text-white">Layout no soportado</div>;
  }
};

// --- MAIN APP ---
export default function App() {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [view, setView] = useState<'home' | 'present'>('home');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [refineText, setRefineText] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [showRefine, setShowRefine] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view !== 'present') return;
      if (e.key === 'ArrowRight' || e.key === ' ') setCurrentSlide(s => Math.min((presentation?.slides.length || 1) - 1, s + 1));
      if (e.key === 'ArrowLeft') setCurrentSlide(s => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, presentation]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newAtts: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const data = await new Promise<string>((res) => {
        const r = new FileReader();
        r.onload = (ev) => {
          const result = ev.target?.result as string;
          if (f.type.startsWith('image/') || f.type === 'application/pdf') {
            res(result.split(',')[1] || result);
          } else {
            res(result);
          }
        };
        if (f.type.startsWith('image/') || f.type === 'application/pdf') r.readAsDataURL(f);
        else r.readAsText(f);
      });
      newAtts.push({ data, mimeType: f.type, name: f.name });
    }
    setAttachments(prev => [...prev, ...newAtts]);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const res = await generatePresentation(topic, attachments);
      setPresentation(res);
      setView('present');
      setCurrentSlide(0);
    } catch (e) { setError((e as Error).message); }
    finally { setIsGenerating(false); }
  };

  const handleRefine = async () => {
    if (!refineText.trim() || !presentation) return;
    setIsRefining(true);
    setError(null);
    try {
      const res = await refinePresentation(presentation, refineText);
      setPresentation(res);
      setRefineText('');
      setShowRefine(false);
    } catch (e) { setError((e as Error).message); }
    finally { setIsRefining(false); }
  };

  const exportHTML = () => {
    if (!presentation) return;
    const htmlContent = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${presentation.title} - Finnegans</title>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: 'Montserrat', sans-serif; margin: 0; overflow: hidden; background: #000; }
    .slide { position: absolute; inset: 0; display: none; opacity: 0; transition: all 0.4s ease; flex-direction: column; }
    .slide.active { display: flex; opacity: 1; }
    .marco { position: absolute; inset: 0; pointer-events: none; padding: 2.5rem; display: flex; flex-direction: column; justify-content: space-between; z-index: 50; font-weight: 700; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; }
  </style>
</head>
<body>
  <div id="app">
    ${presentation.slides.map((s, i) => `
      <div class="slide ${i === 0 ? 'active' : ''}" style="background: ${s.bg}; color: ${s.bg === '#04102d' ? 'white' : '#04102d'}">
        <div class="marco" style="color: ${getMarcoColor(s.bg)}">
          <div style="display: flex; justify-content: space-between;"><span>${s.content.subtitle || "WEBINAR"}</span><span>PRESENTACIÓN A CLIENTES</span></div>
          <div style="display: flex; justify-content: space-between; align-items: flex-end;"><span>FINNEGANS</span><span style="flex: 1; text-align: center; margin: 0 2.5rem;">${presentation.title}</span><span>2026</span></div>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 6rem; text-align: center;">
          <h1 style="font-size: 4rem; font-weight: 700; margin-bottom: 2rem; color: ${s.bg === '#04102d' ? '#4cc3ff' : '#04102d'}">${s.content.title}</h1>
          <p style="font-size: 1.5rem; font-weight: 500; opacity: 0.8;">${s.content.subtitle || s.content.description || ""}</p>
        </div>
      </div>
    `).join('')}
  </div>
  <div style="position: fixed; bottom: 2rem; right: 2rem; display: flex; gap: 1rem; z-index: 100;">
    <button onclick="prev()" style="background: rgba(255,255,255,0.1); color: white; border: none; padding: 1rem; border-radius: 50%; cursor: pointer; backdrop-filter: blur(4px);">←</button>
    <button onclick="next()" style="background: rgba(255,255,255,0.1); color: white; border: none; padding: 1rem; border-radius: 50%; cursor: pointer; backdrop-filter: blur(4px);">→</button>
  </div>
  <script>
    let current = 0;
    const slides = document.querySelectorAll('.slide');
    function show(n) {
      slides[current].classList.remove('active');
      current = (n + slides.length) % slides.length;
      slides[current].classList.add('active');
    }
    function next() { show(current + 1); }
    function prev() { show(current - 1); }
    document.addEventListener('keydown', e => {
      if(e.key === 'ArrowRight' || e.key === ' ') next();
      if(e.key === 'ArrowLeft') prev();
    });
  </script>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `finnegans-webinar.html`;
    link.click();
  };

  const exportPPTX = () => {
    if (!presentation) return;
    const pres = new pptxgen();
    pres.layout = 'LAYOUT_16x9';

    presentation.slides.forEach((s) => {
      const slide = pres.addSlide();
      slide.background = { color: s.bg.replace('#', '') };
      
      const isDark = s.bg.toLowerCase() === '#04102d';
      const textColor = isDark ? 'FFFFFF' : '04102D';
      const accentColor = isDark ? '4CC3FF' : '04102D';

      slide.addText(s.content.title, {
        x: 0.5, y: 1.5, w: '90%', h: 1,
        fontSize: 44, bold: true, color: accentColor, align: 'center'
      });

      if (s.content.subtitle || s.content.description) {
        slide.addText(s.content.subtitle || s.content.description || '', {
          x: 1, y: 2.5, w: '80%', h: 1,
          fontSize: 24, color: textColor, align: 'center'
        });
      }
    });

    pres.writeFile({ fileName: `finnegans-webinar.pptx` });
  };

  const downloadPNG = async () => {
    if (!slideRef.current) return;
    const canvas = await html2canvas(slideRef.current, { scale: 2, useCORS: true });
    const link = document.createElement('a');
    link.download = `slide-${currentSlide + 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-[#04102d] flex flex-col items-center justify-center p-8 font-sans">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl w-full text-center">
          <FinnegansLogo className="justify-center mb-16 scale-125" />
          <h1 className="text-6xl font-bold text-white mb-6 tracking-tight">Webinar <span className="text-[#4cc3ff]">Expert</span></h1>
          <p className="text-xl text-white/60 mb-12 font-medium">Generador Institucional de Presentaciones Finnegans.</p>
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 backdrop-blur-xl shadow-2xl">
            <textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="¿Qué vamos a presentar hoy?" className="w-full h-32 bg-transparent text-white text-2xl font-medium focus:outline-none placeholder:text-white/10 resize-none mb-8" />
            <div className="flex flex-wrap gap-3 mb-8">
              {attachments.map((a, i) => (
                <div key={i} className="flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-xl text-sm font-bold">
                  <span className="truncate max-w-[150px]">{a.name}</span>
                  <button onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}><X size={16} /></button>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-8">
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-3 text-white/40 hover:text-white font-bold uppercase tracking-widest text-xs transition-all">
                <Paperclip size={20} /> Adjuntar Fuentes
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple accept="image/*,application/pdf,.txt,.md" />
              </button>
              <button onClick={handleGenerate} disabled={isGenerating || !topic.trim()} className="bg-[#4cc3ff] hover:bg-[#3bb2ee] text-[#04102d] px-10 py-4 rounded-2xl font-bold uppercase tracking-widest flex items-center gap-3 transition-all shadow-lg disabled:opacity-50">
                {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles />} Generar
              </button>
            </div>
            {error && (
              <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm font-medium">
                {error}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (!presentation) return null;
  const currentSlideData = presentation.slides[currentSlide];

  return (
    <div className="min-h-screen bg-black flex flex-col font-sans overflow-hidden">
      <header className="h-20 bg-[#04102d] border-b border-white/5 flex items-center justify-between px-10 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('home')} className="text-white/40 hover:text-white transition-colors"><ChevronLeft size={32} /></button>
          <h2 className="text-white font-bold text-xl truncate max-w-md">{presentation.title}</h2>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowRefine(!showRefine)} className="bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all border border-white/10 flex items-center gap-2"><MessageSquare size={18} /> Corregir</button>
          <button onClick={exportHTML} className="bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all border border-white/10 flex items-center gap-2"><Code size={18} /> HTML</button>
          <button onClick={exportPPTX} className="bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all border border-white/10 flex items-center gap-2"><FileType size={18} /> PPTX</button>
          <button onClick={downloadPNG} className="bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all border border-white/10 flex items-center gap-2"><Download size={18} /> PNG</button>
          <button onClick={() => setView('home')} className="bg-[#4cc3ff] text-[#04102d] px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg">Nueva</button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-10 relative">
        <div ref={slideRef} className="relative w-full max-w-[1280px] aspect-video rounded-xl overflow-hidden shadow-2xl" style={{ backgroundColor: currentSlideData.bg }}>
          <SlideWrapper 
            theme={currentSlideData.bg === '#04102d' ? 'navy' : currentSlideData.bg === '#4cc3ff' ? 'blue' : currentSlideData.bg === '#8694ff' ? 'purple' : 'white'}
            subtitle={currentSlideData.content.subtitle}
            presentationTitle={presentation.title}
            bg={currentSlideData.bg}
          >
            <AnimatePresence mode="wait">
              <motion.div key={currentSlide} initial="initial" animate="animate" exit="exit" variants={{ initial: { opacity: 0, x: 50 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -50 } }} transition={{ duration: 0.3 }} className="absolute inset-0 z-10">
                <SlideRenderer slide={currentSlideData} />
              </motion.div>
            </AnimatePresence>
          </SlideWrapper>
        </div>

        {/* Refine Panel */}
        <AnimatePresence>
          {showRefine && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 w-full max-w-2xl bg-[#04102d] border border-white/10 rounded-3xl p-6 shadow-2xl z-[100] backdrop-blur-xl">
              <div className="flex items-center gap-4">
                <input value={refineText} onChange={e => setRefineText(e.target.value)} placeholder="Ej: Haz el texto más corto y orientado a beneficios..." className="flex-1 bg-white/5 text-white px-6 py-3 rounded-2xl focus:outline-none border border-white/10" onKeyDown={e => e.key === 'Enter' && handleRefine()} />
                <button onClick={handleRefine} disabled={isRefining || !refineText.trim()} className="bg-[#4cc3ff] text-[#04102d] p-3 rounded-2xl font-bold disabled:opacity-50">
                  {isRefining ? <Loader2 className="animate-spin" /> : <Send size={24} />}
                </button>
              </div>
              {error && (
                <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm font-medium">
                  {error}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="h-24 bg-[#04102d] flex items-center justify-center px-10 relative">
        <div className="flex items-center gap-8">
          <button onClick={() => setCurrentSlide(s => Math.max(0, s - 1))} disabled={currentSlide === 0} className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-white disabled:opacity-20 transition-all"><ChevronLeft size={24} /></button>
          <div className="flex gap-2">
            {presentation.slides.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === currentSlide ? 'bg-white scale-125' : 'bg-white/20'}`} />
            ))}
          </div>
          <button onClick={() => setCurrentSlide(s => Math.min(presentation.slides.length - 1, s + 1))} disabled={currentSlide === presentation.slides.length - 1} className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-white disabled:opacity-20 transition-all"><ChevronRight size={24} /></button>
        </div>
        <div className="absolute right-10 font-bold text-white/50">{currentSlide + 1} / {presentation.slides.length}</div>
      </footer>
    </div>
  );
}
