/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useRef, useEffect } from 'react';
import { 
  FileUp, 
  Download, 
  Sparkles, 
  FileText, 
  Loader2, 
  Camera,
  Terminal,
  ChevronRight,
  Monitor,
  Database,
  History,
  Layout,
  Settings as SettingsIcon,
  Home,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Key,
  Wifi,
  ExternalLink,
  ShieldCheck,
  Info,
  Trash2,
  Eye,
  Calendar,
  MessageSquare,
  MessageSquarePlus,
  Send,
  ChevronDown,
  Maximize2,
  Minimize2,
  Type,
  Square
} from 'lucide-react';
import { Button } from './components/ui/button';
import { testConnection, analyzeReportData, chatWithAI, defaultPromptAr, defaultPromptEn, AIProvider } from './services/geminiService';
import { ReportData, HistoryRecord, ReportLayoutConfig } from './types';
import { saveBlob } from './lib/utils';
import Report from './components/Report';
import { toPng } from 'html-to-image';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type View = 'home' | 'settings' | 'history';
type Language = 'ar' | 'en';

const defaultLayoutConfig: ReportLayoutConfig = {
  margins: { top: 15, bottom: 15, left: 15, right: 15 },
  globalFontSize: 16,
  sectionSpacing: 40,
  cardRadius: 16
};

const tDir = {
  top: 'أعلى',
  bottom: 'أسفل',
  left: 'يسار',
  right: 'يمين'
};

const updateNestedField = (obj: any, path: string, val: any, index?: number): any => {
  const keys = path.split('.');
  const newObj = { ...obj };
  let current = newObj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (Array.isArray(current[key])) {
      current[key] = [...current[key]];
    } else {
      current[key] = { ...current[key] };
    }
    current = current[key];
  }

  const lastKey = keys[keys.length - 1];

  if (Array.isArray(current) && index !== undefined) {
    current[index] = { ...current[index], [lastKey]: val };
  } else if (index !== undefined && Array.isArray(current[lastKey])) {
    const newArray = [...current[lastKey]];
    newArray[index] = val;
    current[lastKey] = newArray;
  } else {
    current[lastKey] = val;
  }

  return newObj;
};

