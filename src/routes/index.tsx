import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowDown,
	ExternalLink,
	Github,
	Linkedin,
	Mail,
	MapPin,
} from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getHomeData, getPersonData } from "@/data/portfolio";
import { featuredProjects } from "@/lib/projects";

export const Route = createFileRoute("/")({
	component: Home,
});

const resumeAnchor = "resume";
const homeData = getHomeData();
const person = getPersonData();
const revealViewport = {
	once: true,
	amount: 0.01,
	margin: "0px 0px 240px 0px",
} as const;
const revealTransition = { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const };
const revealDelay = (index: number, step: number) =>
	Math.min(index * step, 0.08);

function Home() {
	const { profileLinks, education, experiences, skills } = homeData;

	return (
		<div className="space-y-10">
			<section className="pond">
				<div className="relative text-center">
					<h1 className="font-pixel-square text-[clamp(3.5rem,11vw,9.5rem)] leading-none tracking-[-0.06em]">
						{person.name}
						<span className="text-[#ff783e]">.</span>
					</h1>
					<p className="mt-4 flex items-center justify-center gap-2 text-[#acc5ce]">
						<MapPin size={16} />
						{person.contactLine.split(" | ")[1]}
					</p>
					<div className="mt-8 flex justify-center gap-5 sm:gap-8">
						<a href={`mailto:${person.contactLine.split(" | ")[0]}`}>
							<Mail />
							Email
						</a>
						{profileLinks.map((item) => (
							<a key={item.href} href={item.href}>
								{item.href.includes("github.com") ? (
									<>
										<Github />
										GitHub
									</>
								) : (
									<>
										<Linkedin />
										LinkedIn
									</>
								)}
							</a>
						))}
					</div>
				</div>
				<a
					className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#acc5ce]"
					href={`#${resumeAnchor}`}
				>
					<ArrowDown />
					Résumé
				</a>
			</section>

			<motion.section
				id={resumeAnchor}
				className="space-y-4"
				initial={{ opacity: 0, y: 16 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={revealViewport}
				transition={revealTransition}
			>
				<h2 className="font-pixel-triangle text-2xl tracking-wider uppercase">
					Education
				</h2>
				<div className="space-y-4">
					{education.map((item, index) => (
						<motion.div
							key={`${item.degree}-${item.period}`}
							initial={{ opacity: 0, y: 12 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={revealViewport}
							transition={{
								...revealTransition,
								delay: revealDelay(index, 0.025),
							}}
						>
							<Card className="rounded-none border border-border shadow-none">
								<CardHeader className="space-y-3">
									<div className="flex flex-wrap items-start justify-between gap-3">
										<CardTitle className="font-pixel-square text-lg tracking-wide uppercase">
											{item.school}
										</CardTitle>
										<Badge
											variant="outline"
											className="font-pixel-line rounded-none text-[10px] tracking-wider uppercase"
										>
											{item.period}
										</Badge>
									</div>
									<p className="font-pixel-line text-sm tracking-wide uppercase text-muted-foreground">
										{item.location}
									</p>
								</CardHeader>
								<CardContent>
									<p className="font-pixel-grid text-sm leading-6 text-muted-foreground">
										{item.degree}
									</p>
								</CardContent>
							</Card>
						</motion.div>
					))}
				</div>
			</motion.section>

			<Separator />

			<motion.section
				className="space-y-4"
				initial={{ opacity: 0, y: 16 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={revealViewport}
				transition={revealTransition}
			>
				<h2 className="font-pixel-triangle text-2xl tracking-wider uppercase">
					Experience
				</h2>
				<div className="space-y-4">
					{experiences.map((item, index) => (
						<motion.div
							key={`${item.role}-${item.org}`}
							initial={{ opacity: 0, y: 12 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={revealViewport}
							transition={{
								...revealTransition,
								delay: revealDelay(index, 0.025),
							}}
						>
							<Card className="rounded-none border border-border shadow-none">
								<CardHeader className="space-y-3">
									<div className="flex flex-wrap items-start justify-between gap-3">
										<CardTitle className="font-pixel-square text-lg tracking-wide uppercase">
											{item.role}
										</CardTitle>
										<Badge
											variant="outline"
											className="font-pixel-line rounded-none text-[10px] tracking-wider uppercase"
										>
											{item.period}
										</Badge>
									</div>
									<p className="font-pixel-line text-sm tracking-wide uppercase text-muted-foreground">
										{item.org} | {item.location}
									</p>
								</CardHeader>
								<CardContent>
									<ul className="space-y-2">
										{item.bullets.map((bullet) => (
											<li
												key={bullet}
												className="font-pixel-grid text-sm leading-6 text-muted-foreground"
											>
												- {bullet}
											</li>
										))}
									</ul>
								</CardContent>
							</Card>
						</motion.div>
					))}
				</div>
			</motion.section>

			<Separator />

			<motion.section
				className="space-y-5"
				initial={{ opacity: 0, y: 16 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={revealViewport}
				transition={revealTransition}
			>
				<div className="flex items-end justify-between gap-4">
					<h2 className="font-pixel-triangle text-2xl tracking-wider uppercase">
						Featured Projects
					</h2>
					<Button
						asChild
						variant="ghost"
						size="sm"
						className="tracking-[0.2em]"
					>
						<Link to="/projects">See all</Link>
					</Button>
				</div>
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
					{featuredProjects.map((project, index) => (
						<motion.div
							key={project.slug}
							initial={{ opacity: 0, y: 12 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={revealViewport}
							transition={{
								...revealTransition,
								delay: revealDelay(index, 0.025),
							}}
						>
							<Card className="relative h-full rounded-none border border-border shadow-none">
								{project.image ? (
									<img
										src={project.image}
										alt=""
										className="aspect-video w-full border-b border-border object-cover"
										loading="lazy"
									/>
								) : (
									<div className="hidden aspect-video place-items-center border border-border bg-popover font-pixel-triangle text-xl tracking-wider text-muted-foreground uppercase lg:grid">
										{project.status}
									</div>
								)}
								<CardHeader className="space-y-4">
									<CardTitle className="font-pixel-square text-xl tracking-wide uppercase">
										{project.title}
									</CardTitle>
									<div className="flex flex-wrap gap-2">
										{project.tags.map((tag) => (
											<Badge
												key={tag}
												variant="outline"
												className="font-pixel-line rounded-none px-2 py-1 text-[10px] tracking-wider uppercase"
											>
												{tag}
											</Badge>
										))}
									</div>
								</CardHeader>
								<CardContent className="flex flex-1 flex-col justify-between gap-6">
									<p className="font-pixel-grid flex-1 text-sm leading-6 text-muted-foreground">
										{project.summary}
									</p>
									<div className="flex flex-wrap gap-2">
										<Button asChild variant="outline" size="sm">
											<Link
												to="/projects/$slug"
												params={{ slug: project.slug }}
												className="after:absolute after:inset-0"
												aria-label={`View project: ${project.title}`}
											>
												View Project
											</Link>
										</Button>
										{project.links.slice(0, 2).map((link) => (
											<Button
												key={link.href}
												asChild
												variant="action"
												className="relative"
												size="sm"
											>
												<a href={link.href} target="_blank" rel="noreferrer">
													{link.label}
													<ExternalLink className="h-3 w-3" />
												</a>
											</Button>
										))}
									</div>
								</CardContent>
							</Card>
						</motion.div>
					))}
				</div>
			</motion.section>

			<Separator />

			<motion.section
				className="space-y-4"
				initial={{ opacity: 0, y: 16 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={revealViewport}
				transition={revealTransition}
			>
				<h2 className="font-pixel-triangle text-2xl tracking-wider uppercase">
					Technical Skills
				</h2>
				<div className="grid gap-4 md:grid-cols-2">
					{skills.map((item, index) => (
						<motion.div
							key={item.label}
							initial={{ opacity: 0, y: 12 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={revealViewport}
							transition={{
								...revealTransition,
								delay: revealDelay(index, 0.02),
							}}
						>
							<Card className="rounded-none border border-border shadow-none">
								<CardHeader>
									<CardTitle className="font-pixel-square text-base tracking-wide uppercase">
										{item.label}
									</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="font-pixel-grid text-sm leading-6 text-muted-foreground">
										{item.value}
									</p>
								</CardContent>
							</Card>
						</motion.div>
					))}
				</div>
			</motion.section>
		</div>
	);
}
