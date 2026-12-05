# 🛡️ Agent Rules for Financial Dashboard

This directory contains rules that **ALL agents** must follow when editing this project.

## 📋 Rule Files

| File | Purpose | Priority |
|------|---------|----------|
| [`01-critical-security.md`](./01-critical-security.md) | Security rules (CORS, Debugpy, HTTP Methods, Versioning) | 🔴 **CRITICAL** |
| [`02-api-standards.md`](./02-api-standards.md) | API design and versioning rules | 🟠 **IMPORTANT** |
| [`03-validation-ranges.md`](./03-validation-ranges.md) | Input validation and boundary rules | 🟠 **IMPORTANT** |
| [`04-code-organization.md`](./04-code-organization.md) | Project structure and naming conventions | 🟡 **MAINTENANCE** |
| [`05-testing-coverage.md`](./05-testing-coverage.md) | Testing and verification requirements | 🟡 **MAINTENANCE** |

## 🚨 Quick Start for Agents

**BEFORE making ANY changes:**

1. ✅ Read the relevant rule file above
2. ✅ Check "Violations That Break Things" section
3. ✅ Run pre-edit checklist
4. ✅ Execute verification commands
5. ✅ Test in docker compose

## 🎯 Rule Severity Levels

| Level | Meaning | Action |
|-------|---------|--------|
| 🔴 **CRITICAL** | Breaking these compromises security or functionality | MUST FOLLOW - No exceptions |
| 🟠 **IMPORTANT** | Breaking these degrades data integrity or API stability | MUST FOLLOW - Very rare exceptions |
| 🟡 **MAINTENANCE** | Breaking these degrades code quality | SHOULD FOLLOW - Exceptions documented |

## 📊 Coverage

**Total Rules**: 25+ across 5 categories
- Security: 8 rules (CRITICAL)
- API: 7 rules (IMPORTANT)
- Validation: 6 rules (IMPORTANT)
- Code: 5 rules (MAINTENANCE)
- Testing: 4+ rules (MAINTENANCE)

## 🔍 How to Use These Rules

### For Direct Edits
```
1. Identify area you're editing (CORS, API, validation, etc.)
2. Find relevant rule file above
3. Read entire rule file
4. Check "Pre-Edit Checklist" section
5. Run verification commands before committing
```

### For Agent Implementations
```
1. At start: Read all 5 rule files
2. Before changes: Check relevant rule file
3. During implementation: Follow "Violations" and "Verification"
4. After implementation: Run full verification suite
5. Before commit: Update CHANGELOG.md
```

## ⚡ Golden Rules

1. **CORS**: Never `allow_origins=["*"]` - Use environment variables
2. **Debugpy**: Conditional deployment only (dev/prod split)
3. **API**: Version with `/api/v1/*`, never change v1 endpoints
4. **Validation**: Dates ≤ 365 days, Threshold 0-1, Amounts > 0
5. **Testing**: Every new validation needs tests

## 🔗 Related Documentation

- [CONVENTIONS_AND_RISKS.md](../../CONVENTIONS_AND_RISKS.md) - Full context and reasoning
- [VERIFICATION.md](../../VERIFICATION.md) - 70-item verification checklist
- [CHANGELOG.md](../../CHANGELOG.md) - Version history

---

**Last Updated**: 2026-12-05  
**Version**: 1.0.0  
**Mandatory For**: All agent edits to critical areas
