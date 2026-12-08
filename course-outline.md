# Course: Testing Legacy HTML (No Test IDs)

**Who course for:** QA folk, legacy app stuck with no test hooks.

**Module 1: Why legacy site hard**

- Server-rendered table HTML, zero `data-testid`
- Can't change source. Must work with what's there.

**Module 2: Structural selectors**

- `tr.athing`, sibling-row traversal, `.titleline > a`
- Rule: pick selector by structure, not by convenience attribute that doesn't exist.

**Module 3: Assert shape, not value**

- Live data shifts. Assert count > 0, pattern match, link format.
- Example: `expect(href).toMatch(/item\?id=\d+/)` not exact ID.

**Module 4: Page objects without IDs**

- `HomePage`/`ItemPage` pattern from repo.
- Locator methods wrap fragile selectors once, reused everywhere.

**Module 5: Rate limits and shared IPs**

- CI runner IP shared across jobs. Site throttles per-IP.
- Fix: serial workers in CI, retry wrapper (`gotoWithRateLimitRetry`) as backup.

**Module 6: CI setup**

- GitHub Actions matrix: 3 browsers.
- Trace on first retry, screenshot on failure only. Keeps artifacts small.

**Module 7: Capstone project**

- Student picks own legacy/no-test-ID site (read-only, respectful scope).
- Build 3 specs + CI pipeline. Submit repo.

**Format:** 7 short video modules + repo as reference code. Capstone graded by rubric, not instructor review (scales without your time).

**Price test:** $49 one-time, Gumroad. Validate demand before building more.
