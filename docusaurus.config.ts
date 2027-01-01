import { themes as prismThemes } from 'prism-react-renderer';
import type * as Preset from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import 'dotenv/config';

const config: Config = {
	title: 'Egglord Documentation',
	tagline: 'Build and run the Egglord ecosystem.',
	favicon: 'img/favicon.ico',
	// Set the production url of your site here
	url: process.env['FRONTEND_URL'] ?? 'http://localhost:3000',
	// Set the /<baseUrl>/ pathname under which your site is served
	// For GitHub pages deployment, it is often '/<projectName>/'
	baseUrl: '/',
	// GitHub pages deployment config.
	// If you aren't using GitHub pages, you don't need these.
	organizationName: process.env['ORGANIZATION_NAME'] ?? 'Docs',
	projectName: 'docs',
	onBrokenLinks: 'throw',
	// Even if you don't use internationalization, you can use this field to set
	// useful metadata like html lang. For example, if your site is Chinese, you
	// may want to replace "en" with "zh-Hans".
	i18n: {
		defaultLocale: 'en',
		locales: ['en'],
	},
	markdown: {
		hooks: {
			onBrokenMarkdownLinks: 'warn',
		},
	},
	presets: [
		[
			'classic',
      {
      	docs: {
      		sidebarPath: './sidebars.ts',
      		// Please change this to your repo.
      		// Remove this to remove the "edit this page" links.
      		editUrl:
            'https://github.com/Egglord-Discord-Bot/docs/tree/master/',
      	},
      	blog: false,
      	theme: {
      		customCss: './src/css/custom.css',
      	},
      } satisfies Preset.Options,
		],
	],
	themeConfig: {
		// Replace with your project's social card
		image: 'img/docusaurus-social-card.jpg',
		navbar: {
			title: 'Egglord',
			logo: {
				alt: 'Egglord',
				src: 'img/favicon.ico',
			},
			items: [
				{
					type: 'docSidebar',
					sidebarId: 'tutorialSidebar',
					position: 'left',
					label: 'Documentation',
				},
				{
					href: 'https://api.egglord.dev/docs',
					label: 'API Docs',
					position: 'right',
				},
				{
					href: 'https://egglord.dev',
					label: 'Dashboard',
					position: 'right',
				},
				{
					href: 'https://github.com/Spiderjockey02',
					label: 'GitHub',
					position: 'right',
				},
			],
		},
		colorMode: {
			defaultMode: 'dark',
			disableSwitch: false,
			respectPrefersColorScheme: false,
		},
		footer: {
			style: 'dark',
			links: [
				{
					title: 'Docs',
					items: [
						{
							label: 'Getting started',
							to: '/docs/intro',
						},
						{
							label: 'Bot setup',
							to: '/docs/category/setting-up-egglord',
						},
						{
							label: 'Lavalink setup',
							to: '/docs/category/lavalink-setup',
						},
						{
							label: 'API Server setup',
							to: '/docs/category/api-server-setup',
						},
						{
							label: 'Auto poster & Notifications setup',
							to: '/docs/category/setting-up-auto-poster-and-notifications',
						},
						{
							label: 'Filehost setup',
							to: '/docs/category/filehost-server-setup',
						},
					],
				},
				{
					title: 'Community',
					items: [
						{
							label: 'Github',
							href: 'https://github.com/Spiderjockey02',
						},
						{
							label: 'Discord',
							href: 'https://discord.gg/8g6zUQu',
						},
					],
				},
				{
					title: 'More',
					items: [
						{
							label: 'API Website',
							href: 'https://api.egglord.dev',
						},
						{
							label: 'Dashboard',
							href: 'https://egglord.dev',
						},
						{
							label: 'Donation',
							href: 'https://ko-fi.com/spiderjockey02',
						},
					],
				},
			],
			copyright: `Copyright © ${new Date().getFullYear()} Egglord.`,
		},
		algolia: {
			// The application ID provided by Algolia
			appId: process.env['ALGOLIA_APPLICATION_ID'] ?? '',

			// Public API key: it is safe to commit it
			apiKey: process.env['ALGOLIA_API_KEY'] ?? '',

			indexName: 'egglord',

			// Optional: see doc section below
			contextualSearch: true,

			// Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
			externalUrlRegex: 'external\\.com|domain\\.com',

			// Optional: Algolia search parameters
			searchParameters: {},

			// Optional: path for search page that enabled by default (`false` to disable it)
			searchPagePath: 'search',

			// Optional: whether the insights feature is enabled or not on Docsearch (`false` by default)
			insights: false,

			// ... other Algolia params
		},
		prism: {
			theme: prismThemes.github,
			darkTheme: prismThemes.dracula,
		},
	} satisfies Preset.ThemeConfig,
};

export default config;
