# API conventions

## Resource shape
All routes are under `/api/v1`. Use nouns for resources and explicit command routes for state transitions (for example `POST /api/v1/receipts/{id}/post`, not arbitrary status updates).

## List response
```json
{
  "data": [],
  "page": { "limit": 50, "nextCursor": null },
  "meta": { "correlationId": "uuid" }
}
```

## Error response
```json
{
  "error": { "code": "VALIDATION_ERROR", "message": "Request validation failed", "fieldErrors": {} },
  "meta": { "correlationId": "uuid" }
}
```

## Rules
- Validate all input at the API boundary with schemas.
- Never trust client-supplied tenant scope; derive it from authenticated membership.
- Use cursor pagination and allowlisted filter/sort fields.
- Use UTC timestamps in API payloads; include the warehouse timezone in context where local operational dates matter.
- Require an idempotency key on retryable mutations.
- Use optimistic concurrency for editable master records.
- Use explicit commands for receipt posting, allocation, pick confirmation, dispatch and invoice issue.
- Return stable error codes; do not expose SQL, stack traces or secret values.
