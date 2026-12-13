import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getHeaderNav, getPersonData } from "@/data/portfolio";
import { projects } from "@/lib/projects";
import { cn } from "@/lib/utils";

const navItems = getHeaderNav();
const person = getPersonData();

export default function Header() {
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const visibleNavItems = navItems.filter(
		(item) => !item.to.startsWith("/projects/"),
	);
	const isProjectsRoute =
		pathname === "/projects" || pathname.startsWith("/projects/");

	return (
		<header className="site-header relative z-50" data-home={pathname === "/"}>
			<div className="flex items-center justify-between">
				<Link to="/">
					<svg
						width="48"
						height="30"
						viewBox="0 0 24 15"
						role="img"
						aria-label={person.name}
					>
						<title>{person.name}</title>
						<path
							fill="#ff783e"
							d="M0 3h2v1h2v2h2V5h2V4h4V2h4v2h4v1h2v2h1v2h-2v1h-3v1h-4v2h-3v-2H8v-1H6V9H4v2H2v1H0V9h1V6H0Z"
						/>
						<path fill="#fff6de" d="M8 4h4v3h-2v3H8zM15 4h3v2h-2v5h-3V8h2z" />
						<path fill="#071621" d="M19 6h1v1h-1z" />
					</svg>
				</Link>
				<nav
					aria-label="Primary navigation"
					className="flex flex-wrap justify-center gap-2 lg:justify-start"
				>
					{visibleNavItems.map((item) =>
						item.to === "/projects" ? (
							<DropdownMenu key={item.to}>
								<DropdownMenuTrigger asChild>
									<Button
										type="button"
										variant="nav"
										size="md"
										className={cn(
											"group",
											isProjectsRoute
												? "!text-[#ff783e] !border-transparent"
												: undefined,
										)}
									>
										{item.label}
										<ChevronDown className="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180" />
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									align="end"
									sideOffset={10}
									collisionPadding={24}
									className="w-[min(18rem,calc(100vw-3rem))] rounded-none border-border p-2"
								>
									<div className="flex flex-col gap-1">
										<DropdownMenuItem asChild>
											<Link
												to={item.to}
												className={cn(
													buttonVariants({ variant: "nav", size: "md" }),
													"w-full justify-start font-bold",
												)}
												activeProps={{
													className: "!text-[#ff783e] !border-transparent",
												}}
											>
												All Projects
											</Link>
										</DropdownMenuItem>
										{projects.map((project) => (
											<DropdownMenuItem key={project.slug} asChild>
												<Link
													to="/projects/$slug"
													params={{ slug: project.slug }}
													className={cn(
														buttonVariants({ variant: "nav", size: "md" }),
														"w-full justify-start font-bold",
													)}
													activeProps={{
														className: "!text-[#ff783e] !border-transparent",
													}}
												>
													{project.title}
												</Link>
											</DropdownMenuItem>
										))}
									</div>
								</DropdownMenuContent>
							</DropdownMenu>
						) : (
							<Button key={item.to} asChild variant="nav" size="md">
								<Link to={item.to} activeOptions={{ exact: item.to === "/" }}>
									{item.label}
								</Link>
							</Button>
						),
					)}
				</nav>
			</div>
		</header>
	);
}
