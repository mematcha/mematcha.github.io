import { useEffect, useRef } from "react";

const SHADES = ".,-~:;=!*#$@";
const COLS = 42;
const ROWS = 34;

function frame(angleA: number, angleB: number): string {
  const output = new Array<string>(COLS * ROWS).fill(" ");
  const depth = new Array<number>(COLS * ROWS).fill(0);
  const sinA = Math.sin(angleA);
  const cosA = Math.cos(angleA);
  const sinB = Math.sin(angleB);
  const cosB = Math.cos(angleB);

  for (let theta = 0; theta < 6.28; theta += 0.07) {
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    for (let phi = 0; phi < 6.28; phi += 0.02) {
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      const ring = cosTheta + 2;
      const inverse = 1 / (sinPhi * ring * sinA + sinTheta * cosA + 5);
      const tilt = sinPhi * ring * cosA - sinTheta * sinA;
      const column = Math.floor(COLS / 2 + 28 * inverse * (cosPhi * ring * cosB - tilt * sinB));
      const row = Math.floor(ROWS / 2 + 20 * inverse * (cosPhi * ring * sinB + tilt * cosB));
      const light = Math.floor(
        8 *
          ((sinTheta * sinA - sinPhi * cosTheta * cosA) * cosB -
            sinPhi * cosTheta * sinA -
            sinTheta * cosA -
            cosPhi * cosTheta * sinB),
      );
      const index = column + row * COLS;
      if (row >= 0 && row < ROWS && column >= 0 && column < COLS && inverse > depth[index]) {
        depth[index] = inverse;
        output[index] = SHADES[Math.max(0, Math.min(SHADES.length - 1, light))];
      }
    }
  }

  let text = "";
  for (let row = 0; row < ROWS; row += 1) {
    text += output.slice(row * COLS, (row + 1) * COLS).join("") + "\n";
  }
  return text;
}

export function AsciiDonut() {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angleA = 0.4;
    let angleB = 0.6;
    let frameId = 0;

    const draw = () => {
      node.textContent = frame(angleA, angleB);
      if (reduced) return;
      angleA += 0.03;
      angleB += 0.015;
      frameId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <pre
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-[calc(50%+1.25rem)] right-14 hidden max-h-[calc(100%-2rem)] -translate-y-1/2 font-mono text-[13px] leading-[1.05] whitespace-pre text-accent xl:block"
    />
  );
}
