import styles from './styles.module.css';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import type { JSX } from 'react';

type Service = {
  category: string;
  title: string;
  description: string;
  to: string;
};

const services: Service[] = [
	{
		category: 'Discord bot',
		title: 'Egglord bot',
		description:
      'Install and configure Egglord, connect its database, and make the bot your own.',
		to: '/docs/bot-setup/installation',
	},
	{
		category: 'Developer platform',
		title: 'API server',
		description:
      'Explore the API server and follow the guide to configure a self-hosted setup.',
		to: '/docs/api-setup/Installation/backend',
	},
	{
		category: 'Music infrastructure',
		title: 'Lavalink',
		description:
      'Connect to a public Lavalink node or learn how to host your own.',
		to: '/docs/lavalink-setup/hosting-your-own',
	},
	{
		category: 'Community services',
		title: 'Auto poster & notifications',
		description:
      'Find setup notes for the auto-poster and notification service.',
		to: '/docs/auto-poster-setup/setting-up',
	},
	{
		category: 'Cloud storage',
		title: 'Filehost',
		description:
      'Set up the cloud storage service, including its backend and frontend.',
		to: '/docs/filehost-setup/installation',
	},
];

function ServiceCard({ category, title, description, to }: Service): JSX.Element {
	return (
		<Link className={styles['serviceCard']} to={to}>
			<span className={styles['serviceCategory']}>{category}</span>
			<Heading as="h3">{title}</Heading>
			<p>{description}</p>
			<span className={styles['cardLink']}>
        View guide <span aria-hidden="true">→</span>
			</span>
		</Link>
	);
}

export default function HomepageFeatures(): JSX.Element {
	return (
		<section className={styles['services']}>
			<div className="container">
				<div className={styles['sectionHeading']}>
					<div>
						<p className={styles['sectionEyebrow']}>One connected toolkit</p>
						<Heading as="h2">Explore the ecosystem</Heading>
					</div>
					<p>
            Go straight to the guides for the Egglord products and services you
            use.
					</p>
				</div>
				<div className={styles['serviceGrid']}>
					{services.map((service) => (
						<ServiceCard key={service.title} {...service} />
					))}
				</div>
			</div>
		</section>
	);
}
