
import { Lead, SubscriptionStatus } from './types';

export const APP_NAME = "PI Intake Pro";

export const FLORIDA_STATUTE_LIMITS = {
  NEGLIGENCE: 2, // Years (Recently changed in FL for most cases)
  PIP_MAX: 10000,
};

export const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    firmId: 'firm_demo',
    timestamp: new Date().toISOString(),
    clientName: 'Sarah Jenkins',
    phone: '813-555-0123',
    email: 'sarah.j@example.com',
    smsConsent: true,
    accidentDate: '2023-11-15',
    accidentLocation: 'Intersection of Dale Mabry & Gandy, Tampa',
    accidentType: 'car',
    injuries: 'Severe neck pain, frequent headaches',
    treatment: 'Emergency room visit at TGH, currently seeing chiropractor',
    faultDetails: 'Rear-ended while stopped at a red light',
    witnesses: 'Waitress at nearby cafe',
    priorClaims: 'None',
    additionalEvidence: 'The restaurant across the street has a security camera that likely caught the impact.',
    status: 'New',
    processingStatus: 'completed',
    score: 85,
    summary: 'Clear liability rear-end collision in Tampa. Client has consistent symptoms and immediate ER treatment. Potential high-value soft tissue or disc injury case.',
    redFlags: [],
    profitEstimate: { gross: '$45,000 - $75,000', net: '$25,000 - $45,000' },
    details: 'Liability is 100% on the other driver. Client has PIP coverage.',
    financials: {
      medicalBillsTotal: 12500,
      liens: [
        { provider: 'Tampa General Hospital', amount: 8400 },
        { provider: 'Advanced Chiropractic', amount: 1200 }
      ],
      policyLimits: '$50,000 / $100,000 BI'
    },
    attachments: []
  },
  {
    id: '2',
    firmId: 'firm_demo',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    clientName: 'Michael Rodriguez',
    phone: '727-555-9876',
    email: 'm.rod@example.com',
    smsConsent: false,
    accidentDate: '2024-01-10',
    accidentLocation: 'Publix Parking Lot, St. Pete',
    accidentType: 'slip-and-fall',
    injuries: 'Wrist fracture',
    treatment: 'Urgent care x-ray confirmed break',
    faultDetails: 'Slipped on spilled liquid with no warning signs',
    witnesses: 'None',
    priorClaims: 'One car accident 5 years ago',
    additionalEvidence: 'I took a photo of the spill but my phone broke shortly after. I am trying to recover it.',
    status: 'Contacted',
    processingStatus: 'completed',
    score: 55,
    summary: 'Slip and fall with confirmed fracture. Liability may be contested due to lack of witnesses and notice issues typical of retail cases.',
    redFlags: ['No witnesses', 'Notice period might be hard to prove'],
    profitEstimate: { gross: '$20,000 - $40,000', net: '$10,000 - $22,000' },
    details: 'Premises liability case. Needs surveillance footage investigation.',
    financials: {
      medicalBillsTotal: 4500,
      liens: [
        { provider: 'St. Pete Urgent Care', amount: 850 }
      ],
      policyLimits: 'Unknown'
    },
    attachments: []
  }
];

export const INTAKE_STEPS = [
  {
    id: 'intro',
    label: 'Welcome',
    question: 'Welcome to PI Intake Pro. Let\'s gather some basic information about your incident.',
    type: 'info'
  },
  {
    id: 'clientName',
    label: 'Full Name',
    question: 'What is your full legal name?',
    type: 'text',
    placeholder: 'e.g. John Doe'
  },
  {
    id: 'contact',
    label: 'Contact Info',
    question: 'What is your preferred phone number and email?',
    type: 'contact'
  },
  {
    id: 'accidentType',
    label: 'Incident Type',
    question: 'What type of incident occurred?',
    type: 'select',
    options: [
      { label: 'Car/Motorcycle Accident', value: 'car' },
      { label: 'Slip & Fall', value: 'slip-and-fall' },
      { label: 'Medical Malpractice', value: 'malpractice' },
      { label: 'Other Personal Injury', value: 'other' }
    ]
  },
  {
    id: 'accidentDate',
    label: 'Date',
    question: 'When did this happen?',
    type: 'date'
  },
  {
    id: 'accidentLocation',
    label: 'Location',
    question: 'Where did the incident occur?',
    type: 'text',
    placeholder: 'Street address or intersection'
  },
  {
    id: 'injuries',
    label: 'Injuries',
    question: 'Which of the following describes your injuries?',
    type: 'multi-select-text',
    options: [
      { label: 'Whiplash', value: 'Whiplash' },
      { label: 'Headaches', value: 'Headaches' },
      { label: 'Back Pain', value: 'Back Pain' },
      { label: 'Neck Pain', value: 'Neck Pain' },
      { label: 'Broken Bones', value: 'Broken Bones' },
      { label: 'Cuts/Bruises', value: 'Cuts/Bruises' },
      { label: 'Head Injury', value: 'Head Injury' },
      { label: 'Numbness', value: 'Numbness' },
      { label: 'Other', value: 'Other' }
    ],
    placeholder: 'Anything else you want to share about your injuries?'
  },
  {
    id: 'treatment',
    label: 'Medical Care',
    question: 'What medical treatment have you received so far?',
    type: 'multi-select-text',
    options: [
      { label: 'Emergency Room', value: 'Emergency Room' },
      { label: 'Urgent Care', value: 'Urgent Care' },
      { label: 'Primary Care Doctor', value: 'Primary Care Doctor' },
      { label: 'Chiropractor', value: 'Chiropractor' },
      { label: 'Physical Therapy', value: 'Physical Therapy' },
      { label: 'Surgery', value: 'Surgery' },
      { label: 'None Yet', value: 'None Yet' }
    ],
    placeholder: 'Names of doctors or hospitals visited?'
  },
  {
    id: 'faultDetails',
    label: 'The Incident',
    question: 'Tell us briefly how the incident happened.',
    type: 'textarea',
    placeholder: 'Describe the events in your own words...'
  },
  {
    id: 'witnesses',
    label: 'Witnesses',
    question: 'Were there any witnesses to the incident?',
    type: 'textarea',
    placeholder: 'If yes, please provide names and phone numbers if you have them.'
  },
  {
    id: 'attachments',
    label: 'Documents & Photos',
    question: 'Do you have any photos of the scene or medical documents you can upload? (Optional)',
    type: 'file'
  },
  {
    id: 'additionalEvidence',
    label: 'Other Evidence',
    question: 'Are you aware of any other evidence that could support your case?',
    type: 'textarea',
    placeholder: 'E.g., Dashcam/security video, police report numbers, incident reports, or specific medical records you don\'t have right now.'
  }
];
