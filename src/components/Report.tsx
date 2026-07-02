import React, { useState, useEffect } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer
} from 'recharts';
import {
  ChevronUp,
  ChevronDown,
  Sparkles,
  FileText,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { ReportData, ReportLayoutConfig } from '../types';

interface PageContainerProps {
  children: React.ReactNode;
  pageNumber: number;
  total?: number;
  title?: string;
  isAr?: boolean;
  layoutConfig?: ReportLayoutConfig;
  isEditable?: boolean;
  localData?: ReportData;
  handleUpdate?: (field: string, val: any) => void;
  onStartChat?: (field: string, content: string, index?: number) => void;
}

const EditableText = ({ 
  value, 
  onSave, 
  className = "", 
  multiline = false,
  fieldId,
  index,
  sectionId,
  noTextJustify = false,
  isAr = false,
  isEditable = false,
  onStartChat,
  sectionOffsets = {},
  handleNudge,
  suppressMargin = false
}: { 
  value: string; 
  onSave: (val: string) => void; 
  className?: string; 
  multiline?: boolean;
  fieldId?: string;
  index?: number;
  sectionId?: string;
  noTextJustify?: boolean;
  isAr?: boolean;
  isEditable?: boolean;
  onStartChat?: (field: string, content: string, index?: number) => void;
  sectionOffsets?: Record<string, number>;
  handleNudge?: (id: string, amount: number) => void;
  suppressMargin?: boolean;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const offset = (!suppressMargin && sectionId) ? (sectionOffsets?.[sectionId] || 0) : 0;

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  if (!isEditable) return <div className={`${className} leading-relaxed ${noTextJustify ? '' : 'text-justify'}`} style={{ marginTop: offset ? `${offset}px` : undefined }}>{value}</div>;

  if (isEditing) {
    return (
      <div className="relative w-full" style={{ marginTop: offset ? `${offset}px` : undefined }}>
        {multiline ? (
          <textarea
            autoFocus
            className={`w-full p-3 border border-blue-900/20 bg-slate-50 outline-none ${className}`}
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            onBlur={() => { setIsEditing(false); onSave(tempValue); }}
          />
        ) : (
          <input
            autoFocus
            className={`w-full p-2 border border-blue-900/20 bg-slate-50 outline-none ${className}`}
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            onBlur={() => { setIsEditing(false); onSave(tempValue); }}
          />
        )}
      </div>
    );
  }

  return (
    <div 
      className={`relative group cursor-pointer hover:bg-slate-50/80 transition-colors p-1 -m-1 ${className} leading-relaxed ${noTextJustify ? '' : 'text-justify'}`}
      onClick={() => setIsEditing(true)}
      style={{ marginTop: offset ? `${offset}px` : undefined }}
    >
      {value || (isAr ? '[اضغط للإضافة...]' : '[Click to add...]')}
      <div className={`absolute ${isAr ? '-left-12' : '-right-12'} top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden z-50`}>
         <button 
           onClick={(e) => { e.stopPropagation(); onStartChat?.(fieldId || 'content', value, index); }}
           className="p-1 bg-slate-900 text-white rounded shadow-sm hover:bg-slate-800"
         >
           <Sparkles className="w-3 h-3" />
         </button>
         {sectionId && handleNudge && (
           <div className="flex flex-col gap-1">
              <button 
                onClick={(e) => { e.stopPropagation(); handleNudge(sectionId, -10); }}
                className="p-1 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); handleNudge(sectionId, 10); }}
                className="p-1 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
           </div>
         )}
      </div>
    </div>
  );
};

const PageContainer = ({ 
  children, 
  pageNumber, 
  total, 
  title, 
  isAr, 
  layoutConfig,
  isEditable,
  localData,
  handleUpdate,
  onStartChat
}: PageContainerProps) => {
  const margins = layoutConfig?.margins || { top: 15, bottom: 15, left: 15, right: 15 };
  
  return (
    <div className={`preview-content bg-white relative text-slate-900 ${pageNumber > 1 ? 'page-break' : ''} ${isAr ? 'rtl' : 'ltr'} w-[210mm] min-h-[297mm] mx-auto mb-10 shadow-sm border border-slate-100 print:shadow-none print:border-none print:m-0 print:w-full print:min-h-0`}
      style={{
        paddingTop: `${margins.top}mm`,
        paddingBottom: `${margins.bottom}mm`,
        paddingLeft: `${margins.left}mm`,
        paddingRight: `${margins.right}mm`,
        fontSize: `${layoutConfig?.globalFontSize}px`
      }}
    >
      <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
        <div className="flex items-center gap-4">
           <span>
             {localData && handleUpdate ? (
               <EditableText 
                 value={localData.labels?.officialDoc || (isAr ? 'وثيقة تقييم رسمية' : 'OFFICIAL EVALUATION DOCUMENT')} 
                 onSave={(val) => handleUpdate('labels.officialDoc', val)}
                 noTextJustify={true}
                 isAr={isAr}
                 isEditable={isEditable}
                 onStartChat={onStartChat}
               />
             ) : (
               <span>{isAr ? 'وثيقة تقييم رسمية' : 'OFFICIAL EVALUATION DOCUMENT'}</span>
             )}
           </span>
           <span className="opacity-30">|</span>
           <span>{title}</span>
        </div>
        <div className="flex gap-1">
          {localData && handleUpdate ? (
            <EditableText 
              value={localData.labels?.pageLabel || (isAr ? 'صفحة' : 'PAGE')} 
              onSave={(val) => handleUpdate('labels.pageLabel', val)}
              noTextJustify={true}
              isAr={isAr}
              isEditable={isEditable}
              onStartChat={onStartChat}
            /> 
          ) : (
            <span>{isAr ? 'صفحة' : 'PAGE'}</span>
          )}
          {pageNumber} / {total}
        </div>
      </div>
      
      <div className="relative z-10 h-full flex flex-col">
        {children}
      </div>
    </div>
  );
};

interface ReportProps {
  data: ReportData;
  isAr: boolean;
  isEditable?: boolean;
  onUpdate?: (field: string, val: any, index?: number) => void;
  onStartChat?: (field: string, content: string, index?: number) => void;
  companyLogo?: string | null;
  reportStamp?: string | null;
  reportSignature?: string | null;
  layoutConfig?: ReportLayoutConfig;
}

export default function Report({
  data,
  isAr,
  isEditable = false,
  onUpdate,
  onStartChat,
  companyLogo,
  reportStamp,
  reportSignature,
  layoutConfig
}: ReportProps) {
  const [localData, setLocalData] = useState(data);
  const [sectionOffsets, setSectionOffsets] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('REPORT_SECTION_OFFSETS');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    setLocalData(data);
  }, [data]);

  useEffect(() => {
    localStorage.setItem('REPORT_SECTION_OFFSETS', JSON.stringify(sectionOffsets));
  }, [sectionOffsets]);

  const handleUpdate = (field: string, val: any, index?: number) => {
    let newData = { ...localData };
    
    // Support nested field updates (e.g. 'labels.modelTitle')
    const keys = field.split('.');
    if (keys.length > 1) {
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
    } else {
      if (index !== undefined && Array.isArray((newData as any)[field])) {
        const newArray = [...((newData as any)[field])];
        newArray[index] = val;
        (newData as any)[field] = newArray;
      } else {
        (newData as any)[field] = val;
      }
    }
    
    setLocalData(newData);
    if (onUpdate) onUpdate(field, val, index);
  };

  const handleNudge = (id: string, amount: number) => {
    setSectionOffsets(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + amount
    }));
  };


  const WrappedEditableText = (props: any) => (
    <EditableText 
      {...props} 
      isAr={isAr} 
      isEditable={isEditable} 
      onStartChat={onStartChat} 
      sectionOffsets={sectionOffsets} 
      handleNudge={handleNudge} 
    />
  );

  const SectionTitle = ({ children, id, fieldId }: { children: string, id?: string, fieldId?: string }) => {
    const offset = id ? (sectionOffsets[id] || 0) : 0;
    return (
      <div className="flex items-center gap-4 border-b-2 border-slate-900 pb-2 mb-6 group section-header" style={{ marginTop: offset ? `${offset}px` : undefined }}>
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-[0.2em] flex-1">
          <WrappedEditableText
            value={children}
            onSave={(val: string) => fieldId && handleUpdate(fieldId, val)}
            className="w-full"
            noTextJustify={true}
            fieldId={fieldId}
          />
        </h2>
        {id && isEditable && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
            <button onClick={() => handleNudge(id, -5)} className="p-0.5 bg-slate-100 rounded hover:bg-slate-200"><ChevronUp className="w-3 h-3" /></button>
            <button onClick={() => handleNudge(id, 5)} className="p-0.5 bg-slate-100 rounded hover:bg-slate-200"><ChevronDown className="w-3 h-3" /></button>
          </div>
        )}
      </div>
    );
  };

  const t = {
    practical: isAr ? 'العملي' : 'Practical',
    cognitive: isAr ? 'المعرفي' : 'Cognitive',
    ethical: isAr ? 'الأخلاقي' : 'Ethical',
    reflective: isAr ? 'التأملي' : 'Reflective',
    emotional: isAr ? 'العاطفي' : 'Emotional'
  };

  const pageContainerProps = {
    isAr,
    layoutConfig,
    isEditable,
    localData,
    handleUpdate,
    onStartChat
  };

  return (
    <div id="report-container" className="flex flex-col mx-auto w-full max-w-[210mm] print:max-w-none bg-transparent">
      {/* Page 1: Formal Cover Page */}
      <PageContainer pageNumber={1} total={6} title={isAr ? "تقرير التحليل والتقييم" : "Evaluation & Analysis Report"} {...pageContainerProps}>
        <div className="flex-1 flex flex-col items-center justify-between py-12 text-center h-[250mm]">
          <div className="w-full flex flex-col items-center space-y-8">
            {companyLogo && <img src={companyLogo} className="h-20 object-contain grayscale" alt="Logo" />}

            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-[0.4em]">
                <WrappedEditableText
                  value={localData.labels?.modelTitle || (isAr ? "نموذج الحكمة لاتخاذ القرار" : "WISDOM MODEL OF DECISION MAKING")}
                  onSave={(val: string) => handleUpdate('labels.modelTitle', val)}
                  noTextJustify={true}
                  fieldId="labels.modelTitle"
                />
              </div>
              <div className="h-[2px] w-12 bg-slate-900 mx-auto"></div>
            </div>

            <div className="space-y-6 pt-10">
              <h1 className="text-5xl font-extrabold text-slate-900 uppercase tracking-tighter leading-none">
                <WrappedEditableText
                  value={localData.labels?.reportTitleLine1 || (isAr ? "سِمة اتخاذ القرار التربوي" : "EDUCATIONAL DECISION TRAIT")}
                  onSave={(val) => handleUpdate('labels.reportTitleLine1', val)}
                  noTextJustify={true}
                  fieldId="labels.reportTitleLine1"
                /> <br />
                <span className="text-slate-400 font-light text-3xl mt-4 block leading-snug">
                  <WrappedEditableText
                    value={localData.labels?.reportTitleLine2 || (isAr ? `قراءة تحليلية في أداء المربي ${localData.participantName || ''}` : `Analytical Reading for ${localData.participantName || ''}`)}
                    onSave={(val) => handleUpdate('labels.reportTitleLine2', val)}
                    noTextJustify={true}
                    fieldId="labels.reportTitleLine2"
                  />
                </span>
              </h1>
              <div className="text-sm font-bold text-slate-600 uppercase tracking-[0.2em]">
                <WrappedEditableText
                  value={localData.labels?.confidentialLabel || (isAr ? "تقرير أكاديمي سري" : "CONFIDENTIAL ACADEMIC REPORT")}
                  onSave={(val: string) => handleUpdate('labels.confidentialLabel', val)}
                  noTextJustify={true}
                  fieldId="labels.confidentialLabel"
                />
              </div>
            </div>
          </div>

          <div className="w-full max-w-sm border-y border-slate-200 py-6 my-6">
            <div className="grid grid-cols-2 gap-y-4 text-xs font-bold">
              <span className="text-slate-400 uppercase tracking-widest text-left">
                <WrappedEditableText
                  value={localData.labels?.participantLabel || (isAr ? "اسم المشارك" : "PARTICIPANT")}
                  onSave={(val) => handleUpdate('labels.participantLabel', val)}
                  noTextJustify={true}
                  fieldId="labels.participantLabel"
                />
              </span>
              <span className="text-slate-900 text-right">
                <WrappedEditableText
                  value={localData.participantName}
                  onSave={(val) => handleUpdate('participantName', val)}
                  noTextJustify={true}
                  fieldId="participantName"
                />
              </span>

              <span className="text-slate-400 uppercase tracking-widest text-left">
                <WrappedEditableText
                  value={localData.labels?.dateIssuedLabel || (isAr ? "تاريخ الإصدار" : "DATE ISSUED")}
                  onSave={(val) => handleUpdate('labels.dateIssuedLabel', val)}
                  noTextJustify={true}
                  fieldId="labels.dateIssuedLabel"
                />
              </span>
              <span className="text-slate-900 text-right">
                <WrappedEditableText
                  value={localData.date}
                  onSave={(val) => handleUpdate('date', val)}
                  noTextJustify={true}
                  fieldId="date"
                />
              </span>

              <span className="text-slate-400 uppercase tracking-widest text-left">
                <WrappedEditableText
                  value={localData.labels?.refNumLabel || (isAr ? "رقم المرجع" : "REF NUMBER")}
                  onSave={(val) => handleUpdate('labels.refNumLabel', val)}
                  noTextJustify={true}
                  fieldId="labels.refNumLabel"
                />
              </span>
              <span className="text-slate-900 text-right">
                <WrappedEditableText
                  value={localData.reportNumber || 'WM-2024-001'}
                  onSave={(val) => handleUpdate('reportNumber', val)}
                  noTextJustify={true}
                  fieldId="reportNumber"
                />
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] text-slate-400 font-medium max-w-md mx-auto leading-relaxed">
              {isAr
                ? "يحتوي هذا المستند على نتائج تحليلية دقيقة بناءً على نموذج الحكمة. المعلومات الواردة هنا سرية ومخصصة للمشارك والمؤسسة المعنية فقط."
                : "This document contains precise analytical results based on the Wisdom Model. The information herein is confidential and intended only for the participant and the respective organization."}
            </p>
            {reportStamp && <img src={reportStamp} className="h-16 opacity-40 grayscale mx-auto" alt="Stamp" />}
          </div>
        </div>
      </PageContainer>

      {/* Page 2: Summary & Radar Chart (Core Graphic) */}
      <PageContainer pageNumber={2} total={6} title={isAr ? "الملخص والنتائج البيانية" : "Summary & Visual Results"} {...pageContainerProps}>
        <div className="px-8 py-4 space-y-12">
          <section>
            <SectionTitle id="summary" fieldId="labels.executiveSummary">{localData.labels?.executiveSummary || (isAr ? "1. الملخص التنفيذي" : "1. Executive Summary")}</SectionTitle>
            <div className="text-sm text-slate-700 font-sans border-r-4 border-slate-900 pr-6 mr-2">
              <WrappedEditableText
                value={localData.overallSummary}
                onSave={(val) => handleUpdate('overallSummary', val)}
                multiline={true}
                sectionId="summary-text"
                fieldId="overallSummary"
              />
            </div>
          </section>

          <section>
            <SectionTitle id="radar" fieldId="labels.visualRadar">{localData.labels?.visualRadar || (isAr ? "2. التمثيل البياني للأداء (رادار)" : "2. Visual Performance Radar")}</SectionTitle>
            <div className="flex flex-col items-center justify-center w-full">
              {/* Scores moved above the chart for better visibility and less overlap */}
              <div className="mb-12 grid grid-cols-5 gap-6 w-full max-w-2xl">
                {Object.entries(localData.scores).map(([key, val]) => (
                  <div key={key} className="text-center group">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1 group-hover:text-slate-900 transition-colors">
                      {t[key as keyof typeof t] || key}
                    </p>
                    <div className="h-1 bg-slate-100 mb-2 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-900" style={{ width: `${val}%` }}></div>
                    </div>
                    <p className="text-xl font-black text-slate-900">{val}%</p>
                  </div>
                ))}
              </div>

              <div className="h-[400px] w-full max-w-2xl border border-slate-50 bg-slate-50/30 rounded-3xl p-8 flex items-center justify-center relative overflow-visible">
                <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-30"></div>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="55%" data={[
                    { subject: t.practical, A: localData.scores.practical, fullMark: 100 },
                    { subject: t.cognitive, A: localData.scores.cognitive, fullMark: 100 },
                    { subject: t.ethical, A: localData.scores.ethical, fullMark: 100 },
                    { subject: t.reflective, A: localData.scores.reflective, fullMark: 100 },
                    { subject: t.emotional, A: localData.scores.emotional, fullMark: 100 },
                  ]}>
                    <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 11, fontWeight: 900 }} />
                    <Radar
                      name="Wisdom Score"
                      dataKey="A"
                      stroke="#0f172a"
                      strokeWidth={3}
                      fill="#0f172a"
                      fillOpacity={0.15}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>
      </PageContainer>

      {/* Page 3: Behavioral Analysis */}
      <PageContainer pageNumber={3} total={6} title={isAr ? "التحليل السلوكي" : "Behavioral Analysis"} {...pageContainerProps}>
        <div className="px-8 py-4 space-y-12">
          <section>
            <SectionTitle id="patterns">{isAr ? "3. أنماط اتخاذ القرار" : "3. Decision Patterns"}</SectionTitle>
            <div className="space-y-8">
              <div className="space-y-2">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">{isAr ? "3.1 الاتجاه العام" : "3.1 General Trend"}</h3>
                <WrappedEditableText
                  value={localData.howYouDecide.generalTrend}
                  onSave={(val) => handleUpdate('howYouDecide.generalTrend', val)}
                  multiline={true}
                  className="text-sm text-slate-600"
                  sectionId="trend"
                  fieldId="howYouDecide.generalTrend"
                />
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">{isAr ? "3.2 بناء القرار" : "3.2 Decision Building"}</h3>
                <WrappedEditableText
                  value={localData.howYouDecide.decisionBuilding}
                  onSave={(val) => handleUpdate('howYouDecide.decisionBuilding', val)}
                  multiline={true}
                  className="text-sm text-slate-600"
                  sectionId="building"
                  fieldId="howYouDecide.decisionBuilding"
                />
              </div>
            </div>
          </section>

          <section>
            <SectionTitle id="qualities" fieldId="labels.traits">{localData.labels?.traits || (isAr ? "4. السمات والخصائص" : "4. Traits & Characteristics")}</SectionTitle>
            <div className="grid grid-cols-2 gap-12">
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-900 border-r-4 border-slate-900 pr-3 uppercase tracking-wider">
                  <WrappedEditableText
                    value={localData.labels?.coreStrengths || (isAr ? "نقاط القوة المحورية" : "Core Strengths")}
                    onSave={(val) => handleUpdate('labels.coreStrengths', val)}
                    noTextJustify={true}
                    fieldId="labels.coreStrengths"
                  />
                </h3>
                <div className="space-y-3">
                  {Array.isArray(localData.strengths) && localData.strengths.map((item, idx) => {
                    const sId = `strength-${idx}`;
                    const offset = sectionOffsets[sId] || 0;
                    return (
                      <div key={idx} className="flex gap-3 text-sm" style={{ marginTop: offset ? `${offset}px` : undefined }}>
                        <span className="font-black text-slate-300">{idx + 1}.</span>
                        <WrappedEditableText
                          value={item}
                          onSave={(val: string) => handleUpdate('strengths', val, idx)}
                          className="text-slate-700"
                          sectionId={sId}
                          suppressMargin={true}
                          fieldId="strengths"
                          index={idx}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-900 border-r-4 border-slate-400 pr-3 uppercase tracking-wider">
                  <WrappedEditableText
                    value={localData.labels?.improvementAreas || (isAr ? "فرص التحسين" : "Improvement Areas")}
                    onSave={(val) => handleUpdate('labels.improvementAreas', val)}
                    noTextJustify={true}
                    fieldId="labels.improvementAreas"
                  />
                </h3>
                <div className="space-y-3">
                  {Array.isArray(localData.developmentAreas) && localData.developmentAreas.map((item, idx) => {
                    const sId = `dev-${idx}`;
                    const offset = sectionOffsets[sId] || 0;
                    return (
                      <div key={idx} className="flex gap-3 text-sm" style={{ marginTop: offset ? `${offset}px` : undefined }}>
                        <span className="font-black text-slate-300">{idx + 1}.</span>
                        <WrappedEditableText
                          value={item}
                          onSave={(val: string) => handleUpdate('developmentAreas', val, idx)}
                          className="text-slate-700"
                          sectionId={sId}
                          suppressMargin={true}
                          fieldId="developmentAreas"
                          index={idx}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      </PageContainer>

      {/* Page 4: Situation Analysis */}
      <PageContainer pageNumber={4} total={6} title={localData.labels?.situationPage || (isAr ? "تحليل المواقف" : "Situation Analysis")} {...pageContainerProps}>
        <div className="px-8 py-4 space-y-12">
          <section>
            <SectionTitle id="situations" fieldId="labels.situationMatrix">{localData.labels?.situationMatrix || (isAr ? "5. مصفوفة التعامل مع المواقف" : "5. Situation Handling Matrix")}</SectionTitle>
            <div className="space-y-8">
              {(['reflective', 'practical', 'emotional', 'ethical', 'cognitive'] as const).map((axis) => {
                const themeData = localData.situationHandling?.[axis];
                if (!themeData || !themeData.examples) return null;
                const sId = `axis-${axis}`;
                const offset = sectionOffsets[sId] || 0;
                
                return (
                  <div key={axis} className="p-6 border-b border-slate-200 bg-white space-y-4" style={{ marginTop: offset ? `${offset}px` : undefined }}>
                    <div className="flex justify-between items-center mb-2 group relative">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-black text-slate-900 uppercase tracking-widest">
                          {t[axis as keyof typeof t] || axis}
                        </span>
                        {isEditable && (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                            <button onClick={(e) => { e.stopPropagation(); handleNudge(sId, -10); }} className="p-0.5 bg-slate-100 rounded hover:bg-slate-200"><ChevronUp className="w-3 h-3" /></button>
                            <button onClick={(e) => { e.stopPropagation(); handleNudge(sId, 10); }} className="p-0.5 bg-slate-100 rounded hover:bg-slate-200"><ChevronDown className="w-3 h-3" /></button>
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-bold">
                        <WrappedEditableText
                          value={themeData.frequencyLevel}
                          onSave={(val: string) => handleUpdate(`situationHandling.${axis}.frequencyLevel`, val)}
                          noTextJustify={true}
                          fieldId={`situationHandling.${axis}.frequencyLevel`}
                        />
                      </span>
                    </div>
                    
                    <div className="space-y-2 border-b border-slate-100 pb-4 mb-4" style={{ marginTop: (sectionOffsets[`synthesis-${axis}`] || 0) ? `${sectionOffsets[`synthesis-${axis}`]}px` : undefined }}>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">
                        {isAr ? "القراءة التركيبية للنمط:" : "Pattern Synthesis:"}
                      </div>
                      <WrappedEditableText
                        value={themeData.synthesis}
                        onSave={(val: string) => handleUpdate(`situationHandling.${axis}.synthesis`, val)}
                        className="text-sm text-slate-700 italic leading-relaxed"
                        sectionId={`synthesis-${axis}`}
                        multiline={true}
                        suppressMargin={true}
                        fieldId={`situationHandling.${axis}.synthesis`}
                      />
                    </div>

                    <div className="space-y-6">
                      {themeData.examples.map((item, idx) => {
                        const sId = `scenario-${axis}-${idx}`;
                        const offset = sectionOffsets[sId] || 0;
                        return (
                          <div key={idx} className="space-y-4" style={{ marginTop: offset ? `${offset}px` : undefined }}>
                            <div className="flex justify-between items-center group relative">
                              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">
                                <WrappedEditableText
                                  value={localData.labels?.scenarioLabel || (isAr ? "موقف تربوي" : "SCENARIO")}
                                  onSave={(val: string) => handleUpdate('labels.scenarioLabel', val)}
                                  noTextJustify={true}
                                  fieldId="labels.scenarioLabel"
                                /> #{idx + 1}
                              </span>
                              {isEditable && (
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                                  <button onClick={() => handleNudge(sId, -10)} className="p-0.5 bg-slate-100 rounded hover:bg-slate-200"><ChevronUp className="w-3 h-3" /></button>
                                  <button onClick={() => handleNudge(sId, 10)} className="p-0.5 bg-slate-100 rounded hover:bg-slate-200"><ChevronDown className="w-3 h-3" /></button>
                                </div>
                              )}
                            </div>
                            
                            <div className="space-y-2">
                              <div className="text-[10px] font-bold text-slate-400 uppercase">
                                <WrappedEditableText
                                  value={localData.labels?.scenarioDescLabel || (isAr ? "توصيف الموقف:" : "Scenario Description:")}
                                  onSave={(val: string) => handleUpdate('labels.scenarioDescLabel', val)}
                                  noTextJustify={true}
                                  fieldId="labels.scenarioDescLabel"
                                />
                              </div>
                              <WrappedEditableText
                                value={item.scenario}
                                onSave={(val: string) => {
                                  const newArr = [...themeData.examples];
                                  newArr[idx] = { ...newArr[idx], scenario: val };
                                  handleUpdate(`situationHandling.${axis}.examples`, newArr);
                                }}
                                className="text-sm text-slate-800 italic"
                                fieldId={`situationHandling.${axis}.examples.scenario`}
                                index={idx}
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="text-[10px] font-bold text-slate-400 uppercase">
                                <WrappedEditableText
                                  value={localData.labels?.strategicAnalysisLabel || (isAr ? "التحليل الاستراتيجي:" : "Strategic Analysis:")}
                                  onSave={(val: string) => handleUpdate('labels.strategicAnalysisLabel', val)}
                                  noTextJustify={true}
                                  fieldId="labels.strategicAnalysisLabel"
                                />
                              </div>
                              <WrappedEditableText
                                value={item.analysis}
                                onSave={(val: string) => {
                                  const newArr = [...themeData.examples];
                                  newArr[idx] = { ...newArr[idx], analysis: val };
                                  handleUpdate(`situationHandling.${axis}.examples`, newArr);
                                }}
                                className="text-sm text-slate-600 leading-relaxed"
                                fieldId={`situationHandling.${axis}.examples.analysis`}
                                index={idx}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </PageContainer>

      {/* Page 5: Action Plan */}
      <PageContainer pageNumber={5} total={6} title={localData.labels?.actionPlanPage || (isAr ? "خطة العمل" : "Action Plan")} {...pageContainerProps}>
        <div className="px-8 py-4 space-y-12">
          <section>
            <SectionTitle id="guidelines" fieldId="labels.careerGuidelines">{localData.labels?.careerGuidelines || (isAr ? "6. توجيهات المسار المهني" : "6. Professional Career Guidelines")}</SectionTitle>
            <div className="space-y-4 font-sans">
              {Array.isArray(localData.practicalGuidelines) && localData.practicalGuidelines.map((item, idx) => {
                const sId = `guide-${idx}`;
                const offset = sectionOffsets[sId] || 0;
                return (
                  <div key={idx} className="flex gap-4 p-4 border-b border-slate-100 items-start" style={{ marginTop: offset ? `${offset}px` : undefined }}>
                    <div className="text-slate-900 font-black pt-1">●</div>
                    <WrappedEditableText
                      value={item}
                      onSave={(val: string) => handleUpdate('practicalGuidelines', val, idx)}
                      className="text-sm text-slate-700 flex-1"
                      fieldId="practicalGuidelines"
                      index={idx}
                      sectionId={sId}
                      suppressMargin={true}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <SectionTitle id="plan" fieldId="labels.timeline">{localData.labels?.timeline || (isAr ? "7. الخطة الزمنية المقترحة" : "7. Proposed Timeline")}</SectionTitle>
            <div className="grid grid-cols-1 gap-4 pt-4">
              {Array.isArray(localData.followUpPlan) && localData.followUpPlan.map((item, idx) => {
                const sId = `plan-card-${idx}`;
                const offset = sectionOffsets[sId] || 0;
                return (
                  <div key={idx} className="flex gap-0 bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group" style={{ marginTop: offset ? `${offset}px` : undefined }}>
                    <div className="w-20 bg-slate-900 flex flex-col items-center justify-center text-white shrink-0 relative">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">{isAr ? "أسبوع" : "WEEK"}</span>
                      <span className="text-2xl font-black">{item.week}</span>
                      {isEditable && (
                        <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                          <button onClick={() => handleNudge(sId, -10)} className="p-0.5 bg-white/20 rounded hover:bg-white/40"><ChevronUp className="w-3 h-3" /></button>
                          <button onClick={() => handleNudge(sId, 10)} className="p-0.5 bg-white/20 rounded hover:bg-white/40"><ChevronDown className="w-3 h-3" /></button>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{isAr ? "الهدف الرئيسي" : "PRIMARY GOAL"}</p>
                        <WrappedEditableText
                          value={item.goal}
                          onSave={(val: string) => {
                            const newPlan = [...localData.followUpPlan];
                            newPlan[idx].goal = val;
                            handleUpdate('followUpPlan', newPlan);
                          }}
                          className="font-black text-slate-900 text-base"
                          noTextJustify={true}
                          fieldId="followUpPlan.goal"
                          index={idx}
                        />
                      </div>
                      <div className="space-y-1 border-r border-slate-100 pr-6">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{isAr ? "الإجراء المقترح" : "SUGGESTED ACTION"}</p>
                        <WrappedEditableText
                          value={item.exercise}
                          onSave={(val: string) => {
                            const newPlan = [...localData.followUpPlan];
                            newPlan[idx].exercise = val;
                            handleUpdate('followUpPlan', newPlan);
                          }}
                          className="text-sm text-slate-600 font-medium leading-relaxed"
                          fieldId="followUpPlan.exercise"
                          index={idx}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </PageContainer>

      {/* Page 6: Formal Conclusion & Sign-off */}
      <PageContainer pageNumber={6} total={6} title={localData.labels?.conclusionPage || (isAr ? "الخاتمة والتصديق" : "Conclusion & Validation")} {...pageContainerProps}>
        <div className="px-8 py-4 space-y-12 flex-1 flex flex-col">
          <section>
            <SectionTitle id="conclusion" fieldId="labels.finalEval">{localData.labels?.finalEval || (isAr ? "8. التقييم النهائي الشامل" : "8. Final Comprehensive Evaluation")}</SectionTitle>
            <div className="p-10 border border-slate-200 bg-slate-50 font-sans text-lg leading-relaxed italic text-slate-800">
              <WrappedEditableText
                value={localData.finalSynthesis}
                onSave={(val) => handleUpdate('finalSynthesis', val)}
                multiline={true}
                sectionId="synth-text"
                fieldId="finalSynthesis"
              />
            </div>
          </section>

          <section className="flex-1 flex flex-col justify-center items-center py-20">
            <div className="w-full max-w-lg text-center space-y-6">
              <div className="h-[2px] w-24 bg-slate-900 mx-auto"></div>
              <WrappedEditableText
                value={localData.customQuote}
                onSave={(val) => handleUpdate('customQuote', val)}
                className="text-2xl font-sans text-slate-900 italic px-10"
                sectionId="quote-text"
                fieldId="customQuote"
              />
              <div className="h-[2px] w-24 bg-slate-900 mx-auto"></div>
            </div>
          </section>

          <div className="pt-10 border-t-2 border-slate-900 grid grid-cols-2 gap-20">
            <div className="space-y-6">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <WrappedEditableText
                  value={localData.labels?.validationLabel || (isAr ? "المصادقة والاعتماد" : "VALIDATION & APPROVAL")}
                  onSave={(val) => handleUpdate('labels.validationLabel', val)}
                  noTextJustify={true}
                  fieldId="labels.validationLabel"
                />
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-slate-900">
                    <WrappedEditableText
                      value={localData.labels?.signatureLabel || (isAr ? "توقيع المحلل المعتمد:" : "Authorized Analyst Signature:")}
                      onSave={(val) => handleUpdate('labels.signatureLabel', val)}
                      noTextJustify={true}
                      fieldId="labels.signatureLabel"
                    />
                  </div>
                  <div className="h-16 border-b border-slate-200 flex items-end pb-2">
                    {reportSignature && <img src={reportSignature} className="h-full object-contain grayscale mix-blend-multiply" />}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-slate-900">
                    <WrappedEditableText
                      value={localData.labels?.stampLabel || (isAr ? "ختم المؤسسة الرسمية:" : "Official Organization Stamp:")}
                      onSave={(val) => handleUpdate('labels.stampLabel', val)}
                      noTextJustify={true}
                      fieldId="labels.stampLabel"
                    />
                  </div>
                  <div className="h-24 flex items-center">
                    {reportStamp && <img src={reportStamp} className="h-full object-contain grayscale opacity-60 mix-blend-multiply" />}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-end text-right space-y-1">
              <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
                <WrappedEditableText
                  value={localData.labels?.issuedOnLabel || (isAr ? "صدر في التاريخ الموضح أدناه" : "ISSUED ON THE DATE BELOW")}
                  onSave={(val) => handleUpdate('labels.issuedOnLabel', val)}
                  noTextJustify={true}
                  fieldId="labels.issuedOnLabel"
                />
              </div>
              <div className="text-xl font-black text-slate-900">
                <WrappedEditableText
                  value={localData.date}
                  onSave={(val: string) => handleUpdate('date', val)}
                  noTextJustify={true}
                  fieldId="date"
                />
              </div>
              <div className="pt-4">
                <div className="text-[8px] text-slate-400 max-w-[200px] mr-0 ml-auto leading-tight">
                  <WrappedEditableText
                    value={localData.labels?.footerNote || (isAr ? "هذا التقرير تم توليده آلياً ويخضع لمعايير الجودة الأكاديمية." : "This report was auto-generated and is subject to academic quality standards.")}
                    onSave={(val) => handleUpdate('labels.footerNote', val)}
                    noTextJustify={true}
                    fieldId="labels.footerNote"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
