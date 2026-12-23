import {
  WelcomeCloser,
  WelcomeFAQ,
  WelcomeHero,
  WelcomeIndex,
  WelcomeLinks,
  WelcomeMarquee,
  WelcomeShell,
} from '@/components/welcome/WelcomeSections';
import { ZOOM_CALLS } from '@/lib/zoomCallSchedule';

const bookBoardroom = { label: 'Book Boardroom', href: ZOOM_CALLS.boardroom.registerUrl };

const tools = [
  {
    title: 'The Standard App',
    points: [
      'Access all your coaching materials in one place',
      'Track your progress and metrics in real-time',
      'Watch training videos and complete assignments',
      'Connect with your coach and team members',
    ],
  },
  {
    title: 'Call Scoring',
    points: [
      'AI-powered analysis of your sales calls',
      'Detailed scoring against proven frameworks',
      'Personalized feedback and improvement tips',
      'Track improvement over time with metrics',
    ],
  },
  {
    title: 'Agency Brain',
    points: [
      'Your AI-powered agency assistant',
      'Get instant answers to agency questions',
      'Access proven scripts and frameworks',
      'Generate custom solutions for your challenges',
    ],
  },
  {
    title: '8 Week Sales Mgmt Training',
    points: [
      'Intensive 8-week sales management program',
      'Weekly coaching and accountability sessions',
      'Proven frameworks to manage sales teams',
      "Transform your agency's sales performance",
    ],
  },
];

const faqs = [
  {
    question: 'When do Boardroom calls happen?',
    answer: 'Boardroom calls are held every Monday at 1:00 PM ET. Your weekly Return & Report and Domino window opens every Sunday at 12:00 AM ET inside Agency Brain.',
  },
  {
    question: 'How do I access The Standard App?',
    answer: "You'll receive login credentials via email within 24 hours of enrollment. Download the app from your app store and use those credentials to access all features.",
  },
  {
    question: 'What if I need additional support?',
    answer: "You can reach out to the community or schedule additional coaching time if needed. We're here to help you succeed.",
  },
  {
    question: 'How does Call Scoring work?',
    answer: 'Upload your recorded sales calls to the platform, and our AI will analyze them against proven frameworks, providing detailed feedback and improvement suggestions.',
  },
];

const WelcomeBoardroom = () => (
  <WelcomeShell>
    <WelcomeHero
      accent="Boardroom."
      actions={[
        bookBoardroom,
        { label: 'Get Free Swag', href: 'https://form.jotform.com/242944208646159' },
      ]}
    />
    <WelcomeMarquee top="THE BOARDROOM" bottom="RAISE YOUR STANDARD" />
    <WelcomeIndex title={<>Your tools<br />and training.</>} items={tools} />
    <WelcomeLinks
      links={[
        { label: 'Training Calendar', href: '/calls' },
        { label: 'Support Portal', href: '/contact' },
      ]}
    />
    <WelcomeFAQ items={faqs} />
    <WelcomeCloser word="Start." action={bookBoardroom} />
  </WelcomeShell>
);

export default WelcomeBoardroom;
