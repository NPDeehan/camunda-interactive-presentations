---
eyebrow: Example
---

# A diagram people can follow

<DiagramTour diagram="example-agent" height="340px" :steps="[
  { title: 'Start with the whole picture', text: 'Step 0 is what is on screen before anyone presses anything. Say what the model is, then take it apart.' },
  { focus: ['agent'], badges: { agent: 'The LLM chooses' }, icon: 'ai-agent', title: 'The boundary is the tool list', text: 'Everything inside the ad-hoc sub-process is available to the agent, and nothing outside it is. Pin a badge where a label would be too long to read.' },
  { focus: ['tool_lookup', 'tool_history', 'tool_ask'], sequence: ['tool_history', 'tool_lookup', 'tool_history'], tone: 'green', icon: 'dynamic-rerouting', title: 'No fixed order', text: 'There are no sequence flows between the tools, so any of them can run first, and a sequence loops a token to show that in motion.' },
  { view: ['gate_refund', 'tool_refund'], focus: ['gate_refund', 'tool_refund'], tone: 'orange', icon: 'people-human-task', title: 'Zoom in where it matters', text: 'A view zooms the canvas to these elements instead of shrinking the whole model. Use it when the point is one corner of a big diagram.' },
  { focus: ['end_resolved'], tone: 'orange', icon: 'audit-trail', title: 'End where the process ends', text: 'Close the tour on the outcome, so the diagram leaves people with the point rather than the detail.' },
]" />

<!--
Speaker notes live in an HTML comment at the end of a slide, and only ever appear in
presenter mode (`npm run dev`), never on the hosted site.
-->

---
eyebrow: Example
---

# A sequence that advances as you talk

<p class="subtitle">Four static boxes tell the room everything at once. One stage per click tells them where they are.</p>

<div style="margin-top:30px">
  <StepRow :steps="[
    { title: 'Pilot', text: 'One process, one team, something real in production', icon: 'first-agent' },
    { title: 'Pattern', text: 'The second use case reuses the first one’s shape', icon: 'process-bpmn' },
    { title: 'Platform', text: 'Shared connectors, guardrails and review', icon: 'composable-architecture' },
    { title: 'Practice', text: 'Teams ship agents without waiting for permission', icon: 'scale' },
  ]" />
</div>

<!--
StepRow is the worked example of the click-driven component pattern: it registers its
own clicks, derives a step from $clicks, and lets CSS transitions do the moving.
Copy its shape for anything that has to animate across clicks.
-->

---
eyebrow: Example
---

# Cards, icons and the type scale

<div class="grid-3" style="margin-top:24px">
  <div class="card">
    <BrandIcon name="process-bpmn" :size="36" style="margin-bottom:10px" />
    <h3>Sand cards</h3>
    <p>Square corners, no shadows. The grid helpers are in styles/base.css.</p>
  </div>
  <div class="card">
    <BrandIcon name="guardrails-policy-enforcement" :size="36" style="margin-bottom:10px" />
    <h3>Brand icons</h3>
    <p>Every file in public/icons is available by name through BrandIcon.</p>
  </div>
  <div class="card">
    <BrandIcon name="observability-visibility" :size="36" style="margin-bottom:10px" />
    <h3>Three or four</h3>
    <p>More than four cards on a slide and nobody reads any of them.</p>
  </div>
</div>
