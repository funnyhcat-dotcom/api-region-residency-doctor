const CHECKS = [
  { id: 'regions-list', points: 10, message: 'Lists available regions.', test: t => /(region|location|data center|datacenter|availability)/i.test(t) && /(us|eu|apac|asia|australia|canada|uk|frankfurt|ireland|virginia|oregon|tokyo|singapore)/i.test(t) },
  { id: 'residency-scope', points: 10, message: 'Defines what data residency covers.', test: t => /(residency|data location|stored in|processed in|covered data)/i.test(t) && /(customer data|metadata|logs|backups|files|analytics|support data)/i.test(t) },
  { id: 'region-selection', points: 8, message: 'Explains region selection/provisioning.', test: t => /(select|choose|provision|create account|workspace region|tenant region|default region)/i.test(t) },
  { id: 'cross-region-transfer', points: 9, message: 'Documents cross-region transfer rules.', test: t => /(cross-region|cross region|transfer|replicat|leave the region|outside.*region|data transfer)/i.test(t) },
  { id: 'subprocessors', points: 7, message: 'Mentions subprocessors or third-party services.', test: t => /(subprocessor|third-party|third party|vendor|processor|cdn|support tool)/i.test(t) },
  { id: 'backups-replication', points: 8, message: 'Covers backup and replication location.', test: t => /(backup|snapshot|replica|replication|disaster recovery|dr)/i.test(t) && /(region|same region|secondary|failover)/i.test(t) },
  { id: 'failover-dr', points: 8, message: 'Explains failover and disaster recovery behavior.', test: t => /(failover|disaster recovery|DR|RPO|RTO|outage|secondary region)/i.test(t) },
  { id: 'migration', points: 7, message: 'Documents region migration workflow.', test: t => /(migrat|move region|change region|region transfer|relocat)/i.test(t) },
  { id: 'compliance', points: 8, message: 'Mentions compliance/legal basis.', test: t => /(GDPR|DPA|SCC|standard contractual clauses|data protection|sovereignty|HIPAA|compliance)/i.test(t) },
  { id: 'latency-limits', points: 5, message: 'States latency and feature limitations.', test: t => /(latency|performance|limit|not available|unsupported|feature availability|regional limit)/i.test(t) },
  { id: 'apis-examples', points: 8, message: 'Includes concrete API examples.', test: t => /(curl|```bash|```json|GET\s+\/|POST\s+\/|PATCH\s+\/)/i.test(t) && /(region|residency|location)/i.test(t) },
  { id: 'verification', points: 6, message: 'Explains how to verify residency.', test: t => /(verify|verification|status endpoint|region field|audit|evidence|report|attestation)/i.test(t) },
  { id: 'support-access', points: 4, message: 'Explains support/admin access boundaries.', test: t => /(support access|admin access|break-glass|customer support|operator access|access approval)/i.test(t) },
  { id: 'troubleshooting', points: 2, message: 'Has troubleshooting guidance.', test: t => /(troubleshooting|debug|common errors|support|diagnose)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditRegionResidencyDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}
export const auditDataRetentionDocs = auditRegionResidencyDocs;

function buildWarnings(text) {
  const warnings = [];
  if (/(region|residency)/i.test(text) && !/(customer data|metadata|logs|backups|support data)/i.test(text)) warnings.push('Region docs should define exactly which data classes are covered.');
  if (/(backup|replica|disaster recovery|failover)/i.test(text) && !/(same region|secondary region|RPO|RTO)/i.test(text)) warnings.push('Backup/DR docs should state region placement plus RPO/RTO.');
  if (/(EU|GDPR|DPA)/i.test(text) && !/(SCC|standard contractual clauses|subprocessor|transfer)/i.test(text)) warnings.push('EU residency docs should mention transfer basis, SCCs, or subprocessors.');
  if (/(migrate|move|change region)/i.test(text) && !/(downtime|timeline|support|status)/i.test(text)) warnings.push('Region migration docs should explain downtime/timeline and status tracking.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'regions-list': 'List supported regions such as US, EU, APAC, Canada, UK, Tokyo, Singapore, or Australia.',
    'residency-scope': 'Define exactly which data stays in-region: customer data, metadata, logs, backups, files, analytics.',
    'region-selection': 'Explain how customers choose tenant/workspace/account region during provisioning.',
    'cross-region-transfer': 'Document allowed cross-region transfers, replication, support access, and exceptions.',
    subprocessors: 'List subprocessors, vendors, CDNs, support tools, and where they process data.',
    'backups-replication': 'Describe backup, snapshot, replica, and disaster-recovery region placement.',
    'failover-dr': 'State failover behavior, secondary regions, RPO, RTO, and outage tradeoffs.',
    migration: 'Document region migration workflow, downtime, timeline, support involvement, and rollback.',
    compliance: 'Mention GDPR, DPA, SCCs, sovereignty, HIPAA, or other compliance/legal basis.',
    'latency-limits': 'State latency implications, regional feature gaps, unsupported services, and limits.',
    'apis-examples': 'Add curl/JSON examples for creating tenants, reading region status, or migrating regions.',
    verification: 'Explain how to verify region assignment via API, audit logs, reports, or attestations.',
    'support-access': 'Document support/admin access, approval, break-glass controls, and audit trails.',
    troubleshooting: 'Add troubleshooting guidance for wrong region, unavailable region, and migration failures.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-region-residency-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
