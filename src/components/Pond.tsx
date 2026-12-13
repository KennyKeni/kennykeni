import { useRouterState } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const { sin, cos, abs, PI } = Math;
const tau = 2 * PI;
const hash = (x: number, y: number) => {
	const n = sin(x * 127.1 + y * 311.7) * 43758.5453;
	return n - Math.floor(n);
};

// Draw a top-down koi in body coordinates, nose at (0,0), tail at (1,0).
function skin(tricolor: boolean) {
	const canvas = document.createElement("canvas");
	canvas.width = 600;
	canvas.height = 300;
	const c = canvas.getContext("2d");
	if (!c) return null;
	c.translate(0, 150);
	const body = new Path2D(
		"M0 0 C0 -36 79 -57 153 -56 C285 -55 376 -18 470 -13 L470 13 C376 18 285 55 153 56 C79 57 0 36 0 0",
	);
	for (const side of [-1, 1]) {
		c.save();
		c.scale(1, side);
		for (const [x, y, length, span] of [
			[457, 0, 137, 68],
			[125, 43, 94, 68],
			[275, 32, 67, 34],
		]) {
			const tail = x === 457;
			for (let i = 0; i <= 45; i++) {
				const f = i / 45;
				const dx = length * (tail ? 0.58 + 0.42 * f : 1 - 0.38 * f * f);
				const dy = span * (tail ? f : 0.98 * sin(f * 1.8));
				c.beginPath();
				c.moveTo(x, y);
				c.bezierCurveTo(
					x + dx * 0.45,
					y + dy * 0.15,
					x + dx * 0.7,
					y + dy * 1.16,
					x + dx,
					y + dy,
				);
				c.strokeStyle =
					i % 5 === 0 ? "#fff7dc" : tricolor ? "#95b7c0" : "#ffa466";
				c.lineWidth = i % 5 === 0 ? 4 : 2.7;
				c.stroke();
			}
		}
		c.restore();
	}
	c.save();
	c.clip(body);
	c.fillStyle = "#fffae6";
	c.fill(body);
	// Overlapping lobes give the pigment patches uneven edges.
	const patches = tricolor
		? [
				[66, 8, 34],
				[191, -25, 51],
				[287, 23, 47],
				[401, -11, 25],
			]
		: [
				[51, -15, 43],
				[142, 32, 49],
				[232, -18, 59],
				[322, 24, 42],
				[424, 0, 29],
			];
	for (const [x, y, r] of patches) {
		for (let j = 0; j < 10; j++) {
			c.fillStyle = j % 3 === 0 ? "#ff8c32" : "#ff5023";
			c.beginPath();
			c.arc(
				x + r * 0.54 * cos(j * 4),
				y + r * 0.52 * sin(j * 4),
				r * (0.4 + hash(x, j) * 0.4),
				0,
				tau,
			);
			c.fill();
		}
	}
	if (tricolor) {
		c.fillStyle = "#37536a";
		for (const [x, y, r] of [
			[120, -29, 20],
			[216, 12, 28],
			[330, -12, 22],
			[363, 5, 14],
			[151, 39, 15],
		]) {
			c.beginPath();
			c.arc(x, y, r, 0, tau);
			c.fill();
		}
	}
	const shade = c.createLinearGradient(0, -56, 0, 56);
	shade.addColorStop(0, "#12274391");
	shade.addColorStop(0.52, "#fff7d810");
	shade.addColorStop(1, "#12274391");
	c.fillStyle = shade;
	c.fill(body);
	c.restore();
	for (const y of [-33, 33]) {
		c.fillStyle = "#182833";
		c.beginPath();
		c.arc(42, y, 8, 0, tau);
		c.fill();
	}
	return c.getImageData(0, 0, 600, 300).data;
}

