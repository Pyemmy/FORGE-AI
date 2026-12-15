# INTERACTION-MOTION.md — Behaviour, Feedback, and Motion

## Principle

Motion should explain, not decorate. Every animation must have a user-facing purpose.

## Interaction contract

For every interactive element, define:
- Trigger
- Immediate feedback
- Resulting state
- Failure behaviour
- Keyboard behaviour
- Touch behaviour

Never present a control as functional if it is not wired to a real action.

## Motion vocabulary

| Pattern | Appropriate use | Guidance |
|---|---|---|
| Micro-feedback | Button press, toggle, selection | Fast, subtle, immediate |
| Disclosure | Accordion, menu, details | Preserve spatial relationship |
| Navigation | Route or view change | Avoid unnecessary delays |
| Progress | Upload, generation, multi-step task | Show real progress when available |
| Success | Saved, submitted, completed | Confirm the actual outcome |
| Error | Failed action or invalid input | Explain recovery clearly |

## Timing and restraint

Use the shortest duration that makes the change understandable. Avoid stacking multiple attention-grabbing animations. Motion should not block the user's next action.

Respect reduced-motion preferences. Provide non-animated equivalents when necessary.

## State coverage

For every screen, consider:
- Initial/loading
- Populated/default
- Hover and focus
- Selected/active
- Empty
- Validation/error
- Success/confirmation
- Disabled/permission-limited
- Offline or unavailable, when relevant

## Review questions

- Does motion clarify cause and effect?
- Can the user understand the state without animation?
- Does it respect reduced motion?
- Does it avoid delaying task completion?
- Is feedback honest about what actually happened?
