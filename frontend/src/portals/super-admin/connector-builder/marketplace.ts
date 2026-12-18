export type AtsCatalogBadge = 'popular' | 'enterprise' | 'new' | 'build'

export type AtsCatalogItem = {
  id: string
  name: string
  /** Value stored in wizard `atsPreset` / ATS_PRESETS */
  presetName: string
  subtitle: string
  protocol: string
  letter: string
  iconTone: string
  badge?: string
  badgeTone?: AtsCatalogBadge
  custom?: boolean
}

export const ATS_CATALOG: AtsCatalogItem[] = [
  { id: 'workday', name: 'Workday', presetName: 'Workday', subtitle: 'HRIS integration connector', protocol: 'REST', letter: 'W', iconTone: 'blue', badge: 'POPULAR', badgeTone: 'popular' },
  { id: 'sap-successfactors', name: 'SAP SuccessFactors', presetName: 'SAP SuccessFactors', subtitle: 'HRIS integration connector', protocol: 'SOAP', letter: 'S', iconTone: 'sky', badge: 'ENTERPRISE', badgeTone: 'enterprise' },
  { id: 'oracle-hcm', name: 'Oracle HCM Cloud', presetName: 'Oracle HCM', subtitle: 'HRIS integration connector', protocol: 'REST', letter: 'O', iconTone: 'red', badge: 'ENTERPRISE', badgeTone: 'enterprise' },
  { id: 'icims', name: 'iCIMS Talent Cloud', presetName: 'iCIMS', subtitle: 'ATS integration connector', protocol: 'REST', letter: 'i', iconTone: 'violet', badge: 'POPULAR', badgeTone: 'popular' },
  { id: 'greenhouse', name: 'Greenhouse', presetName: 'Greenhouse', subtitle: 'ATS integration connector', protocol: 'REST', letter: 'G', iconTone: 'green', badge: 'NEW', badgeTone: 'new' },
  { id: 'lever', name: 'Lever', presetName: 'Lever', subtitle: 'ATS integration connector', protocol: 'REST', letter: 'L', iconTone: 'teal', badge: 'NEW', badgeTone: 'new' },
  { id: 'phenom', name: 'Phenom', presetName: 'Phenom', subtitle: 'Talent experience connector', protocol: 'REST', letter: 'P', iconTone: 'purple', badge: 'NEW', badgeTone: 'new' },
  { id: 'taleo', name: 'Oracle Taleo', presetName: 'Taleo', subtitle: 'ATS integration connector', protocol: 'SOAP', letter: 'T', iconTone: 'amber', badge: 'ENTERPRISE', badgeTone: 'enterprise' },
  { id: 'smartrecruiters', name: 'SmartRecruiters', presetName: 'SmartRecruiters', subtitle: 'ATS integration connector', protocol: 'REST', letter: 'S', iconTone: 'cyan' },
  { id: 'bullhorn', name: 'Bullhorn', presetName: 'Bullhorn', subtitle: 'Staffing ATS connector', protocol: 'REST', letter: 'B', iconTone: 'orange' },
  {
    id: 'custom-ats',
    name: 'Custom API',
    presetName: 'Custom ATS',
    subtitle: 'Universal integration connector',
    protocol: 'REST / SOAP / GraphQL',
    letter: '{ }',
    iconTone: 'slate',
    badge: 'BUILD YOUR OWN',
    badgeTone: 'build',
    custom: true,
  },
]

export const CB_WIZARD_PRESET_KEY = 'cb_wizard_preset'