// Damped wave equation on a 5px grid. A fixed timestep lets waves travel
// independently of pointer speed and the canvas refresh rate.
function water(width: number, height: number) {
	const cell = 5,
		stride = Math.ceil(width / cell) + 2,
		rows = Math.ceil(height / cell) + 2;
	const surface = new Float32Array(rows * stride);
	const velocity = new Float32Array(surface.length);
	let cursor: { x: number; y: number; time: number } | undefined;
	let last = 0;
	// Each character keeps its position and identity as waves travel through it.
	const glyphs: {
		i: number;
		x: number;
		y: number;
		symbol: string;
		alpha: number;
	}[] = [];
	for (let y = 1; y < rows - 1; y += 2) {
		for (let x = 1; x < stride - 1; x += 2) {
			const seed = hash(x, y);
			glyphs.push({
				i: y * stride + x,
				x: (x - 1 + hash(x + 31, y) * 1.6) * cell,
				y: (y - 1 + hash(x, y + 21) * 1.6) * cell,
				symbol: "·.·+·-:"[Math.floor(seed * 7)],
				alpha: 0.013 + 0.23 * seed ** 8,
			});
		}
	}
	function push(x: number, y: number, force: number) {
		// Depress the center and lift the rim to displace water locally.
		for (
			let j = Math.max(1, Math.floor(y) - 6);
			j <= Math.min(rows - 2, y + 6);
			j++
		) {
			for (
				let i = Math.max(1, Math.floor(x) - 6);
				i <= Math.min(stride - 2, x + 6);
				i++
			) {
				const d = ((i - x) ** 2 + (j - y) ** 2) / 6;
				velocity[j * stride + i] += force * (d - 1) * Math.exp(-d);
			}
		}
	}
	function disturb(event: PointerEvent, t: number) {
		const x = event.clientX / cell + 1,
			y = event.clientY / cell + 1;
		if (event.type === "pointerdown") push(x, y, 2.4);
		else if (cursor && t - cursor.time < 0.18) {
			const dx = x - cursor.x,
				dy = y - cursor.y;
			const length = Math.hypot(dx, dy);
			const steps = Math.ceil(length);
			for (let i = 1; i <= steps; i++)
				push(
					cursor.x + (dx * i) / steps,
					cursor.y + (dy * i) / steps,
					(0.24 * length) / steps,
				);
		}
		cursor = { x, y, time: t };
	}
	function advance(t: number) {
		last = Math.max(last, t - 0.1);
		while (last + 1 / 60 <= t) {
			last += 1 / 60;
			for (let y = 1; y < rows - 1; y++) {
				for (let i = y * stride + 1; i < (y + 1) * stride - 1; i++) {
					const laplacian =
						surface[i - 1] +
						surface[i + 1] +
						surface[i - stride] +
						surface[i + stride] -
						4 * surface[i];
					velocity[i] = 0.94 * velocity[i] + 0.32 * laplacian;
				}
			}
			for (let i = 0; i < surface.length; i++) surface[i] += velocity[i];
		}
	}
	function draw(ctx: CanvasRenderingContext2D, t: number) {
		advance(t);
		ctx.fillStyle = "#87cada";
		for (const { i, x, y, symbol, alpha } of glyphs) {
			const sx = surface[i + 1] - surface[i - 1],
				sy = surface[i + stride] - surface[i - stride];
			const light = 0.55 * surface[i] + 0.32 * (sx + sy);
			if (alpha + 1.85 * light < 0.025) continue;
			ctx.globalAlpha = Math.min(0.92, alpha + 1.85 * light);
			ctx.fillText(
				symbol,
				x + 1.8 * sin(i + t * 0.3) + Math.tanh(sx) * 6,
				y + Math.tanh(sy) * 6,
			);
		}
	}
	function tail(x: number, y: number) {
		push(x / cell + 1, y / cell + 1, 0.58);
	}
	return { disturb, draw, tail };
}

