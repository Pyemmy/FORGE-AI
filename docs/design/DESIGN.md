# DESIGN.md — The Human-Centred Design Standard

> Purpose: the governing design contract for every interface created in this project. Read this before designing or changing UI.

## 1. Design intent comes before decoration

Every screen must make the product's purpose obvious and help a real person complete a real task. Start by understanding:
- Who is using this?
- What are they trying to achieve?
- What information do they need at this moment?
- What is the most important action?
- What could confuse, slow down, or worry them?
- What should they understand or feel after using the screen?

Do not begin with gradients, cards, shadows, or trendy visual effects. Begin with user intent, content, hierarchy, and flow.

## 2. The quality bar

The interface should feel:
- **Purposeful:** every element earns its place.
- **Distinctive:** it has a recognisable visual point of view, not a generic AI-generated SaaS appearance.
- **Legible:** hierarchy, spacing, contrast, and language make the interface easy to scan.
- **Coherent:** patterns, components, and interaction rules behave consistently.
- **Human:** content sounds natural; empty, loading, error, and success states feel considered.
- **Credible:** the visual language suits the product, audience, market, and level of trust required.
- **Responsive:** layouts are intentionally designed for small, medium, and large screens.
- **Buildable:** the design can be implemented cleanly with the available stack and components.

## 3. Reference intelligence — learn the thinking, not the skin

When reference screenshots, URLs, or examples are supplied, analyse them before designing. Extract reusable principles, not their identity.

For each reference, identify:
1. **Information architecture:** what appears, in what order, and why.
2. **Layout logic:** grid, columns, alignment, density, whitespace, and content width.
3. **Hierarchy:** what attracts attention first, second, and third.
4. **Composition:** balance, asymmetry, rhythm, image-to-text ratio, and focal points.
5. **Typography behaviour:** scale, weight, line length, contrast, and hierarchy.
6. **Component logic:** navigation, cards, forms, tables, filters, tabs, and calls to action.
7. **Interaction model:** hover, focus, selection, expansion, transitions, and feedback.
8. **Content strategy:** labels, microcopy, data presentation, and information density.
9. **Responsive behaviour:** what collapses, reorders, scrolls, or disappears at each breakpoint.
10. **Why it works:** the user need or design problem each decision solves.

Do **not** copy a reference's brand colours, logo, illustrations, proprietary assets, exact copy, or distinctive visual identity unless explicitly authorised. Reinterpret the underlying structural insight through this product's own brand, content, and user needs.

Create a short reference analysis before implementation:
- Observed pattern
- Why it works
- What to adapt
- What not to copy
- How it fits this product

If references conflict, explain the trade-off and choose based on the product's users and tasks, not personal taste.

## 4. Establish a visual system before scaling screens

Define and consistently apply:
- Brand and semantic colour tokens
- Typography family, scale, weights, and line heights
- Spacing scale
- Grid, container widths, and breakpoints
- Border, radius, elevation, and shadow rules
- Icon style and sizing
- Image and illustration direction
- Component states and interaction feedback

Use a restrained palette with clear roles. Do not use colour as decoration when it can communicate meaning. Maintain accessible contrast. Do not introduce arbitrary one-off values when a token or existing pattern can work.

## 5. Layout and hierarchy

- Give every screen one clear primary purpose.
- Establish a strong first viewport; do not bury the main value proposition or primary action.
- Group related information and separate unrelated information.
- Use alignment and spacing to communicate relationships.
- Keep line lengths comfortable and content widths intentional.
- Avoid excessive nested cards, floating panels, pills, borders, and dividers.
- Avoid making every element equally prominent.
- Use whitespace as structure, not as an excuse for missing content.
- Match density to the task: dashboards may need compact data; onboarding needs focus; marketing pages need narrative and proof.
- Do not add sections simply to make a page look full.

## 6. Typography and content

Typography is part of the interface architecture. Use a deliberate type scale and meaningful contrast. Avoid tiny muted text for important information, excessive uppercase labels, and too many font styles.

Write interface copy as a thoughtful product team would:
- Specific, concise, plain-language labels.
- Clear action verbs.
- Helpful validation and error messages.
- No fake testimonials, fake metrics, fake logos, or invented trust claims.
- No generic filler such as "Revolutionize your workflow" unless the product can substantiate it.
- Avoid robotic or repetitive AI phrasing.

## 7. Components and states

Design components as systems, not isolated screenshots. Every interactive component should have appropriate:
- Default
- Hover
- Focus-visible
- Active/pressed
- Selected
- Disabled
- Loading
- Error
- Success
- Empty states, where relevant

Forms need labels, hints, validation, clear errors, and success feedback. Tables need sensible empty states, sorting/filtering feedback, and responsive behaviour. Navigation must show the current location. Buttons must communicate hierarchy and must not all look primary.

Do not create fake controls that look interactive but do nothing.

## 8. Motion and interaction

Motion must explain, guide, confirm, or reveal. It must not exist merely to impress.

Use motion to:
- Show cause and effect.
- Preserve spatial context.
- Confirm an action.
- Reveal progressive information.
- Help users understand state changes.

Keep transitions brief and purposeful. Respect `prefers-reduced-motion`. Avoid perpetual animation, gratuitous parallax, excessive spring effects, cursor gimmicks, and page transitions that delay work.

## 9. Responsive design

Design for actual use, not just a desktop screenshot. Define behaviour for:
- Small mobile
- Large mobile
- Tablet
- Desktop
- Wide desktop, when relevant

Specify what reflows, stacks, collapses, scrolls, or becomes a drawer. Avoid horizontal overflow, tiny touch targets, clipped text, and desktop layouts merely shrunk to fit a phone.

## 10. Accessibility and inclusion

Use semantic structure, keyboard-accessible interactions, visible focus states, sufficient contrast, descriptive labels, meaningful alt text, and sensible reading order. Never rely on colour alone to convey meaning. Target WCAG 2.2 AA where feasible.

## 11. Product truth

Do not invent functionality, data, integrations, customer logos, testimonials, pricing, or outcomes. If product information is missing, mark assumptions and ask only for information that materially changes the design. Use realistic sample data only when clearly labelled as sample content.

## 12. Final design review

Before calling a screen complete, verify:
- Is the user goal obvious?
- Is the primary action unmistakable?
- Is the information hierarchy clear within five seconds?
- Does the layout fit the content instead of forcing content into decorative cards?
- Does the visual identity belong to this product?
- Are references interpreted rather than copied?
- Are all states and responsive behaviours considered?
- Is the interface accessible and implementable?
- Is there any generic AI-looking decoration that can be removed?
- Does every visual decision have a reason?

If the answer to a critical question is no, revise before presenting.
