# api-region-residency-doctor

A zero-dependency CLI that grades API region residency documentation for the details enterprise buyers, legal teams, and platform engineers expect.

```bash
npx api-region-residency-doctor docs/regions.md --min-score 85
```

## Checks

- Supported regions and locations
- What data residency covers: customer data, metadata, logs, backups, files
- Region selection and provisioning flow
- Cross-region transfer rules and exceptions
- Subprocessors, vendors, CDNs, support tools
- Backups, snapshots, replication placement
- Failover, DR, RPO, RTO
- Region migration workflow
- GDPR, DPA, SCCs, sovereignty, compliance basis
- Latency and regional feature limits
- Concrete API examples
- Verification via API, audit logs, reports, attestations
- Support/admin/break-glass access boundaries
- Troubleshooting guidance

## Usage

```bash
api-region-residency-doctor README.md
api-region-residency-doctor docs/regions.md --min-score 90
api-region-residency-doctor docs/regions.md --json
```

Exit code is non-zero when the score is below the minimum, so it works in CI.

## CI

```yaml
- run: npx api-region-residency-doctor docs/regions.md --min-score 85
```

## Local development

```bash
npm install
npm run check
```

## License

MIT
