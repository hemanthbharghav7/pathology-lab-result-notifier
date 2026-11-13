/**
 * EXACTLY FIVE-CATEGORY REPORT CLASSIFICATION ENGINE
 * 
 * Clinical Pathology Disciplines:
 * 1. Hematology (HEM)
 * 2. Biochemistry (BIO)
 * 3. Histopathology (HIS)
 * 4. Microbiology (MIC)
 * 5. Immunology (IMM)
 * 
 * Deterministic Precedence Rules:
 * - Precedence 1: Validated Structured Identifier Category Code
 * - Precedence 2: Standard Clinical Laboratory Test Code Lookup
 * - Precedence 3: Clinical Keyword & Pattern Density Analysis
 * - Precedence 4: Conflicting Patterns Precedence Hierarchy:
 *                 HISTOPATHOLOGY > MICROBIOLOGY > HEMATOLOGY > BIOCHEMISTRY > IMMUNOLOGY
 * - Precedence 5: Documented Exception Path: Central Triage Queue
 */

const CATEGORIES = {
  HEM: {
    code: 'HEM',
    name: 'Hematology',
    department: 'Department of Hematology & Coagulation',
    description: 'Complete blood count, coagulation profiles, hemoglobinopathies, and bone marrow cellularity.'
  },
  BIO: {
    code: 'BIO',
    name: 'Biochemistry',
    department: 'Department of Clinical Biochemistry & Endocrinology',
    description: 'Electrolyte panels, renal/liver profiles, lipid assays, glucose, enzyme biomarkers, and metabolic panels.'
  },
  HIS: {
    code: 'HIS',
    name: 'Histopathology',
    department: 'Department of Surgical Pathology & Anatomical Histology',
    description: 'Tissue biopsy evaluation, neoplasm margins, histological grading, cytology, and immunohistochemistry.'
  },
  MIC: {
    code: 'MIC',
    name: 'Microbiology',
    department: 'Department of Medical Microbiology & Infectious Diseases',
    description: 'Bacterial/fungal cultures, Gram stains, antibiotic susceptibility profiles, and pathogenic identification.'
  },
  IMM: {
    code: 'IMM',
    name: 'Immunology',
    department: 'Department of Immunology, Serology & Autoimmunity',
    description: 'Autoantibody titers, ELISA diagnostics, viral serology (HIV, Hepatitis), and immunoglobulins.'
  }
};

// Deterministic conflict resolution precedence order
const CONFLICT_PRECEDENCE = ['HIS', 'MIC', 'HEM', 'BIO', 'IMM'];

// Laboratory Test Code Master Dictionary
const TEST_CODE_MAP = {
  // Hematology
  'CBC': 'HEM',
  'HGB': 'HEM',
  'PLT': 'HEM',
  'WBC_DIFF': 'HEM',
  'PT_INR': 'HEM',
  'ESR': 'HEM',
  'PERIPH_SMEAR': 'HEM',
  'COAG_PROFILE': 'HEM',

  // Biochemistry
  'GLU_FAST': 'BIO',
  'HBA1C': 'BIO',
  'LIPID_PANEL': 'BIO',
  'LFT': 'BIO',
  'KFT_RFT': 'BIO',
  'CREATININE': 'BIO',
  'ELECTROLYTES': 'BIO',
  'SERUM_AMYLASE': 'BIO',
  'TROPONIN_I': 'BIO',

  // Histopathology
  'BIOPSY_PUNCH': 'HIS',
  'BX_EXCISION': 'HIS',
  'FNA_CYTO': 'HIS',
  'TISSUE_HISTO': 'HIS',
  'HE_STAIN': 'HIS',
  'NEO_MARGINS': 'HIS',
  'PAP_SMEAR': 'HIS',

  // Microbiology
  'CULT_BLD': 'MIC',
  'CULT_URINE': 'MIC',
  'CULT_SPUTUM': 'MIC',
  'ANTIBIO_SENS': 'MIC',
  'GRAM_STAIN': 'MIC',
  'AFB_TB': 'MIC',
  'FUNGAL_KOH': 'MIC',

  // Immunology
  'ANA_TITER': 'IMM',
  'RF_FACTOR': 'IMM',
  'ELISA_IGG': 'IMM',
  'HIV_AG_AB': 'IMM',
  'HEPATITIS_PANEL': 'IMM',
  'CRP_QUANT': 'IMM',
  'COMPLEMENT_C3_C4': 'IMM',
  'ANTI_TPO': 'IMM'
};

