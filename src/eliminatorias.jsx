// Eliminatorias.jsx
import { useMemo, useState, useEffect } from "react";
import banderas from "./banderas";

export default function Eliminatorias({ resultados = {}, terceros = [], onWinnersChange = () => {} }) {
  const [winners, setWinners] = useState({});

  const getTeam = (grupo, pos) => resultados?.[grupo]?.[pos] || null;

  const tercerosAsignados = useMemo(() => {
    const pool = Array.from(new Set(terceros || []));
    const asignados = {};

    const assign = (key, possible) => {
      for (let letra of possible) {
        const team = getTeam(`Grupo ${letra}`, 2);
        if (team && pool.includes(team)) {
          const idx = pool.indexOf(team);
          if (idx !== -1) pool.splice(idx, 1);
          asignados[key] = team;
          return;
        }
      }
      if (pool.length > 0) asignados[key] = pool.shift();
    };

    assign("3A/B/C/D/F", ["A","B","C","D","F"]);
    assign("3C/D/F/G/H", ["C","D","F","G","H"]);
    assign("3C/E/F/H/I", ["C","E","F","H","I"]);
    assign("3E/H/I/J/K", ["E","H","I","J","K"]);
    assign("3B/E/F/I/J", ["B","E","F","I","J"]);
    assign("3A/E/H/I/J", ["A","E","H","I","J"]);
    assign("3E/F/G/I/J", ["E","F","G","I","J"]);
    assign("3D/E/I/J/L", ["D","E","I","J","L"]);

    return asignados;
  }, [resultados, terceros]);

  const resolve = (code) => {
    if (!code) return "Por definir";
    if (typeof code === "string" && (code.startsWith("1") || code.startsWith("2"))) {
      const grupo = `Grupo ${code[1]}`;
      const pos = code[0] === "1" ? 0 : 1;
      return getTeam(grupo, pos) || "Por definir";
    }
    return tercerosAsignados[code] || "Por definir";
  };

  const pickWinner = (matchId, team) => {
    if (!team || team === "Por definir") return;
    setWinners(prev => {
      const next = { ...prev, [matchId]: team };
      return next;
    });
  };

  // Notificar cambios de winners a App
  useEffect(() => {
    onWinnersChange(winners);
  }, [winners, onWinnersChange]);

  const r64 = [
    { id: 73, a: "2A", b: "2B" }, { id: 74, a: "1E", b: "3A/B/C/D/F" },
    { id: 75, a: "1F", b: "2C" }, { id: 76, a: "1E", b: "2F" },
    { id: 77, a: "1I", b: "3C/D/F/G/H" }, { id: 78, a: "2E", b: "2I" },
    { id: 79, a: "1A", b: "3C/E/F/H/I" }, { id: 80, a: "1L", b: "3E/H/I/J/K" },
    { id: 81, a: "1D", b: "3B/E/F/I/J" }, { id: 82, a: "1G", b: "3A/E/H/I/J" },
    { id: 83, a: "2K", b: "2L" }, { id: 84, a: "1H", b: "2J" },
    { id: 85, a: "1B", b: "3E/F/G/I/J" }, { id: 86, a: "1J", b: "2H" },
    { id: 87, a: "1K", b: "3D/E/I/J/L" }, { id: 88, a: "2D", b: "2G" }
  ];

  const r16 = [
    { id: 89, a: 74, b: 77 }, { id: 90, a: 73, b: 75 },
    { id: 91, a: 76, b: 78 }, { id: 92, a: 79, b: 80 },
    { id: 93, a: 83, b: 84 }, { id: 94, a: 81, b: 82 },
    { id: 95, a: 86, b: 88 }, { id: 96, a: 85, b: 87 }
  ];

  const r8 = [
    { id: 97, a: 89, b: 90 }, { id: 98, a: 93, b: 94 },
    { id: 99, a: 91, b: 92 }, { id: 100, a: 95, b: 96 }
  ];

  const r4 = [
    { id: 101, a: 97, b: 98 },
    { id: 102, a: 99, b: 100 }
  ];

  // Construir lista de 16 equipos a partir de primeros/segundos y terceros, dedupe
  const equipos16 = useMemo(() => {
    try {
      const primerosSegundos = Object.values(resultados || {})
        .map((arr) => [arr?.[0], arr?.[1]])
        .flat()
        .filter(Boolean);

      const combined = [...primerosSegundos, ...terceros];
      const unique = combined.filter((v, i, a) => v && a.indexOf(v) === i);
      if (unique.length < 16) return null;
      return unique.slice(0, 16);
    } catch {
      return null;
    }
  }, [resultados, terceros]);

  const [octavos, setOctavos] = useState(null);
  useEffect(() => {
    if (!octavos && equipos16) {
      const pairs = [];
      for (let i = 0; i < 16; i += 2) pairs.push([equipos16[i], equipos16[i + 1]]);
      setOctavos(pairs);
    }
  }, [equipos16, octavos]);

  const teamFrom = (slot) => {
    if (slot == null) return null;
    return typeof slot === "number" ? (winners[slot] || null) : resolve(slot);
  };

  const semi1Winner = winners[101] || null;
  const semi2Winner = winners[102] || null;

  const semi1A = teamFrom(r4[0].a);
  const semi1B = teamFrom(r4[0].b);
  const semi2A = teamFrom(r4[1].a);
  const semi2B = teamFrom(r4[1].b);

  const semi1Loser = semi1Winner ? (semi1Winner === semi1A ? semi1B : semi1A) : null;
  const semi2Loser = semi2Winner ? (semi2Winner === semi2A ? semi2B : semi2A) : null;

  const countInRange = (min, max) =>
    Object.keys(winners).filter(k => {
      const n = parseInt(k, 10);
      return !isNaN(n) && n >= min && n <= max;
    }).length;

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <h1 style={styles.title}>🏆 BRACKET MUNDIAL 2026</h1>

      <Round title="🟢 Dieciseisavos de Final" matches={r64} resolve={resolve} winners={winners} pickWinner={pickWinner} />

      {countInRange(73, 88) === 16 && (
        <Round title="🔵 Octavos de Final" matches={r16} resolve={resolve} winners={winners} pickWinner={pickWinner} />
      )}

      {countInRange(89, 96) === 8 && (
        <Round title="🟡 Cuartos de Final" matches={r8} resolve={resolve} winners={winners} pickWinner={pickWinner} />
      )}

      {countInRange(97, 100) === 4 && (
        <Round title="🔴 Semifinales" matches={r4} resolve={resolve} winners={winners} pickWinner={pickWinner} />
      )}

      {semi1Winner && semi2Winner && semi1Loser && semi2Loser && (
        <>
          <h2 style={styles.sectionTitle}>🥉 Partido por el 3er y 4º Puesto</h2>
          <Match a={semi1Loser} b={semi2Loser} onPick={(t) => pickWinner("third", t)} winner={winners["third"]} />

          <h2 style={styles.sectionTitle}>🏆 FINAL</h2>
          <Match a={semi1Winner} b={semi2Winner} onPick={(t) => pickWinner("champion", t)} winner={winners["champion"]} isFinal={true} />

          <h1 style={styles.champion}>🏆 CAMPEÓN: <span style={{ color: "#fcd34d" }}>{winners["champion"] || "Por definir"}</span></h1>
        </>
      )}
    </div>
  );
}

