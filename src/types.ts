/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SituationHandlingItem {
  scenario: string;
  choice: string;
  analysis: string;
}

export interface SituationHandlingTheme {
  examples: SituationHandlingItem[];
  synthesis: string;
  frequencyLevel: string; // e.g., "Clear Pattern", "Partial Pattern", "Limited Representation"
}

export interface ReportData {
  participantName: string;
  email: string;
  date: string;
  reportNumber?: string;
  toolType: string;
  scenarioCount: number;
  labels?: Record<string, string>;
  
  overallSummary: string; // 5-8 lines intro
  
  scores: {
    practical: number;
    cognitive: number;
    ethical: number;
    reflective: number;
    emotional: number;
  };

  howYouDecide: {
    generalTrend: string;
    dimensionInteraction: string;
    decisionBuilding: string;
  };

  situationHandling: {
    reflective: SituationHandlingTheme;
    practical: SituationHandlingTheme;
    emotional: SituationHandlingTheme;
    ethical: SituationHandlingTheme;
    cognitive: SituationHandlingTheme;
  };

  finalSynthesis: string;
  strengths: string[];
  developmentAreas: string[];
  
  practicalGuidelines: string[];
  
  followUpPlan: {
    week: number;
    goal: string;
    exercise: string;
    indicator: string;
  }[];

  customQuote: string;
  finalConclusion: string;
}


export interface HistoryRecord {
  id: string;
  data: ReportData;
  originalInput: any;
  timestamp: string;
}

export interface ReportLayoutConfig {
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  globalFontSize: number;
  sectionSpacing: number;
  cardRadius: number;
}
