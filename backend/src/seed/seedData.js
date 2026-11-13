const bcrypt = require('bcryptjs');
const { User, Handler, Report, RoutingRule, StatusHistory, Escalation, AuditLog, persistStore } = require('../config/db');

async function seedDatabase() {
  console.log('[SEED] Starting Pathology Lab Database Seeding...');

  // Clear existing collections
  await User.deleteMany({});
  await Handler.deleteMany({});
  await Report.deleteMany({});
  await RoutingRule.deleteMany({});
  await StatusHistory.deleteMany({});
  await Escalation.deleteMany({});
  await AuditLog.deleteMany({});

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const handlerPassword = await bcrypt.hash('Handler@123', salt);
  const patientPassword = await bcrypt.hash('Patient@123', salt);

  // 1. Create Handlers
  const handler1 = await Handler.create({
    name: 'Rajesh Sharma',
    title: 'Dr. Rajesh Sharma, MD (Pathology)',
    email: 'dr.sharma@pathlab.com',
    specializations: ['HEM', 'BIO'],
    assignedZones: ['Z1', 'Z2', 'Z3'],
    status: 'available',
    maxCapacity: 6,
    currentWorkload: 2,
    phone: '+91 98450 11223',
    department: 'Department of Hematology'
  });

  const handler2 = await Handler.create({
    name: 'Sunita Patel',
    title: 'Dr. Sunita Patel, PhD (Biochemistry)',
    email: 'dr.patel@pathlab.com',
    specializations: ['BIO', 'HEM'],
    assignedZones: ['Z1', 'Z2', 'Z3'],
    status: 'available',
    maxCapacity: 7,
    currentWorkload: 2,
    phone: '+91 98450 22334',
    department: 'Department of Clinical Biochemistry'
  });

  const handler3 = await Handler.create({
    name: 'David Chen',
    title: 'Dr. David Chen, FRCPath (Histopathology)',
    email: 'dr.chen@pathlab.com',
    specializations: ['HIS'],
    assignedZones: ['Z1', 'Z4'],
    status: 'busy',
    maxCapacity: 4,
    currentWorkload: 3,
    phone: '+91 98450 33445',
    department: 'Department of Surgical Pathology'
  });

  const handler4 = await Handler.create({
    name: 'Emily Williams',
    title: 'Dr. Emily Williams, MD (Microbiology)',
    email: 'dr.williams@pathlab.com',
    specializations: ['MIC'],
    assignedZones: ['Z1', 'Z2', 'Z5'],
    status: 'available',
    maxCapacity: 5,
    currentWorkload: 1,
    phone: '+91 98450 44556',
    department: 'Department of Medical Microbiology'
  });

  const handler5 = await Handler.create({
    name: 'Carlos Alvarez',
    title: 'Dr. Carlos Alvarez, MD (Immunology)',
    email: 'dr.alvarez@pathlab.com',
    specializations: ['IMM'],
    assignedZones: ['Z1', 'Z3', 'Z4'],
    status: 'on_leave',
    maxCapacity: 5,
    currentWorkload: 0,
    phone: '+91 98450 55667',
    department: 'Department of Immunology'
  });

  // 2. Create Users
  const adminUser = await User.create({
    name: 'Lab Director Admin',
    email: 'admin@pathlab.com',
    password: adminPassword,
    role: 'admin',
    phone: '+91 98000 00001'
  });

  const patientUser = await User.create({
    name: 'Johnathan Doe',
    email: 'patient@pathlab.com',
    password: patientPassword,
    role: 'reporter',
    phone: '+91 98000 00002'
  });

  await User.create({
    name: 'Dr. Rajesh Sharma',
    email: 'dr.sharma@pathlab.com',
    password: handlerPassword,
    role: 'handler',
    handlerId: handler1._id,
    phone: '+91 98450 11223'
  });

  await User.create({
    name: 'Dr. Sunita Patel',
    email: 'dr.patel@pathlab.com',
    password: handlerPassword,
    role: 'handler',
    handlerId: handler2._id,
    phone: '+91 98450 22334'
  });

  await User.create({
    name: 'Dr. David Chen',
    email: 'dr.chen@pathlab.com',
    password: handlerPassword,
    role: 'handler',
    handlerId: handler3._id,
    phone: '+91 98450 33445'
  });

  await User.create({
    name: 'Dr. Emily Williams',
    email: 'dr.williams@pathlab.com',
    password: handlerPassword,
    role: 'handler',
    handlerId: handler4._id,
    phone: '+91 98450 44556'
  });

  await User.create({
    name: 'Dr. Carlos Alvarez',
    email: 'dr.alvarez@pathlab.com',
    password: handlerPassword,
    role: 'handler',
    handlerId: handler5._id,
    phone: '+91 98450 55667'
  });

  // 3. Create Routing Rules
  await RoutingRule.insertMany([
    {
      ruleName: 'RULE-HEM-Z1-ICU',
      category: 'HEM',
      zone: 'Z1',
      priority: 'ALL',
      primaryHandlerId: handler1._id,
      backupHandlerId: handler2._id,
      escalationDestination: 'CHIEF_HEMATOPATHOLOGIST_ON_CALL',
      description: 'Emergency ICU & Critical Care Hematology Routing',
      isActive: true
    },
    {
      ruleName: 'RULE-HEM-Z2-WARDS',
      category: 'HEM',
      zone: 'Z2',
      priority: 'ALL',
      primaryHandlerId: handler1._id,
      backupHandlerId: handler2._id,
      escalationDestination: 'HEMATOLOGY_FLOOR_SUPERVISOR',
      description: 'Inpatient Medical Wards Hematology',
      isActive: true
    },
    {
      ruleName: 'RULE-BIO-Z1-ICU',
      category: 'BIO',
      zone: 'Z1',
      priority: 'ALL',
      primaryHandlerId: handler2._id,
      backupHandlerId: handler1._id,
      escalationDestination: 'HEAD_OF_BIOCHEMISTRY',
      description: 'Emergency Clinical Biochemistry Panels',
      isActive: true
    },
    {
      ruleName: 'RULE-BIO-Z2-WARDS',
      category: 'BIO',
      zone: 'Z2',
      priority: 'ALL',
      primaryHandlerId: handler2._id,
      backupHandlerId: handler1._id,
      escalationDestination: 'HEAD_OF_BIOCHEMISTRY',
      description: 'Inpatient Wards Biochemistry Assays',
      isActive: true
    },
    {
      ruleName: 'RULE-HIS-Z1-SURGICAL',
      category: 'HIS',
      zone: 'Z1',
      priority: 'ALL',
      primaryHandlerId: handler3._id,
      backupHandlerId: handler1._id,
      escalationDestination: 'CHIEF_SURGICAL_PATHOLOGIST',
      description: 'Frozen Section & Critical Surgical Biopsies',
      isActive: true
    },
    {
      ruleName: 'RULE-HIS-Z4-ONCOLOGY',
      category: 'HIS',
      zone: 'Z4',
      priority: 'ALL',
      primaryHandlerId: handler3._id,
      backupHandlerId: handler1._id,
      escalationDestination: 'DIRECTOR_ANATOMICAL_PATHOLOGY',
      description: 'Oncology Tissue Resection Histology',
      isActive: true
    },
    {
      ruleName: 'RULE-MIC-Z1-SEPSIS',
      category: 'MIC',
      zone: 'Z1',
      priority: 'ALL',
      primaryHandlerId: handler4._id,
      backupHandlerId: handler2._id,
      escalationDestination: 'HOSPITAL_EPIDEMIOLOGIST',
      description: 'Rapid Blood Culture & Urgent Sepsis Panels',
      isActive: true
    },
    {
      ruleName: 'RULE-MIC-Z5-SATELLITE',
      category: 'MIC',
      zone: 'Z5',
      priority: 'ALL',
      primaryHandlerId: handler4._id,
      backupHandlerId: handler2._id,
      escalationDestination: 'REGIONAL_LAB_DIRECTOR',
      description: 'Remote Clinic Microbiology Specimens',
      isActive: true
    },
    {
      ruleName: 'RULE-IMM-Z3-AMBULATORY',
      category: 'IMM',
      zone: 'Z3',
      priority: 'ALL',
      primaryHandlerId: handler5._id,
      backupHandlerId: handler2._id,
      escalationDestination: 'AUTOIMMUNE_DIAGNOSTIC_CONSORTIUM',
      description: 'Outpatient Diagnostic Immunology & Serology',
      isActive: true
    }
  ]);

  // 4. Create Representative Seed Reports
  const reportsSeed = [
    {
      trackingId: 'REP-2026-10492',
      reporterName: 'Johnathan Doe',
      reporterEmail: 'patient@pathlab.com',
      patientAge: 48,
      patientGender: 'Male',
      structuredIdentifier: 'PLR-HEM-Z1-1001-C',
      labTestCode: 'CBC',
      category: 'HEM',
      categoryName: 'Hematology',
      routingZone: 'Z1',
      priority: 'Critical',
      clinicalDescription: 'Acute leukemia suspected. Extreme thrombocytopenia (platelet count 12,000/uL). Urgent review required.',
      status: 'Assigned',
      assignedHandlerId: handler1._id,
      assignedHandlerName: handler1.name,
      assignmentType: 'PRIMARY',
      decisionReason: `Assigned to Primary Handler Dr. ${handler1.name}. Current workload: 1/${handler1.maxCapacity}.`,
      submittedByUserId: patientUser._id,
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      trackingId: 'REP-2026-20841',
      reporterName: 'Sarah Jenkins',
      reporterEmail: 's.jenkins@generalhosp.org',
      patientAge: 62,
      patientGender: 'Female',
      structuredIdentifier: 'PLR-BIO-Z1-2045-U',
      labTestCode: 'KFT_RFT',
      category: 'BIO',
      categoryName: 'Biochemistry',
      routingZone: 'Z1',
      priority: 'Urgent',
      clinicalDescription: 'Acute renal decompensation. Serum creatinine 4.8 mg/dL, elevated BUN and potassium.',
      status: 'Processing',
      assignedHandlerId: handler2._id,
      assignedHandlerName: handler2.name,
      assignmentType: 'PRIMARY',
      decisionReason: `Assigned to Primary Handler Dr. ${handler2.name}.`,
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
    },
    {
      trackingId: 'REP-2026-30915',
      reporterName: 'Dr. Marcus Vance',
      reporterEmail: 'm.vance@surgicare.org',
      patientAge: 55,
      patientGender: 'Male',
      structuredIdentifier: 'PLR-HIS-Z4-0492-R',
      labTestCode: 'BX_EXCISION',
      category: 'HIS',
      categoryName: 'Histopathology',
      routingZone: 'Z4',
      priority: 'Routine',
      clinicalDescription: 'Colonic polyp excision biopsy. Histological assessment for dysplasia or adenocarcinoma.',
      status: 'Resolved',
      assignedHandlerId: handler3._id,
      assignedHandlerName: handler3.name,
      assignmentType: 'PRIMARY',
      decisionReason: `Assigned to Primary Handler Dr. ${handler3.name}.`,
      resolvedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      createdAt: new Date(Date.now() - 3600000 * 28).toISOString()
    },
    {
      trackingId: 'REP-2026-40788',
      reporterName: 'Nurse Practitioner Clara Lee',
      reporterEmail: 'c.lee@satellitewing.org',
      patientAge: 34,
      patientGender: 'Female',
      structuredIdentifier: 'PLR-MIC-Z1-8821-C',
      labTestCode: 'CULT_BLD',
      category: 'MIC',
      categoryName: 'Microbiology',
      routingZone: 'Z1',
      priority: 'Critical',
      clinicalDescription: 'ICU Septic shock. Blood culture bottle positive for Gram-negative bacteremia after 8 hours.',
      status: 'Processing',
      assignedHandlerId: handler4._id,
      assignedHandlerName: handler4.name,
      assignmentType: 'PRIMARY',
      decisionReason: `Assigned to Primary Handler Dr. ${handler4.name}.`,
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
    },
    {
      trackingId: 'REP-2026-50123',
      reporterName: 'Johnathan Doe',
      reporterEmail: 'patient@pathlab.com',
      patientAge: 48,
      patientGender: 'Male',
      structuredIdentifier: 'PLR-IMM-Z3-5510-U',
      labTestCode: 'ANA_TITER',
      category: 'IMM',
      categoryName: 'Immunology',
      routingZone: 'Z3',
      priority: 'Urgent',
      clinicalDescription: 'Suspected systemic lupus erythematosus. ANA IFA titer 1:640 homogeneous pattern. Anti-dsDNA pending.',
      status: 'Assigned',
      assignedHandlerId: handler2._id,
      assignedHandlerName: handler2.name,
      assignmentType: 'BACKUP',
      decisionReason: `Primary handler Dr. Carlos Alvarez on leave. Successfully routed to Backup Handler Dr. ${handler2.name}.`,
      submittedByUserId: patientUser._id,
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
    },
    {
      trackingId: 'REP-2026-60999',
      reporterName: 'Emergency Triage Nurse',
      reporterEmail: 'triage@emergency.org',
      patientAge: 71,
      patientGender: 'Male',
      structuredIdentifier: 'PLR-HIS-Z1-7711-C',
      labTestCode: 'TISSUE_HISTO',
      category: 'HIS',
      categoryName: 'Histopathology',
      routingZone: 'Z1',
      priority: 'Critical',
      clinicalDescription: 'Emergency intraoperative margin check. Primary handler at capacity and backup busy.',
      status: 'Escalated',
      isEscalated: true,
      escalationReason: 'CRITICAL PRIORITY OVERRIDE: Both primary and backup handlers unavailable or at max capacity.',
      fallbackDestination: 'CHIEF_SURGICAL_PATHOLOGIST',
      decisionReason: 'Emergency Escalation to Chief Surgical Pathologist triggered.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ];

  for (const rep of reportsSeed) {
    const saved = await Report.create(rep);

    // Initial Submitted History
    await StatusHistory.create({
      reportId: saved._id,
      trackingId: saved.trackingId,
      fromStatus: 'Submitted',
      toStatus: rep.status,
      timestamp: rep.createdAt,
      changedBy: rep.reporterName,
      reason: rep.decisionReason || 'Initial automated submission & dispatch'
    });

    if (rep.status === 'Resolved') {
      await StatusHistory.create({
        reportId: saved._id,
        trackingId: saved.trackingId,
        fromStatus: 'Processing',
        toStatus: 'Resolved',
        timestamp: rep.resolvedAt,
        changedBy: rep.assignedHandlerName,
        reason: 'Pathology findings finalized, signed off and clinical report issued.'
      });
    }

    if (rep.isEscalated) {
      await Escalation.create({
        reportId: saved._id,
        trackingId: saved.trackingId,
        category: rep.category,
        priority: rep.priority,
        routingZone: rep.routingZone,
        reason: rep.escalationReason,
        destination: rep.fallbackDestination,
        status: 'OPEN',
        createdAt: rep.createdAt
      });
    }
  }

  // 5. Seed Audit Logs
  await AuditLog.create({
    action: 'SYSTEM_INITIALIZATION',
    actorId: adminUser._id,
    actorName: adminUser.name,
    actorRole: 'admin',
    targetEntity: 'SYSTEM',
    details: 'Pathology Lab Result Notifier seed dataset successfully loaded',
    timestamp: new Date().toISOString()
  });

  persistStore();
  console.log('[SEED] Pathology Lab Database Seeding Completed Successfully!');
}

if (require.main === module) {
  seedDatabase().then(() => {
    console.log('[SEED] Finished.');
    process.exit(0);
  });
}

module.exports = { seedDatabase };

