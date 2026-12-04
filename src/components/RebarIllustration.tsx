import type { RebarScene } from "@/lib/samples";

type Props = {
  scene: RebarScene;
  className?: string;
  /** Indeks jarak sengkang yang diberi tanda ukur. */
  annotateIndex?: number;
  showCard?: boolean;
  title?: string;
};

const K = 4.2; // piksel per cm
const COL = 15; // lebar kolom (cm)
const MARGIN = 9; // jarak dari sengkang terluar ke tepi (cm)
const DX = 13; // geser perspektif
const DY = 9;

/**
 * Gambar ilustrasi rangkaian besi kolom dengan kartu ukur.
 * Dihasilkan dari data, jadi contoh dan ilustrasi selalu konsisten.
 */
export function RebarIllustration({
  scene,
  className = "",
  annotateIndex,
  showCard = true,
  title = "Ilustrasi tulangan kolom",
}: Props) {
  const totalCm = scene.spacings.reduce((a, b) => a + b, 0) + MARGIN * 2;
  const height = totalCm * K;
  const x0 = showCard ? 64 : 22;
  const x1 = x0 + COL * K;
  const top = 18;
  const bottom = top + height;
  const width = x1 + DX + 52;
  const viewH = bottom + 30;

  // Posisi sengkang dari bawah ke atas.
  const ys: number[] = [];
  let acc = MARGIN;
  ys.push(bottom - acc * K);
  for (const s of scene.spacings) {
    acc += s;
    ys.push(bottom - acc * K);
  }

  const steel = "#3a4352";
  const steelBack = "#a3acb9";
  const tie = "#5b6573";

  const cardTop = bottom - (MARGIN + 6) * K - 10 * K;

  return (
    <svg
      viewBox={`0 0 ${width} ${viewH}`}
      className={className}
      role="img"
      aria-label={title}
    >
      {/* Sloof di bawah */}
      <rect x={x0 - 22} y={bottom} width={COL * K + DX + 44} height={22} rx={3} fill="#c4cad2" />
      <rect x={x0 - 22} y={bottom} width={COL * K + DX + 44} height={5} fill="#dce0e5" />

      {/* Besi belakang */}
      {[x0 + DX, x1 + DX].map((x) => (
        <line
          key={`b${x}`}
          x1={x}
          y1={top - DY}
          x2={x}
          y2={bottom - DY + 4}
          stroke={steelBack}
          strokeWidth={scene.barThickness}
          strokeLinecap="round"
        />
      ))}

      {/* Sengkang */}
      {ys.map((y, i) => (
        <g key={`s${i}`}>
          <path
            d={`M${x0} ${y} L${x0 + DX} ${y - DY} L${x1 + DX} ${y - DY} L${x1} ${y}`}
            fill="none"
            stroke={steelBack}
            strokeWidth={scene.stirrupThickness}
            strokeLinejoin="round"
          />
          <line
            x1={x0}
            y1={y}
            x2={x1}
            y2={y}
            stroke={tie}
            strokeWidth={scene.stirrupThickness}
            strokeLinecap="round"
          />
          {scene.hook === "135" ? (
            <path
              d={`M${x0 + 1} ${y} l${5.5 * K * 0.72} ${5.5 * K * 0.5}`}
              stroke={tie}
              strokeWidth={scene.stirrupThickness}
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d={`M${x0} ${y} l${-4.5 * K} 0`}
              stroke={tie}
              strokeWidth={scene.stirrupThickness}
              strokeLinecap="round"
              fill="none"
            />
          )}
        </g>
      ))}

      {/* Besi depan */}
      {[x0, x1].map((x) => (
        <g key={`f${x}`}>
          <line
            x1={x}
            y1={top}
            x2={x}
            y2={bottom + 4}
            stroke={steel}
            strokeWidth={scene.barThickness}
            strokeLinecap="round"
          />
          <line
            x1={x - scene.barThickness * 0.22}
            y1={top + 2}
            x2={x - scene.barThickness * 0.22}
            y2={bottom}
            stroke="#ffffff"
            strokeOpacity={0.35}
            strokeWidth={1}
          />
        </g>
      ))}

      {/* Sambungan */}
      {scene.lap && (
        <g>
          <line
            x1={x1 + scene.barThickness + 1.5}
            y1={bottom - scene.lap.fromCm * K}
            x2={x1 + scene.barThickness + 1.5}
            y2={bottom - (scene.lap.fromCm + scene.lap.lengthCm) * K}
            stroke={steel}
            strokeWidth={scene.barThickness}
            strokeLinecap="round"
          />
          <path
            d={`M${x1 + DX + 14} ${bottom - scene.lap.fromCm * K} h6 V${bottom - (scene.lap.fromCm + scene.lap.lengthCm) * K} h-6`}
            fill="none"
            stroke="#d30001"
            strokeWidth={1.6}
          />
          <text
            x={x1 + DX + 24}
            y={bottom - (scene.lap.fromCm + scene.lap.lengthCm / 2) * K}
            fontSize={10}
            fontWeight={700}
            fill="#b00001"
            dominantBaseline="middle"
          >
            {scene.lap.lengthCm} cm
          </text>
        </g>
      )}

      {/* Tanda ukur jarak sengkang */}
      {annotateIndex !== undefined && ys[annotateIndex + 1] !== undefined && (
        <g>
          <path
            d={`M${x1 + DX + 6} ${ys[annotateIndex]} h6 V${ys[annotateIndex + 1]} h-6`}
            fill="none"
            stroke="#d30001"
            strokeWidth={1.6}
          />
          <text
            x={x1 + DX + 16}
            y={(ys[annotateIndex]! + ys[annotateIndex + 1]!) / 2}
            fontSize={10}
            fontWeight={700}
            fill="#b00001"
            dominantBaseline="middle"
          >
            {scene.spacings[annotateIndex]} cm
          </text>
        </g>
      )}

      {/* Kartu ukur 10 cm */}
      {showCard && (
        <g>
          <rect
            x={14}
            y={cardTop - 6}
            width={3 * K + 12}
            height={10 * K + 12}
            rx={3}
            fill="#ffffff"
            stroke="#0e1a2b"
            strokeWidth={1}
          />
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={`c${i}`}>
              <rect
                x={20}
                y={cardTop + i * K}
                width={1.5 * K}
                height={K}
                fill={i % 2 === 0 ? "#0e1a2b" : "#ffffff"}
              />
              <rect
                x={20 + 1.5 * K}
                y={cardTop + i * K}
                width={1.5 * K}
                height={K}
                fill={i % 2 === 0 ? "#ffffff" : "#0e1a2b"}
              />
            </g>
          ))}
          <rect x={20} y={cardTop} width={3 * K} height={10 * K} fill="none" stroke="#0e1a2b" strokeWidth={0.8} />
          <text x={14 + (3 * K + 12) / 2} y={cardTop + 10 * K + 18} fontSize={8} fontWeight={700} fill="#5b6573" textAnchor="middle">
            10 cm
          </text>
        </g>
      )}
    </svg>
  );
}
