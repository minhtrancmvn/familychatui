// Prototype flows: the flow map and click-through player of the Prototype tab. Each step is a frame id of the file
// (see screens/frames.tsx); hotspots say what is tapped (visible `text`, a `component` name or a CSS `selector`) and
// where it leads. `to: 'back'` goes to the previous step.
import type { FlowDef } from '@studio/types'

export const flows: FlowDef[] = [
  {
    id: 'welcome',
    name: 'Welcome to Home',
    file: 'app',
    group: 'Onboarding',
    description: 'The first screen and where Get started leads (an example: replace it with the product\u2019s real flows).',
    steps: [
      { screen: 'app-welcome', note: 'Get started opens Home.', hotspots: [{ text: 'Get started', to: 'app-home' }] },
      { screen: 'app-home', hotspots: [{ text: 'Back to welcome', to: 'back' }] },
    ],
  },
]
