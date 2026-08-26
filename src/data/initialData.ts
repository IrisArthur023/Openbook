import { Task, BusinessDocument } from '../types';

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-101',
    title: 'Finalize Q3 Business Strategy & Expansion Plan',
    description: 'Consolidate unit economics, marketing CAC/LTV models, and international rollout strategy.',
    status: 'in_progress',
    priority: 'urgent',
    assignee: {
      name: 'Pixel Executive',
      email: 'capman8976@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    },
    dueDate: '2026-09-01',
    tags: ['Strategy', 'Executive', 'Q3'],
    estimatedHours: 8,
    linkedDocId: 'doc-1',
    linkedWorkspaceItem: {
      type: 'doc',
      title: 'Q3 Enterprise Strategy & GTM Plan',
    },
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'task-102',
    title: 'Audit Financial Runway & Cash Flow Model',
    description: 'Review spreadsheet formulas, SaaS cohort retention, and burn rate sensitivity analyses.',
    status: 'in_review',
    priority: 'high',
    assignee: {
      name: 'Finance Lead',
      email: 'finance@enterprise.ai',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    },
    dueDate: '2026-08-28',
    tags: ['Finance', 'Spreadsheet', 'P&L'],
    estimatedHours: 6,
    linkedDocId: 'doc-2',
    linkedWorkspaceItem: {
      type: 'sheet',
      title: '2026 Corporate Financial Forecast',
    },
    updatedAt: new Date(Date.now() - 7200000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'task-103',
    title: 'Prepare Board Meeting Pitch Presentation',
    description: 'Design 10-slide deck summarizing revenue milestones, customer logos, and product roadmap.',
    status: 'backlog',
    priority: 'high',
    assignee: {
      name: 'Elena Rostova',
      email: 'elena@enterprise.ai',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face',
    },
    dueDate: '2026-09-05',
    tags: ['Board', 'Pitch', 'Slides'],
    estimatedHours: 12,
    linkedDocId: 'doc-3',
    linkedWorkspaceItem: {
      type: 'slide',
      title: 'Board of Directors Quarterly Deck',
    },
    updatedAt: new Date(Date.now() - 14400000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'task-104',
    title: 'Draft Client Partnership Agreements & SLA',
    description: 'Review legal terms for Fortune 500 tier SLA agreements and security compliance frameworks.',
    status: 'in_progress',
    priority: 'medium',
    assignee: {
      name: 'Marcus Vance',
      email: 'marcus@enterprise.ai',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    },
    dueDate: '2026-09-10',
    tags: ['Legal', 'Operations'],
    estimatedHours: 4,
    updatedAt: new Date(Date.now() - 18000000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'task-105',
    title: 'Sync Quarterly OKR Alignment on Google Calendar',
    description: 'Schedule department head cross-functional sync sessions and compile agenda notes.',
    status: 'done',
    priority: 'medium',
    assignee: {
      name: 'Pixel Executive',
      email: 'capman8976@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    },
    dueDate: '2026-08-24',
    tags: ['Calendar', 'OKRs'],
    estimatedHours: 2,
    linkedWorkspaceItem: {
      type: 'calendar',
      title: 'Leadership Strategy Alignment Sync',
    },
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 'task-106',
    title: 'Disseminate Weekly Performance Brief via Gmail',
    description: 'Automate executive digest summary delivery to stakeholders with key metric highlights.',
    status: 'done',
    priority: 'low',
    assignee: {
      name: 'Sarah Chen',
      email: 'sarah@enterprise.ai',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face',
    },
    dueDate: '2026-08-23',
    tags: ['Gmail', 'Reporting'],
    estimatedHours: 1.5,
    linkedWorkspaceItem: {
      type: 'email',
      title: 'Weekly Executive Brief #34',
    },
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
];

export const INITIAL_DOCUMENTS: BusinessDocument[] = [
  {
    id: 'doc-1',
    title: 'Q3 Enterprise Strategy & GTM Acceleration Plan',
    subtitle: 'Comprehensive growth vectors, TAM expansion, and outbound enterprise playbooks for FY2026.',
    docType: 'strategy_doc',
    author: 'Pixel Executive',
    authorEmail: 'capman8976@gmail.com',
    status: 'under_review',
    tags: ['GTM', 'Enterprise', 'Strategy', 'Expansion'],
    updatedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    metrics: [
      { label: 'ARR Target', value: '$12.4M', change: '+38% YoY', trend: 'up' },
      { label: 'Net Retention (NRR)', value: '134%', change: '+4.2%', trend: 'up' },
      { label: 'Pipeline Velocity', value: '28 Days', change: '-5 Days', trend: 'up' },
      { label: 'CAC Payback', value: '7.8 Mo', change: '-1.4 Mo', trend: 'up' },
    ],
    tableData: [
      { Quarter: 'Q1 2026', Target: '$2.4M', Actual: '$2.65M', Growth: '+42%', Status: 'Exceeded' },
      { Quarter: 'Q2 2026', Target: '$3.1M', Actual: '$3.28M', Growth: '+39%', Status: 'Exceeded' },
      { Quarter: 'Q3 2026 (Est)', Target: '$3.8M', Actual: '$3.95M', Growth: '+37%', Status: 'On Track' },
      { Quarter: 'Q4 2026 (Proj)', Target: '$4.6M', Actual: '$4.72M', Growth: '+35%', Status: 'Projected' },
    ],
    content: `# Executive Overview

Our Q3 strategy centers on three primary growth engines:
1. **Mid-Market to Enterprise Upmarket Shift**: Expanding ACV from $24k to $68k with compliance certs (SOC2 Type II, ISO 27001, HIPAA).
2. **Channel & Partner Ecosystem**: Co-selling with cloud marketplace partners to reduce direct sales friction.
3. **Product-Led Velocity (PLG) Expansion**: Seamless team workspace onboarding with AI tool automation and Google Workspace integration.

## Market Landscape & Strategic Positioning
The shift toward agentic AI collaboration within corporate workspaces is accelerating. By coupling deep document intelligence with frictionless tool execution across Google Docs, Sheets, Slides, Calendar, and Gmail, our platform delivers an estimated 6.2 hours saved per knowledge worker per week.

## Key Performance Indicators (Q3 Milestones)
- Onboard 45 new Fortune 1000 accounts.
- Maintain gross revenue churn below 0.6% monthly.
- Achieve 99.99% uptime across real-time multi-device sync pipelines.`,
    toolsApplied: [
      {
        toolName: 'Executive Summary AI',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        outputSummary: 'Generated concise 3-pillar strategic summary with ARR growth targets and risk factors.',
      },
      {
        toolName: 'Financial Table Generator',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        outputSummary: 'Structured 4-quarter cohort forecast table ready for Google Sheets synchronization.',
      },
    ],
  },
  {
    id: 'doc-2',
    title: '2026 Corporate Financial Model & Runway Forecast',
    subtitle: 'Detailed revenue drivers, OPEX breakdown, headcount scaling, and cash burn projections.',
    docType: 'financial_model',
    author: 'Finance Lead',
    authorEmail: 'finance@enterprise.ai',
    status: 'draft',
    tags: ['Finance', 'Spreadsheet', 'P&L', 'Runway'],
    updatedAt: new Date(Date.now() - 7200000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    metrics: [
      { label: 'Cash Reserves', value: '$18.6M', change: '24 Mo Runway', trend: 'neutral' },
      { label: 'Monthly Burn', value: '$340K', change: '-8.5%', trend: 'up' },
      { label: 'Gross Margin', value: '82.4%', change: '+1.8%', trend: 'up' },
      { label: 'Magic Number', value: '1.42', change: 'Top Decile', trend: 'up' },
    ],
    tableData: [
      { Department: 'Engineering & R&D', Headcount: 24, MonthlyCost: '$165,000', Ratio: '48.5%' },
      { Department: 'Sales & Marketing', Headcount: 14, MonthlyCost: '$110,000', Ratio: '32.3%' },
      { Department: 'Operations & G&A', Headcount: 6, MonthlyCost: '$42,000', Ratio: '12.4%' },
      { Department: 'Customer Success', Headcount: 5, MonthlyCost: '$23,000', Ratio: '6.8%' },
    ],
    content: `# Financial Model Summary

Our current cash balance stands at **$18.6 million**, providing over **24 months of runway** under standard growth conditions.

### Revenue Breakdown
- **Enterprise Subscriptions**: 72% ($8.9M ARR)
- **Mid-Market Seats**: 21% ($2.6M ARR)
- **Professional Services & Setup**: 7% ($0.9M)

### OPEX Optimization Strategies
1. Infrastructure efficiency initiatives via multi-tier caching and compute auto-scaling.
2. Direct-to-consumer digital acquisition optimization lowering blended CAC by 14%.
3. Strategic hiring focus on high-leverage technical leads.`,
    toolsApplied: [
      {
        toolName: 'Google Sheets Export Sync',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        outputSummary: 'Model synchronized to Google Sheets with automated formulas and breakdown charts.',
      },
    ],
  },
  {
    id: 'doc-3',
    title: 'Board of Directors Quarterly Pitch Presentation',
    subtitle: 'Strategic alignment, product milestones, and financial highlights for the Q3 Board meeting.',
    docType: 'pitch_deck',
    author: 'Elena Rostova',
    authorEmail: 'elena@enterprise.ai',
    status: 'draft',
    tags: ['Board', 'Pitch', 'Slides', 'Executive'],
    updatedAt: new Date(Date.now() - 14400000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    metrics: [
      { label: 'Slides Count', value: '12 Slides', change: 'Complete', trend: 'neutral' },
      { label: 'Presenter', value: 'CEO / CTO', change: '45 Min', trend: 'neutral' },
      { label: 'Approval Status', value: 'Ready', change: 'V2 Review', trend: 'up' },
    ],
    content: `# Board Presentation Agenda & Structure

- **Slide 1**: Title & Executive Welcome - "Building the Future of Enterprise Intelligence"
- **Slide 2**: Market Context & Macro Tailwinds
- **Slide 3**: Financial Highlights & ARR Trajectory ($12.4M ARR Target)
- **Slide 4**: Product Innovations: Real-Time Sync & Deep Tool Integration
- **Slide 5**: Customer Wins & Enterprise Case Studies
- **Slide 6**: Team Growth & Cultural Milestones
- **Slide 7**: Q4 Objectives, Risks, and Board Guidance Requests`,
    toolsApplied: [
      {
        toolName: 'Slide Outline Generator',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        outputSummary: 'Constructed 7-slide executive narrative deck tailored for Board review.',
      },
    ],
  },
];