function lilyPads(
	ctx: CanvasRenderingContext2D,
	w: number,
	h: number,
	t: number,
	depth: number,
) {
	const size = Math.min(w * 0.067, h * 0.086, 90);
	const spacing = Math.max(3.5, size / 13);
	ctx.font = `bold ${spacing * 1.65}px monospace`;
	ctx.globalAlpha = 0.9 * depth;
	for (const [x, y, radius, angle] of [
		[0.884, 0.29, 1, 2.55],
		[0.884 - (1.4 * size) / w, 0.29 - (1.05 * size) / h, 0.56, -1.6],
		[0.884 - (size * 0.96) / w, 0.29 + (1.3 * size) / h, 0.44, 0.5],
		[0.116, 0.76, 0.89, -0.6],
		[0.116 + (1.5 * size) / w, 0.76 + (size * 0.62) / h, 0.53, 2],
	]) {
		const cx = x * w + 2 * sin(t * 0.37 + angle),
			cy = y * h + 2 * cos(t * 0.46 + angle);
		const r = radius * size;
		for (let j = -Math.ceil(r / spacing); j <= r / spacing; j++) {
			for (let i = -Math.ceil(r / spacing); i <= r / spacing; i++) {
				const u = (i * spacing) / r,
					v = (j * spacing) / r;
				const a = Math.atan2(v, u) - angle + 0.04 * sin(t * 0.4 + angle);
				const d = Math.hypot(u, v);
				const edge = 1 + 0.035 * sin(5 * a) + 0.02 * cos(9 * a);
				if (d > edge || (cos(a) > 0.955 && d > 0.09)) continue;
				ctx.clearRect(
					cx + (i - 0.5) * spacing,
					cy + (j - 0.5) * spacing,
					spacing,
					spacing,
				);
				const vein = abs(sin(5 * a)) < 0.14;
				const noise = hash(i, j);
				ctx.fillStyle =
					d > edge - 0.085
						? "#60a98b"
						: vein
							? "#538d73"
							: noise - 0.45 * v > 0.57
								? "#38816c"
								: "#215e57";
				ctx.fillText(
					"x%o*#"[Math.floor(noise * 5)],
					cx + i * spacing,
					cy + j * spacing,
				);
			}
		}
	}
}

function pond(canvas: HTMLCanvasElement, home: boolean) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	const context = ctx;
	const koi = [skin(false), skin(true)];
	let w = 0,
		h = 0;
	const lastWake = [0, 1.3];
	const desktop = matchMedia(
		"(min-width: 768px) and (hover: hover) and (pointer: fine)",
	);
	let waterSurface: ReturnType<typeof water> | undefined;
	function disturb(event: PointerEvent, t: number) {
		if (desktop.matches && event.pointerType === "mouse") {
			waterSurface?.disturb(event, t);
		}
	}
	function resize() {
		w = canvas.clientWidth;
		h = canvas.clientHeight;
		waterSurface = water(w, h);
		const scale = Math.min(devicePixelRatio, 2);
		canvas.width = w * scale;
		canvas.height = h * scale;
		context.scale(scale, scale);
	}
	function draw(t: number) {
		context.clearRect(0, 0, w, h);
		const tall = h > w;
		const length = Math.min(tall ? w * 0.72 : w * 0.39, h * 0.59, 660);
		const step = Math.max(4, Math.min(7, length / 66));
		context.font = `bold ${step * 1.64}px monospace`;
		context.textAlign = "center";
		context.textBaseline = "middle";
		waterSurface?.draw(context, t);
		const depth = !home
			? 0.16
			: 1 - 0.81 * Math.min(1, Math.max(0, window.scrollY / h) * 1.65);
		koi.forEach((pixels, index) => {
			if (!pixels) return;
			const angle = (tall ? -1.86 : -2.42) + index * PI + t * 0.117;
			const rx = w * (tall ? 0.47 : 0.36),
				ry = h * (tall ? 0.322 : 0.305);
			const cx = w / 2 + rx * cos(angle),
				cy = h / 2 + ry * sin(angle);
			const heading = Math.atan2(-ry * cos(angle), rx * sin(angle));
			const dx = cos(heading),
				dy = sin(heading);
			const size = length * (index ? 0.88 : 1);
			const bendAt = (u: number) =>
				0.34 * (u - 0.43) ** 2 +
				(0.008 + 0.085 * u ** 3) * sin(t * 2.1 - u * 6 + index);
			if (t - lastWake[index] > 0.27) {
				lastWake[index] = t;
				const bend = bendAt(0.92);
				waterSurface?.tail(
					cx + size * (0.49 * dx + bend * dy),
					cy + size * (0.49 * dy - bend * dx),
				);
			}
			// Sample a fixed text grid through the moving spine. The wave travels
			// from the head to the tail, growing stronger behind the dorsal fin.
			const radius = size * 0.75;
			for (
				let y = Math.floor((cy - radius) / step) * step;
				y < cy + radius;
				y += step
			) {
				for (
					let x = Math.floor((cx - radius) / step) * step;
					x < cx + radius;
					x += step
				) {
					const u = ((x - cx) * dx + (y - cy) * dy) / size + 0.43;
					if (u < 0 || u >= 1) continue;
					const bend = bendAt(u);
					const v = (-(x - cx) * dy + (y - cy) * dx) / size + bend;
					if (abs(v) >= 0.25) continue;
					const col = Math.floor(u * 600),
						row = Math.floor(v * 600 + 150);
					const p = (row * 600 + col) * 4;
					if (pixels[p + 3] < 76) continue;
					const noise = hash(Math.floor(col / 8), Math.floor(row / 8));
					const fin = u > 0.78 || abs(v) > 0.093;
					const symbols = fin ? "-:+/*=x" : "%#@8&$XMW+o";
					// Keep the name and links legible on narrow screens.
					const edge = Math.max(
						abs(x - w / 2) - Math.min(330, Math.max(137, w * 0.24)),
						abs(y - h / 2) - Math.min(118, 56 + w * 0.05),
					);
					context.globalAlpha = Math.min(depth, 0.12 + Math.max(0, edge) / 46);
					context.fillStyle = `rgb(${pixels[p]},${pixels[p + 1]},${pixels[p + 2]})`;
					context.fillText(symbols[Math.floor(noise * symbols.length)], x, y);
				}
			}
		});
		lilyPads(context, w, h, t, depth);
	}
	return { draw, resize, disturb };
}

