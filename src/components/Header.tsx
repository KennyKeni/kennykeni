import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
	const [isMobileNavVisible, setIsMobileNavVisible] = useState(true);
	const lastScrollY = useRef(0);
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const visibleNavItems = navItems.filter(
		(item) => !item.to.startsWith("/projects/"),
	);
	const isProjectsRoute =
		pathname === "/projects" || pathname.startsWith("/projects/");

	useEffect(() => {
		lastScrollY.current = window.scrollY;
		let animationFrame = 0;

		const updateNavVisibility = () => {
			const currentScrollY = window.scrollY;

			if (currentScrollY <= 16 || currentScrollY < lastScrollY.current) {
				setIsMobileNavVisible(true);
			} else if (currentScrollY > lastScrollY.current && currentScrollY > 64) {
				setIsMobileNavVisible(false);
			}

			lastScrollY.current = currentScrollY;
			animationFrame = 0;
		};

		const handleScroll = () => {
			if (animationFrame === 0) {
				animationFrame = window.requestAnimationFrame(updateNavVisibility);
			}
		};

		window.addEventListener("scroll", handleScroll, { passive: true });

		return () => {
			window.removeEventListener("scroll", handleScroll);
			if (animationFrame !== 0) {
				window.cancelAnimationFrame(animationFrame);
			}
		};
	}, []);

	return (
		<header
			data-mobile-nav={isMobileNavVisible ? "visible" : "hidden"}
			className={cn(
				"sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur transition-transform duration-200 ease-out motion-reduce:transition-none lg:static lg:translate-y-0",
				isMobileNavVisible ? "translate-y-0" : "-translate-y-full",
			)}
		>
			<div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between lg:py-6">
				<Link
					to="/"
					className="hidden font-pixel-square text-lg tracking-wide text-foreground uppercase lg:block"
				>
					{person.name}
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
												? "!border-foreground !bg-foreground !text-white hover:!text-white"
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
													className:
														"!border-foreground !bg-foreground !text-white hover:!text-white",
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
														className:
															"!border-foreground !bg-foreground !text-white hover:!text-white",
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
								<Link
									to={item.to}
									activeOptions={{ exact: item.to === "/" }}
									activeProps={{
										className:
											"!border-foreground !bg-foreground !text-white hover:!text-white",
									}}
								>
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
