import HomepageFeatures from '../components/HomepageFeatures';
import styles from './index.module.css';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import type { JSX } from 'react';
import clsx from 'clsx';

function HomepageHeader(): JSX.Element {
	return (
		<header className={styles['hero']}>
			<div className={clsx('container', styles['heroInner'])}>
				<div className={styles['heroCopy']}>
					<p className={styles['eyebrow']}>
						<span className={styles['eyebrowMark']} aria-hidden="true" />
            Egglord developer portal
					</p>
					<Heading as="h1">
            One ecosystem.
						<br />
						<span>Built for your community.</span>
					</Heading>
					<p className={styles['heroDescription']}>
            Explore the Egglord Discord bot, its API, music infrastructure, and
            companion services—all in one place.
					</p>
					<div className={styles['heroActions']}>
						<Link className="button button--primary button--lg" to="/docs/intro">
              Explore documentation
							<span aria-hidden="true">→</span>
						</Link>
					</div>
				</div>
				<div className={styles['heroArtwork']} aria-hidden="true">
					<div className={styles['orbitOuter']} />
					<div className={styles['orbitInner']} />
					<div className={styles['brandMark']}>
						<img src="/img/favicon.ico" alt="" />
					</div>
					<span className={clsx(styles['orbitNode'], styles['orbitNodeTop'])} />
					<span className={clsx(styles['orbitNode'], styles['orbitNodeSide'])} />
					<div className={styles['artworkLabel']}>
						<span>EGGLORD</span>
						<span>BOT · API · SERVICES</span>
					</div>
				</div>
			</div>
		</header>
	);
}

export default function Home(): JSX.Element {
	return (
		<Layout
			title="Developer portal"
			description="Documentation and setup guides for the Egglord Discord bot, API, music infrastructure, and companion services.">
			<HomepageHeader />
			<main>
				<HomepageFeatures />
				<section className={styles['resourceSection']}>
					<div className="container">
						<div className={styles['resourcePanel']}>
							<div>
								<p className={styles['eyebrow']}>Keep exploring</p>
								<Heading as="h2">Build with the tools you need.</Heading>
								<p>
                  Find the project source, get support from the community, or
                  manage your Egglord setup.
								</p>
							</div>
							<div className={styles['resourceLinks']}>
								<Link href="https://github.com/Spiderjockey02">
                  GitHub <span aria-hidden="true">↗</span>
								</Link>
								<Link href="https://discord.gg/8g6zUQu">
                  Community Discord <span aria-hidden="true">↗</span>
								</Link>
								<Link href="https://egglord.dev">
                  Egglord dashboard <span aria-hidden="true">↗</span>
								</Link>
							</div>
						</div>
					</div>
				</section>
			</main>
		</Layout>
	);
}
