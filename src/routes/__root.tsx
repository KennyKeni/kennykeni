import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import Header from "../components/Header";
import { Pond } from "../components/Pond";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Kenny's Portfolio",
			},
			{
				name: "description",
				content: "Projects, experiments, and things I've built along the way.",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg",
			},
			{
				rel: "alternate icon",
				href: "/favicon.ico",
			},
		],
	}),

	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body className="pond-page isolate">
				<Pond />
				<Header />
				<main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
				<Scripts />
			</body>
		</html>
	);
}
