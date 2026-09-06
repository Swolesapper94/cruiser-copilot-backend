# ADR-003: Review every evidence revision before retrieval

Status: Accepted
Date: 2026-09-05
Deciders: Project owner (authorized execution); implementation by Codex

## Context

The existing extraction schema, adapters, retrieval channels and automatic flags
already exist. Unflagged imports previously published automatically, approval
stored only a document ID, and revised claims could reuse citation IDs. There was
no reviewer UI. The next stage needs a small, auditable corpus for a field pilot.

## Decision

Every new or changed extraction is pending. A reviewer records the exact revision,
identity, rationale, reuse-rights reference and completed provenance, applicability,
quotation and flag checks. Approval permits retrieval within the existing authority
and applicability rules. Rejection and withdrawal remove eligibility immediately.
A withdrawn revision cannot be approved again.

The v2 catalog persists each candidate state before replacing the retrieval index.
Writes serialize within one process; failed writes leave the previous index active.
Identical imports preserve their review decision. Changed content returns to pending,
including when reverting to a previously reviewed revision. Matching text at another
URL is marked as a potential duplicate. Review history survives revisions and restarts.
Citation IDs now incorporate the extraction revision.

Legacy catalogs load with their source material preserved and approvals reset to
pending because they lack the attestations required by the new workflow.
The first successful mutation writes v2; keep a backup before upgrading real stores.

## Options considered

| Option | Complexity | Cost | Scale |
| --- | --- | --- | --- |
| Extend the existing file catalog | Moderate | No added service | One API process; small pilot |
| Move directly to Postgres and account-based review | Higher | Hosting and identity setup | Multi-process and larger corpus |

## Trade-offs and consequences

The first option completes a reviewable local workflow without depending on new
hosting credentials. Rebuilding the index on each change is acceptable for a small
corpus, but unsuitable for a large crawl. Multi-process use requires a database and
transactional approval storage. Shared-key reviewer names are self-reported, not
verified account identities. The browser keeps the administrative key only in memory.

Withdrawal retains history and source material for review. The authenticated
revision-checked DELETE endpoint permanently removes the stored document, text,
decisions and search entries; backups and previously exported reports require their
own retention handling.

## Follow-up

- Completed: pending-by-default imports, reviewer UI, revision decisions, duplicate
  signals, withdrawal/deletion, persistence migration and regression tests.
- Completed: executable synthetic diagnostic baseline, saved local sessions,
  outcome access and technician handoff report.
- External dependency: real source documents and reuse permission.
- External dependency: specialist-reviewed historical cases and pilot participants.
- Later: account identity, cross-device garage, transactional database, backups
  and real-case metrics.
