# Local question packages

Put each JSON package in this directory using this structure:

```text
local-questions/
├── AIF-C01/
│   ├── ai-services/
│   │   └── package.json
│   └── package-without-domain.json
└── CLF-C02/
    └── security-compliance/
        └── package.json
```

The first folder identifies the certification code. The optional second folder must be the exact `domain_id` slug from Supabase and applies to all questions in that file. For mixed exam packages, keep the file directly under the certification folder and add the optional `dominio` field to each question that should be filterable. The importer recursively scans only this directory; JSON files are ignored by Git.

For DVA-C02, the per-question slugs are `development`, `security`, `deployment`, and `troubleshooting`. See [the JSON format guide](../docs/JSON_FORMAT.md) and [the official DVA-C02 exam guide](https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/developer-associate-02.html).

Supported certification folders seeded by this project:

- `AIF-C01`
- `CLF-C02`
- `SAA-C03`
- `DVA-C02`
- `SOA-C02`
- `DBS-C02`
- `CFN-C02`
- `MLS-C01`
- `SCS-C02`

Run `npm run import:questions` for a validation preview, or add `-- --apply` to import the validated packages.
