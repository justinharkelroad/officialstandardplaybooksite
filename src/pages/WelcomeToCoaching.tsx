import {
  StepLink,
  WelcomeCloser,
  WelcomeHero,
  WelcomeLinks,
  WelcomeMarquee,
  WelcomeShell,
  WelcomeVideoSection,
} from '@/components/welcome/WelcomeSections';
import { ZOOM_CALLS } from '@/lib/zoomCallSchedule';

const bookOneOnOne = { label: 'Book 1-on-1 Call', href: 'https://AGENCYCOACHING.as.me/2HR' };

const tools = [
  {
    title: 'The Standard App',
    video: { id: 'LDc3jLIrZRw', title: 'The Standard App Demo' },
    points: [
      'Justin creates your login and sends you your password directly',
      'Once logged in you will complete your profile',
      'Head to "Armory" tab to view Training Videos',
      'You have FULL ACCESS to the app w/ your level of membership',
      <>Direct App Access @ <StepLink href="https://standardplaybook.com/app">standardplaybook.com/app</StepLink></>,
    ],
  },
  {
    title: 'Call Scoring',
    video: { id: '4sbJ4amGuE8', title: 'Call Scoring Demo' },
    points: [
      'Your modules and program are ready',
      <>Head to <StepLink href="https://app.standardcallscoring.com">app.standardcallscoring.com</StepLink> and click on (forgot?) to receive a password reset link for access</>,
      "Drop a couple calls to get feedback and determine adjustments you'd like",
      'You have 100 calls per month with your level of membership',
    ],
  },
  {
    title: 'Agency Brain',
    video: { id: 'Xj32FPpgTBc', title: 'Agency Brain Demo' },
    points: [
      <>To set up your AgencyBrain, visit <StepLink href="https://myagencybrain.com">myagencybrain.com</StepLink></>,
      'Click on "Create Account"',
      'Input your info and your passcode is: 3148178',
    ],
  },
];

const WelcomeToCoaching = () => (
  <WelcomeShell>
    <WelcomeHero
      accent="The Standard."
      video={{ id: 'iHdAjyoYHuQ', title: 'Welcome to The Standard' }}
      actions={[
        bookOneOnOne,
        { label: 'Book Boardroom', href: ZOOM_CALLS.boardroom.registerUrl },
        { label: 'Get Free Swag', href: 'https://form.jotform.com/242944208646159' },
      ]}
    />
    <WelcomeMarquee top="1-ON-1 COACHING" bottom="RAISE YOUR STANDARD" />
    {tools.map((tool, i) => (
      <WelcomeVideoSection key={tool.title} index={i} {...tool} />
    ))}
    <WelcomeLinks
      links={[
        { label: 'Access My Zoom Room', href: 'https://createthestandard.com/zoom' },
        { label: 'Connect on Social', href: 'https://www.facebook.com/justin.ncorinaharkelroad' },
      ]}
    />
    <WelcomeCloser word="Start." action={bookOneOnOne} />
  </WelcomeShell>
);

export default WelcomeToCoaching;
