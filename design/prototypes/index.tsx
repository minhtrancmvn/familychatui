// Interactive prototypes (Prototype tab > Interactive): the same screen components as the canvas frames, live.
// A code-first screen is one component (screens/); its id is what `go()` and `start` use.
import type { LiveProject } from '@studio/proto/live/types'
import { kit } from '../master/live'
import { motionTime } from '../master/ds'
import { Home, Welcome } from '../screens/Example'

export const live: LiveProject = {
  kit,
  // dialog and toast animations in the player (tokens.json > motion.transition); screens change at once
  motion: { modal: motionTime('modal-enter'), toast: motionTime('toast-enter') },
  screens: [],
  components: {
    'app.welcome': { title: 'Welcome', render: () => <Welcome />, steps: { hints: ['Get started opens Home.'] } },
    'app.home': {
      title: 'Home',
      render: () => <Home />,
      // what the player shows beside the phone while this screen shows: only its own decisions. Picking one only selects it;
      // the tap in the phone (Delete in the dialog) takes it: x.decide('Delete') in the screen. Earlier steps stay on the left, with a tick on each branch tried.
      steps: {
        decisions: [
          {
            key: 'Delete',
            title: 'When you confirm "Delete data?"',
            button: 'Delete',
            choices: [
              { label: 'Succeeds', leads: 'Toast "Data deleted."' },
              { label: 'Fails', leads: 'Error toast "Could not delete."' },
            ],
          },
        ],
        hints: ['Show message pops a toast.'],
      },
    },
  },
  entries: [
    {
      id: 'app',
      name: 'Welcome and Home',
      group: 'Mobile · App',
      platform: 'mobile',
      start: 'app.welcome',
      files: ['app'],
      // the canvas pages this entry is listed on in the Prototype tab (file id -> page labels)
      pages: { app: ['Onboarding', 'Home'] },
    },
  ],
}