export default function App() {
  const [data, setData] = useState<ReportData | null>(() => {
    const activeId = localStorage.getItem('ACTIVE_RECORD_ID');
    if (activeId) {
      const savedHistory = localStorage.getItem('ANALYSIS_HISTORY');
      const historyArr: HistoryRecord[] = savedHistory ? JSON.parse(savedHistory) : [];
      const activeRec = historyArr.find(r => r.id === activeId);
      return activeRec ? activeRec.data : null;
    }
    return null;
  });
  const [inputJson, setInputJson] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('home');
  const [language, setLanguage] = useState<Language>('ar');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('API_KEY') || '');
  const [aiProvider, setAiProvider] = useState<AIProvider>(() => (localStorage.getItem('AI_PROVIDER') as AIProvider) || 'gemini');
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    const saved = localStorage.getItem('ANALYSIS_HISTORY');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Layout States
  const [layoutConfig, setLayoutConfig] = useState<ReportLayoutConfig>(() => {
    const saved = localStorage.getItem('REPORT_LAYOUT_CONFIG');
    return saved ? JSON.parse(saved) : defaultLayoutConfig;
  });

  // Chat Panel States
  const [sidePanel, setSidePanel] = useState<'terminal' | 'chat' | 'layout'>('terminal');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [activeChatContext, setActiveChatContext] = useState<{ field: string, content: string, index?: number } | null>(null);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(() => localStorage.getItem('ACTIVE_RECORD_ID'));

  // Custom Images States
  const [companyLogo, setCompanyLogo] = useState<string | null>(() => localStorage.getItem('COMPANY_LOGO'));
  const [reportStamp, setReportStamp] = useState<string | null>(() => localStorage.getItem('REPORT_STAMP'));
  const [reportSignature, setReportSignature] = useState<string | null>(() => localStorage.getItem('REPORT_SIGNATURE'));

  // Custom Prompt States
  const [customPromptAr, setCustomPromptAr] = useState<string>(() => localStorage.getItem('CUSTOM_PROMPT_AR') || defaultPromptAr);
  const [customPromptEn, setCustomPromptEn] = useState<string>(() => localStorage.getItem('CUSTOM_PROMPT_EN') || defaultPromptEn);

  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('ANALYSIS_HISTORY', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('REPORT_LAYOUT_CONFIG', JSON.stringify(layoutConfig));
  }, [layoutConfig]);

  useEffect(() => {
    localStorage.setItem('ACTIVE_RECORD_ID', activeRecordId || '');
  }, [activeRecordId]);

  // Sync data edits back to history
  useEffect(() => {
    if (data && activeRecordId) {
      setHistory(prev => prev.map(rec => 
        rec.id === activeRecordId ? { ...rec, data } : rec
      ));
    }
  }, [data, activeRecordId]);

  const isAr = language === 'ar';

  const t = {
    appTitle: isAr ? 'منصة التقييم الشامل' : 'Comprehensive Analysis Console',
    engineVersion: isAr ? 'المحرك المتقدم v2.1' : 'Advanced Engine v2.1',
    home: isAr ? 'الرئيسية' : 'Home',
    history: isAr ? 'السجلات' : 'Records',
    settings: isAr ? 'الإعدادات' : 'Settings',
    savePdf: isAr ? 'طباعة / حفظ PDF' : 'Print / Save PDF',
    saveImage: isAr ? 'حفظ صورة' : 'Save Image',
    loadSample: isAr ? 'تحميل عينة' : 'Load Sample',
    terminalInput: isAr ? 'مدخلات النظام' : 'Terminal Input',
    aiChat: isAr ? 'دردشة الذكاء الاصطناعي' : 'AI Chat',
    layout: isAr ? 'تنسيق الصفحة' : 'Page Layout',
    ready: isAr ? 'جاهز' : 'READY',
    error: isAr ? 'خطأ' : 'ERROR',
    runAnalysis: isAr ? 'تشغيل محرك التحليل' : 'Run Analysis Engine',
    analyzing: isAr ? 'جاري التحليل...' : 'Analyzing...',
    waitingData: isAr ? 'بانتظار البيانات...' : 'Waiting for Data...',
    waitingDesc: isAr 
      ? 'قم بإدخال بيانات JSON الصالحة في لوحة التحكم الجانبية لبدء معالجة التقرير بالاعتماد على محرك التقييم المتقدم.'
      : 'Input valid JSON data in the side panel to start processing the report using the advanced evaluation engine.',
    systemNominal: isAr ? 'النظام مستقر' : 'System Nominal',
    storageCloud: isAr ? 'التخزين: سحابي ثابت' : 'Storage: Static Cloud',
    lastSync: isAr ? 'آخر مزامنة' : 'Last Sync',
    apiKeyLabel: isAr ? 'مفتاح API' : 'API Key',
    apiKeyPlaceholder: isAr ? 'أدخل مفتاح API الخاص بك...' : 'Enter your API key...',
    aiProviderLabel: isAr ? 'مزود الذكاء الاصطناعي' : 'AI Provider',
    testConnection: isAr ? 'اختبار الاتصال' : 'Test Connection',
    saveApiKey: isAr ? 'تحديث الإعدادات' : 'Update Settings',
    langLabel: isAr ? 'لغة التقرير' : 'Report Language',
    arabic: isAr ? 'العربية' : 'Arabic',
    english: isAr ? 'الإنجليزية' : 'English',
    companyLogo: isAr ? 'شعار المؤسسة' : 'Company Logo',
    reportStamp: isAr ? 'دمغة المؤسسة' : 'Company Stamp',
    reportSignature: isAr ? 'توقيع المعتمد' : 'Authorized Signature',
    uploadImage: isAr ? 'رفع صورة' : 'Upload Image',
    removeImage: isAr ? 'إزالة' : 'Remove',
    keyHelp: isAr 
      ? 'يتم تخزين مفتاح API محلياً في متصفحك فقط ولا يتم إرساله إلى خوادمنا.'
      : 'The API key is stored locally in your browser only and is not sent to our servers.',
    testSuccess: isAr ? 'الاتصال ناجح!' : 'Successful connection!',
    testFailed: isAr ? 'فشل الاتصال. يرجى التحقق من الإعدادات.' : 'Connection failed. Please check settings.',
    promptSettingsLabel: isAr ? 'إعدادات توجيه الذكاء الاصطناعي (Prompt)' : 'AI Prompt Settings',
    promptPlaceholder: isAr ? 'اكتب التوجيه والأوامر هنا...' : 'Write the prompt instruction here...',
    resetDefault: isAr ? 'استعادة الافتراضي' : 'Reset Default',
    savePrompt: isAr ? 'حفظ التوجيه' : 'Save Prompt',
    saveSuccess: isAr ? 'تم الحفظ بنجاح' : 'Saved Successfully',
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        setInputJson(JSON.stringify(json, null, 2));
      } catch (err) {
        setError(isAr ? 'خطأ في تنسيق JSON. يرجى المحاولة مرة أخرى.' : 'JSON format error. Please try again.');
      }
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!inputJson.trim() && !data) {
      setError(isAr ? 'يرجى إدخال البيانات للتحليل.' : 'Please enter data for analysis.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let parsedInput;
      try {
        parsedInput = inputJson.trim() ? JSON.parse(inputJson) : data;
      } catch (e) {
        parsedInput = { rawText: inputJson };
      }
      
      const currentCustomPrompt = language === 'ar' ? customPromptAr : customPromptEn;
      const result = await analyzeReportData(parsedInput, apiKey, aiProvider, language, currentCustomPrompt);
      setData(result);
      
      // Save to history
      const newRecord: HistoryRecord = {
        id: crypto.randomUUID(),
        data: result,
        originalInput: parsedInput,
        timestamp: new Date().toISOString()
      };
      setHistory(prev => [newRecord, ...prev]);
      setActiveRecordId(newRecord.id);
      
      setView('home');
    } catch (err) {
      console.error(err);
      setError(isAr ? 'فشل الاتصال بمحرك التحليل.' : 'Failed to connect to analysis engine.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestKey = async () => {
    if (!apiKey) return;
    setLoading(true);
    const success = await testConnection(apiKey, aiProvider);
    setTestResult({
      success,
      message: success ? t.testSuccess : t.testFailed
    });
    setLoading(false);
  };

  const handleSaveKey = () => {
    localStorage.setItem('API_KEY', apiKey);
    localStorage.setItem('AI_PROVIDER', aiProvider);
    setTestResult({ success: true, message: isAr ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully' });
  };

  const handleSavePrompt = () => {
    if (language === 'ar') {
      localStorage.setItem('CUSTOM_PROMPT_AR', customPromptAr);
    } else {
      localStorage.setItem('CUSTOM_PROMPT_EN', customPromptEn);
    }
    setTestResult({ success: true, message: t.saveSuccess });
  };

  const handleResetPrompt = () => {
    if (language === 'ar') {
      setCustomPromptAr(defaultPromptAr);
      localStorage.setItem('CUSTOM_PROMPT_AR', defaultPromptAr);
    } else {
      setCustomPromptEn(defaultPromptEn);
      localStorage.setItem('CUSTOM_PROMPT_EN', defaultPromptEn);
    }
  };

  const downloadPDF = () => {
    const originalTitle = document.title;
    const participantName = data?.participantName || 'analysis';
    document.title = isAr ? `${participantName} - تقرير الحكمة` : `${participantName} - Wisdom Report`;
    
    // Native print gives the best A4 vector format, selectable text
    setTimeout(() => {
      window.print();
      // Restore the original title after the print dialog closes
      window.addEventListener('afterprint', () => {
        document.title = originalTitle;
      }, { once: true });
    }, 100);
  };

  const downloadPNG = async () => {
    const element = document.getElementById('report-container');
    if (!element) return;
    
    setLoading(true);
    try {
      const imgData = await toPng(element, {
        pixelRatio: 3,
        backgroundColor: '#ffffff'
      });
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `report-${data?.participantName || 'analysis'}.png`;
      link.click();
    } catch (err: any) {
      console.error('PNG Generation Error:', err);
      setError(isAr ? `خطأ أثناء توليد الصورة: ${err.message || 'مشكلة غير معروفة'}` : `Error generating image: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadSample = () => {
    const sample = {
      participantName: isAr ? "أحمد المنصور" : "Ahmed Al-Mansour",
      toolType: isAr ? "اختبار سِمَة اتخاذ القرار" : "Decision-Making Trait Test",
      scenarioCount: 12,
      detailedLog: [
        {
          scenario: isAr ? "اكتشاف تراجع أداء طالب متميز بشكل مفاجئ." : "Discovering a sudden decline in a top student's performance.",
          choice: isAr ? "البعد العاطفي: الجلوس مع الطالب لفهم الأسباب الشخصية والاحتواء." : "Emotional Dimension: Sitting with the student to understand personal reasons and provide containment.",
          dimension: "emotional"
        },
        {
          scenario: isAr ? "ظهور خلاف حاد بين عضوين في الفريق التربوي." : "A sharp disagreement between two members of the educational team.",
          choice: isAr ? "البعد الأخلاقي: تحكيم القيم والعدالة دون محاباة لأي طرف." : "Ethical Dimension: Judging based on values and justice without favoritism.",
          dimension: "ethical"
        }
      ]
    };
    setInputJson(JSON.stringify(sample, null, 2));
    setError(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'COMPANY_LOGO' | 'REPORT_STAMP' | 'REPORT_SIGNATURE') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      localStorage.setItem(type, base64String);
      if (type === 'COMPANY_LOGO') setCompanyLogo(base64String);
      if (type === 'REPORT_STAMP') setReportStamp(base64String);
      if (type === 'REPORT_SIGNATURE') setReportSignature(base64String);
    };
    reader.readAsDataURL(file);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const viewRecord = (record: HistoryRecord) => {
    setData(record.data);
    setActiveRecordId(record.id);
    setView('home');
  };

  const handleStartChat = (field: string, content: string, index?: number) => {
    setSidePanel('chat');
    setActiveChatContext({ field, content, index });
    const sectionName = t[field as keyof typeof t] || field;
    setChatMessages([
      { role: 'assistant', content: isAr ? `لنعمل على تعديل وتطوير هذا المحتوى من قسم (${sectionName}):\n\n"${content}"\n\nما الذي تود مناقشته أو تعديله في هذه النقطة؟` : `Let's work on developing this content from (${sectionName}):\n\n"${content}"\n\nWhat would you like to discuss or change?` }
    ]);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    const newMessages: { role: 'user' | 'assistant', content: string }[] = [...chatMessages, { role: 'user' as const, content: userMessage }];
    setChatMessages(newMessages);
    setLoading(true);

    try {
      const response = await chatWithAI([
        { role: 'user', content: isAr 
          ? 'أنت خبير تقييم وموجه استراتيجي تساعد في صياغة تقارير الحكمة والتقييم السلوكي. أجب بإيجاز وقدم اقتراحات لتحسين المحتوى. هام جداً: إذا طلب منك المستخدم تعديل التقرير مباشرة أو الموافقة على نص معين وإدراجه، يجب عليك وضع النص الجديد والمعدل فقط (بدون أي مقدمات) بين علامتي <UPDATE> و </UPDATE>. على سبيل المثال: <UPDATE>النص الجديد هنا</UPDATE>' 
          : 'You are an evaluation expert and strategic mentor helping refine wisdom reports. Answer concisely and offer content improvements. CRITICAL: If the user asks to modify the report directly or apply a change, you MUST wrap the new text EXACTLY in <UPDATE> and </UPDATE> tags. Example: <UPDATE>New text</UPDATE>' },
        { role: 'assistant', content: isAr ? 'مفهوم. أنا مستعد للمساعدة واستخدام علامات التحديث عند الطلب.' : 'Understood. Ready to help and use the update tags when requested.' },
        ...newMessages
      ], apiKey, aiProvider);
      
      setChatMessages([...newMessages, { role: 'assistant' as const, content: response }]);
    } catch (err) {
      console.error(err);
      setChatMessages([...newMessages, { role: 'assistant' as const, content: isAr ? 'حدث خطأ أثناء محاولة الاتصال بالذكاء الاصطناعي.' : 'An error occurred connecting to the AI.' }]);
    } finally {
      setLoading(false);
    }
  };

  const applyChatUpdate = (text: string) => {
    if (!activeChatContext || !data) return;
    
    const { field, index } = activeChatContext;
    const newData = updateNestedField(data, field, text, index);
    
    setData(newData);
    setActiveChatContext({ ...activeChatContext, content: text });
    
    // Add a confirmation message
    setChatMessages(prev => [...prev, { role: 'assistant', content: isAr ? '✅ تمت إضافة التعديلات للتقرير بنجاح.' : '✅ Updates applied to the report successfully.' }]);
  };

  const downloadRecordJson = (record: HistoryRecord) => {
    const jsonStr = JSON.stringify(record.originalInput, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `input-${record.data.participantName}-${new Date(record.timestamp).toLocaleDateString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`w-full h-screen bg-slate-50 flex flex-col font-sans overflow-hidden ${isAr ? 'rtl' : 'ltr'}`} dir={isAr ? 'rtl' : 'ltr'}>
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-3 flex items-center justify-between shrink-0 shadow-sm z-20 print-hidden">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold leading-none">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-800 leading-none uppercase tracking-tight">{t.appTitle}</h1>
              <span className="text-[10px] text-blue-600 font-bold tracking-[0.2em] uppercase mt-1 block">{t.engineVersion}</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-2 border-r border-slate-100 pr-6 mr-6">
            <button 
              onClick={() => setView('home')}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all flex items-center gap-2 ${view === 'home' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-100'}`}
            >
              <Home className="w-3.5 h-3.5" />
              {t.home}
            </button>
            <button 
              onClick={() => setView('history')}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all flex items-center gap-2 ${view === 'history' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-100'}`}
            >
              <History className="w-3.5 h-3.5" />
              {t.history}
            </button>
            <button 
              onClick={() => setView('settings')}
              className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all flex items-center gap-2 ${view === 'settings' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-100'}`}
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              {t.settings}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setLanguage('ar')}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${language === 'ar' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
            >
              AR
            </button>
            <button 
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${language === 'en' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
            >
              EN
            </button>
          </div>

          <div className="w-[1px] h-6 bg-slate-200 mx-1"></div>

          {data && view === 'home' && (
            <div className="flex items-center gap-2">
              <Button 
                onClick={downloadPDF}
                disabled={loading}
                className="bg-slate-900 hover:bg-slate-800 text-white h-9 px-4 text-xs font-bold gap-2 shadow-lg shadow-slate-900/10"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                {t.savePdf}
              </Button>
              <Button 
                onClick={downloadPNG}
                disabled={loading}
                variant="outline"
                className="h-9 px-4 text-xs font-bold gap-2 border-slate-200 hover:bg-slate-50"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                {t.saveImage}
              </Button>
            </div>
          )}
          
          <button 
            onClick={loadSample}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 underline underline-offset-4"
          >
            {t.loadSample}
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <section className={`w-[440px] shrink-0 border-l border-slate-200 flex flex-col bg-slate-900 overflow-hidden relative ${isAr ? 'order-last' : 'order-first'} print-hidden`}>
          <div className="flex bg-slate-950 p-2 gap-2 shrink-0 border-b border-white/10">
            <button 
              onClick={() => setSidePanel('terminal')}
              className={`flex-1 py-3 px-4 text-xs font-bold rounded-lg transition-all flex justify-center items-center gap-2 
                ${sidePanel === 'terminal' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
              `}
            >
              <Terminal className="w-4 h-4" />
              {t.terminalInput}
            </button>
            <button 
              onClick={() => setSidePanel('chat')}
              className={`flex-1 py-3 px-4 text-xs font-bold rounded-lg transition-all flex justify-center items-center gap-2 
                ${sidePanel === 'chat' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
              `}
            >
              <MessageSquare className="w-4 h-4" />
              {t.aiChat}
            </button>
            <button 
              onClick={() => setSidePanel('layout')}
              className={`flex-1 py-3 px-4 text-xs font-bold rounded-lg transition-all flex justify-center items-center gap-2 
                ${sidePanel === 'layout' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
              `}
            >
              <Layout className="w-4 h-4" />
              {t.layout}
            </button>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden relative">
            {sidePanel === 'terminal' ? (
              <motion.div 
                key="terminal"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col h-full absolute inset-0"
              >
                <div className="px-5 py-4 border-b border-white/10 flex justify-between items-center bg-white/5 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-white/80 uppercase tracking-tighter">DATA STREAM</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <button 
                      onClick={() => document.getElementById('file-upload')?.click()}
                      className="p-1.5 rounded bg-white/10 text-white/60 hover:text-white transition-all"
                      title="Upload JSON"
                    >
                      <FileUp className="w-3.5 h-3.5" />
                    </button>
                    <input id="file-upload" type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${error ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                      {error ? t.error : t.ready}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1 overflow-hidden relative font-mono text-[13px]">
                  <div className="absolute top-4 left-4 text-white/10 pointer-events-none select-none text-4xl font-black">SYS_CONTEXT</div>
                  <textarea 
                    className="w-full h-full p-6 bg-transparent leading-relaxed text-blue-100/80 focus:outline-none resize-none placeholder:text-white/20 border-none custom-scrollbar"
                    placeholder='{ "data": "..." }'
                    value={inputJson}
                    onChange={(e) => setInputJson(e.target.value)}
                  />
                </div>

                <div className="p-5 bg-white/5 border-t border-white/10 shrink-0 space-y-4">
                  <Button 
                    className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white font-black text-sm gap-3 shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-transform"
                    disabled={loading}
                    onClick={handleAnalyze}
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>{t.analyzing}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-white fill-white/20" />
                        <span>{t.runAnalysis}</span>
                      </div>
                    )}
                  </Button>
                  {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg animate-in slide-in-from-bottom-2 duration-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></span>
                      <p className="text-[11px] text-red-400 font-medium">{error}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : sidePanel === 'chat' ? (
              <motion.div 
                key="chat"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col h-full absolute inset-0"
              >
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar text-sm" dir={isAr ? 'rtl' : 'ltr'}>
                  {chatMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 space-y-4">
                      <MessageSquarePlus className="w-12 h-12 text-slate-700" />
                      <p>{isAr ? 'اختر نقطة من التقرير أو ابدأ الدردشة هنا لتحسين المحتوى.' : 'Select a point from the report or start chatting here to refine content.'}</p>
                    </div>
                  ) : (
                    chatMessages.map((msg, i) => {
                      let content = msg.content;
                      const hasUpdate = content.includes('<UPDATE>') && content.includes('</UPDATE>');
                      let updateText = '';
                      if (hasUpdate) {
                        const startIndex = content.indexOf('<UPDATE>') + 8;
                        const endIndex = content.indexOf('</UPDATE>');
                        updateText = content.substring(startIndex, endIndex).trim();
                        content = content.replace(/<UPDATE>[\s\S]*?<\/UPDATE>/, '').trim();
                      }

                      return (
                        <div key={i} className={`flex ${msg.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[85%] p-3 rounded-2xl ${msg.role === 'assistant' ? 'bg-slate-800 text-blue-100 rounded-tl-sm' : 'bg-blue-600 text-white rounded-tr-sm'}`}>
                            {content && (
                              <div className="prose prose-sm max-w-none prose-invert">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                              </div>
                            )}
                            {hasUpdate && updateText && (
                              <div className={`mt-3 p-3 bg-blue-900/40 rounded-lg border border-blue-500/30 ${!content ? 'mt-0' : ''}`}>
                                <p className="text-xs text-blue-300 font-bold mb-2 tracking-wider uppercase">{isAr ? 'النص المقترح للتحديث:' : 'Suggested Update:'}</p>
                                <div className="text-sm mb-4 bg-slate-900/50 p-3 rounded prose prose-sm max-w-none prose-invert font-medium">
                                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{updateText}</ReactMarkdown>
                                </div>
                                <Button 
                                  size="sm" 
                                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20"
                                  onClick={() => applyChatUpdate(updateText)}
                                >
                                  {isAr ? 'تطبيق هذا التحديث على التقرير' : 'Apply update to report'}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="p-3 bg-slate-800 rounded-2xl rounded-tl-sm">
                        <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-white/5 border-t border-white/10 shrink-0">
                  <form onSubmit={handleSendMessage} className="relative flex items-center">
                    <input 
                      type="text" 
                      dir={isAr ? 'rtl' : 'ltr'}
                      className="w-full bg-slate-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm placeholder:text-slate-500"
                      placeholder={isAr ? 'اكتب رسالتك للمساعد...' : 'Type your message...'}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                    />
                    <button 
                      type="submit" 
                      disabled={loading || !chatInput.trim()}
                      className={`absolute ${isAr ? 'left-2' : 'right-2'} p-2 rounded-lg text-white transition-colors ${loading || !chatInput.trim() ? 'bg-slate-700 text-slate-500' : 'bg-purple-600 hover:bg-purple-500'}`}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="layout"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col h-full absolute inset-0 bg-slate-900 p-6 space-y-8 overflow-y-auto custom-scrollbar"
              >
                <div className="space-y-2">
                  <h3 className="text-white font-black text-sm uppercase tracking-widest flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-emerald-500" />
                    {isAr ? 'هوامش الصفحة (mm)' : 'Page Margins (mm)'}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {['top', 'bottom', 'left', 'right'].map((dir) => (
                      <div key={dir} className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase font-bold">{isAr ? tDir[dir as keyof typeof tDir] : dir}</label>
                        <input 
                          type="number" 
                          value={layoutConfig.margins[dir as keyof typeof layoutConfig.margins]}
                          onChange={(e) => setLayoutConfig({
                            ...layoutConfig,
                            margins: { ...layoutConfig.margins, [dir]: Number(e.target.value) }
                          })}
                          className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-white font-black text-sm uppercase tracking-widest flex items-center gap-2">
                    <Type className="w-4 h-4 text-emerald-500" />
                    {isAr ? 'حجم الخط الأساسي' : 'Global Font Size'}
                  </h3>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" min="12" max="24" step="1"
                      value={layoutConfig.globalFontSize}
                      onChange={(e) => setLayoutConfig({ ...layoutConfig, globalFontSize: Number(e.target.value) })}
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="text-white font-bold text-xs w-8">{layoutConfig.globalFontSize}px</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-white font-black text-sm uppercase tracking-widest flex items-center gap-2">
                    <Minimize2 className="w-4 h-4 text-emerald-500" />
                    {isAr ? 'المسافات بين الأقسام' : 'Section Spacing'}
                  </h3>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" min="20" max="100" step="5"
                      value={layoutConfig.sectionSpacing}
                      onChange={(e) => setLayoutConfig({ ...layoutConfig, sectionSpacing: Number(e.target.value) })}
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="text-white font-bold text-xs w-8">{layoutConfig.sectionSpacing}px</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-white font-black text-sm uppercase tracking-widest flex items-center gap-2">
                    <Square className="w-4 h-4 text-emerald-500" />
                    {isAr ? 'تدوير حواف البطاقات' : 'Card Corner Radius'}
                  </h3>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" min="0" max="40" step="4"
                      value={layoutConfig.cardRadius}
                      onChange={(e) => setLayoutConfig({ ...layoutConfig, cardRadius: Number(e.target.value) })}
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="text-white font-bold text-xs w-8">{layoutConfig.cardRadius}px</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                   <Button 
                    className="w-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    onClick={() => setLayoutConfig(defaultLayoutConfig)}
                  >
                    {isAr ? 'إعادة ضبط المصنع' : 'Reset to Default'}
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Content Area */}
        <section className="flex-1 bg-slate-100 overflow-y-auto custom-scrollbar p-12 flex justify-center relative">
          <div className="absolute inset-0 bg-[radial-gradient(rgb(226_232_240)_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
          
          <AnimatePresence mode="wait">
            {view === 'history' ? (
              <motion.div
                key="history-page"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-5xl z-10 space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl">
                      <History className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-800 tracking-tight">{t.history}</h2>
                      <p className="text-sm text-slate-500 font-medium">
                        {isAr ? `لديك ${history.length} نتحليل محفوظ` : `You have ${history.length} saved analyses`}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => setView('home')}
                    className="text-xs font-bold gap-2"
                  >
                    <Home className="w-4 h-4" />
                    {t.home}
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {history.map((record) => (
                    <motion.div
                      layout
                      key={record.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg hover:shadow-xl transition-all group"
                    >
                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <h3 className="font-bold text-slate-800 line-clamp-1">{record.data.participantName}</h3>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                              <Calendar className="w-3 h-3" />
                              {new Date(record.timestamp).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                            </div>
                          </div>
                          <button 
                            onClick={() => deleteHistoryItem(record.id)}
                            className="p-2 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 py-2">
                          <div className="p-3 bg-slate-50 rounded-2xl">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{isAr ? 'المعرفي' : 'Cognitive'}</p>
                            <p className="text-lg font-black text-slate-800">{record.data.scores.cognitive}</p>
                          </div>
                          <div className="p-3 bg-slate-50 rounded-2xl">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{isAr ? 'العملي' : 'Practical'}</p>
                            <p className="text-lg font-black text-slate-800">{record.data.scores.practical}</p>
                          </div>
                        </div>

                        <div className="pt-4 flex items-center gap-2">
                          <Button 
                            onClick={() => viewRecord(record)}
                            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold gap-2 h-10"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {isAr ? 'معاينة' : 'Preview'}
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => downloadRecordJson(record)}
                            className="w-10 h-10 p-0 rounded-xl"
                            title={isAr ? 'تحميل JSON' : 'Download JSON'}
                          >
                            <FileUp className="w-4 h-4 rotate-180" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {history.length === 0 && (
                    <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 space-y-4 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                      <History className="w-12 h-12 opacity-20" />
                      <p className="font-bold text-sm">{isAr ? 'لا توجد سجلات محفوظة حالياً' : 'No saved records found'}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : view === 'settings' ? (
              <motion.div
                key="settings-page"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-4xl z-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Left Column: Configuration */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-8 h-full">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <SettingsIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">{t.settings}</h2>
                        <p className="text-sm text-slate-500 font-medium">{isAr ? 'تخصيص تجربة المحرك والاتصال' : 'Customize engine experience and connection'}</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Key className="w-4 h-4 text-blue-500" />
                          {t.apiKeyLabel}
                        </label>
                        <div className="relative group">
                          <input 
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder={t.apiKeyPlaceholder}
                            className="w-full h-12 px-5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all font-mono text-sm pr-12"
                          />
                          <div className="absolute top-1/2 -translate-y-1/2 right-4 text-slate-300 group-hover:text-blue-200 transition-colors">
                            <Terminal className="w-4 h-4" />
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed italic">
                          {t.keyHelp}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Globe className="w-4 h-4 text-blue-500" />
                          {t.aiProviderLabel}
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setAiProvider('gemini')}
                            className={`h-12 rounded-xl border flex items-center justify-center gap-2 font-bold text-sm transition-all ${aiProvider === 'gemini' ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                          >
                            <Sparkles className="w-4 h-4" />
                            Google Gemini
                          </button>
                          <button
                            type="button"
                            onClick={() => setAiProvider('openai')}
                            className={`h-12 rounded-xl border flex items-center justify-center gap-2 font-bold text-sm transition-all ${aiProvider === 'openai' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                          >
                            <MessageSquare className="w-4 h-4" />
                            OpenAI (ChatGPT)
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button 
                          onClick={handleTestKey}
                          disabled={loading || !apiKey}
                          variant="outline"
                          className="flex-1 h-12 gap-2 border-slate-200 font-bold"
                        >
                          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
                          {t.testConnection}
                        </Button>
                        <Button 
                          onClick={handleSaveKey}
                          disabled={!apiKey}
                          className="flex-1 h-12 bg-slate-900 text-white font-bold"
                        >
                          {t.saveApiKey}
                        </Button>
                      </div>

                      {testResult && (
                        <div className={`p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${testResult.success ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                          {testResult.success ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                          <p className="text-xs font-bold">{testResult.message}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Custom Branding */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6 h-full">
                    <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest border-b border-slate-100 pb-4">
                      {isAr ? 'الهوية البصرية' : 'Visual Branding'}
                    </h3>

                    <div className="space-y-6">
                      {/* Logo Upload */}
                      <div className="space-y-3">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{t.companyLogo}</label>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center bg-slate-50 overflow-hidden">
                            {companyLogo ? <img src={companyLogo} className="w-full h-full object-contain" /> : <Monitor className="w-6 h-6 text-slate-200" />}
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm" onClick={() => document.getElementById('logo-up')?.click()} className="text-[10px] font-bold h-8">
                              {t.uploadImage}
                            </Button>
                            <input id="logo-up" type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'COMPANY_LOGO')} />
                            {companyLogo && <button onClick={() => { localStorage.removeItem('COMPANY_LOGO'); setCompanyLogo(null); }} className="text-[10px] text-red-500 font-bold">{t.removeImage}</button>}
                          </div>
                        </div>
                      </div>

                      {/* Stamp Upload */}
                      <div className="space-y-3">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{t.reportStamp}</label>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center bg-slate-50 overflow-hidden">
                            {reportStamp ? <img src={reportStamp} className="w-full h-full object-contain" /> : <ShieldCheck className="w-6 h-6 text-slate-200" />}
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm" onClick={() => document.getElementById('stamp-up')?.click()} className="text-[10px] font-bold h-8">
                              {t.uploadImage}
                            </Button>
                            <input id="stamp-up" type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'REPORT_STAMP')} />
                            {reportStamp && <button onClick={() => { localStorage.removeItem('REPORT_STAMP'); setReportStamp(null); }} className="text-[10px] text-red-500 font-bold">{t.removeImage}</button>}
                          </div>
                        </div>
                      </div>

                      {/* Signature Upload */}
                      <div className="space-y-3">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{t.reportSignature}</label>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center bg-slate-50 overflow-hidden">
                            {reportSignature ? <img src={reportSignature} className="w-full h-full object-contain" /> : <Key className="w-6 h-6 text-slate-200" />}
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm" onClick={() => document.getElementById('sig-up')?.click()} className="text-[10px] font-bold h-8">
                              {t.uploadImage}
                            </Button>
                            <input id="sig-up" type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'REPORT_SIGNATURE')} />
                            {reportSignature && <button onClick={() => { localStorage.removeItem('REPORT_SIGNATURE'); setReportSignature(null); }} className="text-[10px] text-red-500 font-bold">{t.removeImage}</button>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prompt Settings Row */}
                <div className="lg:col-span-12">
                   <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-blue-500" />
                          {t.promptSettingsLabel}
                        </h3>
                        <div className="flex items-center gap-2">
                           <Button variant="ghost" size="sm" onClick={handleResetPrompt} className="text-[10px] font-bold text-slate-400">
                             {t.resetDefault}
                           </Button>
                           <Button onClick={handleSavePrompt} size="sm" className="bg-blue-600 text-white text-[10px] font-bold h-8 px-4">
                             {t.savePrompt}
                           </Button>
                        </div>
                      </div>
                      <textarea 
                        className="w-full h-64 p-6 bg-slate-50 border border-slate-100 rounded-2xl text-sm text-slate-600 font-mono leading-relaxed focus:ring-4 focus:ring-blue-500/5 focus:border-blue-200 outline-none transition-all"
                        placeholder={t.promptPlaceholder}
                        value={language === 'ar' ? customPromptAr : customPromptEn}
                        onChange={(e) => language === 'ar' ? setCustomPromptAr(e.target.value) : setCustomPromptEn(e.target.value)}
                      />
                   </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="home-page"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full max-w-5xl z-10"
              >
                {data ? (
                  <Report 
                    data={data} 
                    isAr={isAr} 
                    isEditable={true} 
                    onUpdate={(field, val, index) => {
                      setData(prev => {
                        if (!prev) return null;
                        const newData = { ...prev };
                        const keys = field.split('.');
                        let current: any = newData;
                        for (let i = 0; i < keys.length - 1; i++) {
                          current[keys[i]] = { ...current[keys[i]] };
                          current = current[keys[i]];
                        }
                        
                        const lastKey = keys[keys.length - 1];
                        if (index !== undefined && Array.isArray(current[lastKey])) {
                          const newArray = [...current[lastKey]];
                          newArray[index] = val;
                          current[lastKey] = newArray;
                        } else {
                          current[lastKey] = val;
                        }
                        return newData;
                      });
                    }}
                    onStartChat={handleStartChat}
                    companyLogo={companyLogo}
                    reportStamp={reportStamp}
                    reportSignature={reportSignature}
                    layoutConfig={layoutConfig}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 text-center space-y-8 bg-white/40 backdrop-blur-md rounded-[40px] border border-white shadow-2xl">
                    <div className="w-24 h-24 bg-slate-900 rounded-[32px] flex items-center justify-center text-white shadow-2xl relative overflow-hidden group">
                      <div className="absolute inset-0 bg-blue-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                      <Database className="w-10 h-10 relative z-10" />
                    </div>
                    <div className="space-y-3 max-w-sm px-6">
                      <h2 className="text-3xl font-black text-slate-800 tracking-tight">{t.waitingData}</h2>
                      <p className="text-slate-500 text-sm font-medium leading-relaxed">
                        {t.waitingDesc}
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={loadSample}
                      className="rounded-full px-8 h-12 font-black text-xs gap-3 border-slate-200 hover:bg-slate-900 hover:text-white transition-all shadow-xl shadow-slate-200/50"
                    >
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      {t.loadSample}
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Status Bar */}
      <footer className="bg-white border-t border-slate-100 px-8 py-3 flex items-center justify-between shrink-0 text-[10px] font-black uppercase tracking-widest text-slate-400 print-hidden">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            {t.systemNominal}
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-3 h-3" />
            {t.storageCloud}
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <History className="w-3 h-3" />
            {t.lastSync}: {new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US')}
          </div>
          <div className="px-3 py-1 bg-slate-50 rounded-full border border-slate-100">
            ENGINE VERSION 2.1.0-PRO
          </div>
        </div>
      </footer>
    </div>
  );
}
