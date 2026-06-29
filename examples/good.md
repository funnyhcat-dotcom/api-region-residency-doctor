# Region residency API

Available regions are US Virginia, US Oregon, EU Frankfurt, EU Ireland, UK London, Canada Central, Australia Sydney, APAC Singapore, and Asia Tokyo.

Data residency means covered customer data, uploaded files, primary metadata, application logs, audit logs, backups, and analytics events are stored in the selected tenant region unless an exception is listed below.

Region selection happens during account, tenant, or workspace provisioning. The default region is inferred from billing country, but enterprise customers can choose explicitly.

```bash
curl -X POST https://api.example.com/v1/tenants \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme EU","region":"eu-frankfurt"}'
```

Check region assignment and verification evidence with the status endpoint:

```bash
curl https://api.example.com/v1/tenants/tenant_123/region-status
```

The response includes `region`, `covered_data`, `replica_region`, `request_id`, last verification report, and audit evidence. Audit logs record actor, support access approval, migration job, and break-glass access.

Cross-region transfer rules: customer data does not leave the selected region for normal processing. Exceptions include customer-requested region migration, support access with approval, CDN edge caching for public assets, subprocessors listed in the DPA, and disaster recovery replication.

Subprocessors and third-party vendors are documented with processing locations. EU customers use a DPA, GDPR terms, SCC standard contractual clauses, and data protection commitments.

Backups and snapshots stay in the same region family. Disaster recovery may replicate encrypted backups to a secondary region in the same jurisdiction. RPO is 15 minutes and RTO is 4 hours. During failover, writes may be temporarily unavailable.

Region migration workflow: open a migration job, confirm destination region, schedule downtime, copy data, verify checksums, switch traffic, and keep rollback snapshots for 7 days.

```bash
curl -X POST https://api.example.com/v1/tenants/tenant_123/region-migrations \
  -d '{"destination_region":"eu-ireland","window":"2026-07-01T02:00:00Z"}'
```

Latency and feature limits: some beta features are not available in Canada and Australia. Choosing Tokyo from Europe may add request latency. Regional limits are listed in the feature availability table.

Support access requires customer approval unless break-glass emergency access is used. Operator access is time-limited and written to audit logs.

Troubleshooting: if the wrong region appears, check provisioning defaults, verify the tenant region-status endpoint, inspect migration job status, and contact support with the request_id.