// Clinical Keywords Dictionary for pattern matching
const CATEGORY_KEYWORDS = {
  HEM: [
    'hemoglobin', 'platelet', 'rbc', 'wbc', 'leukocyte', 'erythrocyte',
    'hematocrit', 'anemia', 'coagulation', 'prothrombin', 'inr', 'neutrophil',
    'lymphocyte', 'monocyte', 'eosinophil', 'basophil', 'blood smear', 'leukemia'
  ],
  BIO: [
    'glucose', 'creatinine', 'urea', 'hba1c', 'cholesterol', 'triglycerides',
    'bilirubin', 'sgot', 'sgpt', 'alt', 'ast', 'alp', 'albumin', 'globulin',
    'potassium', 'sodium', 'chloride', 'calcium', 'lipid', 'renal', 'liver function'
  ],
  HIS: [
    'biopsy', 'carcinoma', 'malignancy', 'dysplasia', 'neoplasm', 'adenoma',
    'tissue section', 'histological', 'microscopic examination', 'paraffin block',
    'tumor margin', 'excision', 'stroma', 'atypia', 'hyperplasia', 'polyp'
  ],
  MIC: [
    'culture', 'antibiotic', 'sensitivity', 'resistant', 'colony count',
    'gram negative', 'gram positive', 'bacterial', 'staphylococcus', 'streptococcus',
    'escherichia coli', 'fungal', 'growth observed', 'aerobic', 'anaerobic', 'pathogen'
  ],
  IMM: [
    'antibody', 'antigen', 'antinuclear', 'ana', 'rheumatoid factor', 'elisa',
    'serology', 'hepatitis', 'hiv', 'immunoglobulin', 'igg', 'igm', 'ige',
    'autoimmune', 'titer', 'reactive', 'non-reactive', 'anti-dsdna'
  ]
};

/**
 * Classifies a report into exactly one of the five categories.
 * 
 * @param {object} params
 * @param {string} [params.identifierCategory] - Category parsed from validated identifier
 * @param {string} [params.testCode] - Standard laboratory test code
 * @param {string} [params.description] - Clinical description or notes
 * @returns {object} Deterministic classification result
 */
function classifyReport({ identifierCategory, testCode, description }) {
  const normIdentCat = (identifierCategory || '').trim().toUpperCase();
  const normTestCode = (testCode || '').trim().toUpperCase();
  const normDesc = (description || '').toLowerCase();

  // Rule 1: Validated Identifier Category (Highest Precedence)
  if (normIdentCat && CATEGORIES[normIdentCat]) {
    return {
      categoryCode: normIdentCat,
      category: CATEGORIES[normIdentCat],
      precedenceRule: 'RULE_1_IDENTIFIER_CATEGORY',
      confidence: 1.0,
      reason: `Deterministic classification based on formal identifier category code '${normIdentCat}'.`,
      competingCategories: [],
      isException: false
    };
  }

  // Rule 2: Primary Laboratory Test Code Lookup
  if (normTestCode && TEST_CODE_MAP[normTestCode]) {
    const catCode = TEST_CODE_MAP[normTestCode];
    return {
      categoryCode: catCode,
      category: CATEGORIES[catCode],
      precedenceRule: 'RULE_2_TEST_CODE_MAPPING',
      confidence: 0.95,
      reason: `Deterministic mapping from validated laboratory test code '${normTestCode}' to ${CATEGORIES[catCode].name}.`,
      competingCategories: [],
      isException: false
    };
  }

  // Rule 3 & 4: Keyword Density & Conflict Resolution
  const keywordMatches = {};
  for (const [catCode, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = keywords.filter(kw => normDesc.includes(kw));
    if (hits.length > 0) {
      keywordMatches[catCode] = hits;
    }
  }

  const detectedCats = Object.keys(keywordMatches);

  if (detectedCats.length === 1) {
    const catCode = detectedCats[0];
    return {
      categoryCode: catCode,
      category: CATEGORIES[catCode],
      precedenceRule: 'RULE_3_KEYWORD_PATTERN',
      confidence: 0.85,
      reason: `Matched clinical keywords [${keywordMatches[catCode].slice(0, 4).join(', ')}] specific to ${CATEGORIES[catCode].name}.`,
      competingCategories: [],
      isException: false
    };
  }

  if (detectedCats.length > 1) {
    // Conflict resolution using deterministic precedence hierarchy:
    // Histopathology > Microbiology > Hematology > Biochemistry > Immunology
    const resolvedCatCode = CONFLICT_PRECEDENCE.find(c => detectedCats.includes(c));
    const competingList = detectedCats.map(c => ({
      code: c,
      name: CATEGORIES[c].name,
      matchedKeywords: keywordMatches[c]
    }));

    return {
      categoryCode: resolvedCatCode,
      category: CATEGORIES[resolvedCatCode],
      precedenceRule: 'RULE_4_CONFLICT_PRECEDENCE_HIERARCHY',
      confidence: 0.75,
      reason: `Conflicting clinical patterns detected across [${detectedCats.join(', ')}]. Resolved to '${resolvedCatCode}' (${CATEGORIES[resolvedCatCode].name}) via deterministic clinical invasiveness precedence hierarchy (HIS > MIC > HEM > BIO > IMM).`,
      competingCategories: competingList,
      isException: false
    };
  }

  // Rule 5: Fallback Exception Path
  return {
    categoryCode: 'UNCLASSIFIED',
    category: {
      code: 'UNCLASSIFIED',
      name: 'Unclassified / Central Triage',
      department: 'Central Specimen Triage & Diagnostic Audit',
      description: 'Report could not be deterministically matched to the five standard categories. Routed to Central Exception Queue for manual clinical review.'
    },
    precedenceRule: 'RULE_5_FALLBACK_EXCEPTION',
    confidence: 0.0,
    reason: 'No matching category identifier, recognized test code, or diagnostic keywords found. Diverted to Central Triage Queue.',
    competingCategories: [],
    isException: true
  };
}

module.exports = {
  CATEGORIES,
  CONFLICT_PRECEDENCE,
  TEST_CODE_MAP,
  CATEGORY_KEYWORDS,
  classifyReport
};