function Round({ title, matches, resolve, winners, pickWinner }) {
  return (
    <>
      <h2 style={styles.sectionTitle}>{title}</h2>
      <div style={styles.round}>
        {matches.map((m) => {
          const a = typeof m.a === "number" ? winners[m.a] : resolve(m.a);
          const b = typeof m.b === "number" ? winners[m.b] : resolve(m.b);
          return (
            <Match key={m.id} a={a} b={b} onPick={(team) => pickWinner(m.id, team)} winner={winners[m.id]} />
          );
        })}
      </div>
    </>
  );
}

function Match({ a, b, onPick, winner, isFinal = false }) {
  if (!a || !b) return null;
  return (
    <div style={styles.match}>
      <div onClick={() => onPick(a)} style={{ ...styles.team, backgroundColor: winner === a ? (isFinal ? "#fcd34d" : "#22c55e") : "#0f1720", border: winner === a ? "3px solid #f59e0b" : "none" }}>
        <img src={banderas[a]} style={styles.flag} alt={a} />
        {a}
      </div>
      <div style={styles.vs}>VS</div>
      <div onClick={() => onPick(b)} style={{ ...styles.team, backgroundColor: winner === b ? (isFinal ? "#fcd34d" : "#22c55e") : "#0f1720", border: winner === b ? "3px solid #f59e0b" : "none" }}>
        <img src={banderas[b]} style={styles.flag} alt={b} />
        {b}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", color: "white", padding: "20px 10px", position: "relative" },
  bg: {
    position: "fixed",
    inset: 0,
    backgroundImage: "url('bg.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    filter: "blur(6px) brightness(0.35)",
    zIndex: -1,
  },
  title: { textAlign: "center", fontSize: "3.2rem", marginBottom: "10px", textShadow: "0 4px 20px rgba(0,0,0,0.9)" },
  sectionTitle: { textAlign: "center", margin: "35px 0 20px", fontSize: "2.1rem", textShadow: "0 3px 10px black" },
  round: { maxWidth: 900, margin: "0 auto" },
  match: { display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18, flexWrap: "wrap" },
  team: { flex: 1, maxWidth: 420, padding: "18px 12px", margin: "0 10px", borderRadius: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 14, fontSize: "1.15rem", fontWeight: "bold", boxShadow: "0 4px 12px rgba(0,0,0,0.5)" },
  flag: { width: 68, height: 46, objectFit: "cover", borderRadius: 6 },
  vs: { fontSize: "1.7rem", fontWeight: "bold", padding: "0 20px" },
  champion: { textAlign: "center", fontSize: "2.8rem", marginTop: 40, textShadow: "0 4px 15px black" }
};