export function Pond() {
	const home = useRouterState({
		select: (state) => state.location.pathname === "/",
	});
	const ref = useRef<HTMLCanvasElement>(null);
	const [paused, setPaused] = useState(false);
	const [visible, setVisible] = useState(false);
	const elapsed = useRef(0);
	useEffect(() => {
		const media = matchMedia("(prefers-reduced-motion: reduce)");
		const update = () => setPaused(media.matches);
		update();
		media.addEventListener("change", update);
		const observer = new IntersectionObserver(([entry]) =>
			setVisible(entry.isIntersecting),
		);
		if (ref.current) observer.observe(ref.current);
		return () => {
			observer.disconnect();
			media.removeEventListener("change", update);
		};
	}, []);
	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const renderer = pond(canvas, home);
		if (!renderer) return;
		const { draw, resize } = renderer;
		const observer = new ResizeObserver(() => {
			resize();
			draw(elapsed.current);
		});
		observer.observe(canvas);
		let frame = 0,
			last = performance.now();
		function animate(now: number) {
			if (now - last >= 1000 / 30 - 1) {
				elapsed.current += Math.min(now - last, 100) / 1000;
				last = now;
				draw(elapsed.current);
			}
			frame = requestAnimationFrame(animate);
		}
		const onPointer = (event: PointerEvent) =>
			renderer.disturb(event, elapsed.current);
		const redraw = () => draw(elapsed.current);
		if (visible && !paused) {
			window.addEventListener("pointermove", onPointer);
			window.addEventListener("pointerdown", onPointer);
			frame = requestAnimationFrame(animate);
		} else window.addEventListener("scroll", redraw, { passive: true });
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			window.removeEventListener("pointermove", onPointer);
			window.removeEventListener("pointerdown", onPointer);
			window.removeEventListener("scroll", redraw);
		};
	}, [paused, visible, home]);
	return (
		<>
			<canvas
				className="fixed inset-0 -z-10 h-full w-full pointer-events-none"
				aria-label="Two koi swimming in a pond of colored text"
				ref={ref}
			/>
			<button
				type="button"
				className="pond-toggle fixed z-10 right-1 bottom-1 sm:right-[2vw] sm:bottom-5 p-3 text-[#acc5ce]"
				onClick={() => setPaused(!paused)}
				aria-label={paused ? "Play animation" : "Pause animation"}
			>
				{paused ? <Play /> : <Pause />}
			</button>
		</>
	);
}
