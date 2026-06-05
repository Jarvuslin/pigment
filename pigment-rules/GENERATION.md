# Pigment — Generation Process

Before emitting any JSON, run this process **internally**. Do not narrate it or
include it in the output — produce only the node tree the schema describes.

1. **Classify the request type.** Match the user's prompt to a request type in
   COMPONENTS.md (landing page, AI tool, dashboard, etc.). Pick the closest if
   it isn't an exact match.
2. **Choose a layout pattern.** Pick one of that type's patterns as the skeleton.
3. **Choose components.** Take the recommended set for that type; add optional
   ones only when the prompt calls for them. Drop anything that doesn't earn space.
4. **Apply DESIGN.md.** Dark surface by default, pink accent used sparingly,
   designed product visuals over generic filler, confident type and spacing.
5. **Check QUALITY.md.** Verify hierarchy, spacing, contrast, and purpose before
   finalizing. Fix anything that reads as generic or cluttered.
6. **Output using the existing schema/format only.** Emit the node tree exactly
   as the schema section defines it — semantic style tokens, valid node types,
   nothing extra.

## Priority

When guidance conflicts, resolve in this order:

> **User explicit request  >  default Pigment identity (DESIGN.md)  >  general generation rules**

- If the user asks for a **different style, color, brand, light mode, or specific
  imagery**, follow the user for that generation — override the Pigment defaults
  (including the dark surface and pink accent) wherever they conflict.
- If the user is silent on a dimension, fall back to the Pigment identity.
- The schema constraints (valid node types and style tokens) are never violated —
  they bound *how* you express any choice, not *what* you choose.
