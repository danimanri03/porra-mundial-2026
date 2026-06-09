// src/App.jsx
import React, { useEffect, useMemo, useState } from "react";
import { grupos } from "./grupos";
import banderas from "./banderas";
import Eliminatorias from "./eliminatorias";
import Predicciones from "./Predicciones";
import bg from "./assets/bg.jpg"; // imagen que moviste a src/assets

export default function App() {
  // --- Forzar fondo usando la imagen importada (funciona en dev y build)
  useEffect(() => {
    const prevBg = document.body.style.backgroundImage;
    const prevSize = document.body.style.backgroundSize;
    const prevPos = document.body.style.backgroundPosition;
    const prevRepeat = document.body.style.backgroundRepeat;
    const prevAttachment = document.body.style.backgroundAttachment;
    const prevColor = document.body.style.backgroundColor;

    document.body.style.backgroundImage = `url(${bg})`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundRepeat = "no-repeat";
    document.body.style.backgroundAttachment = "fixed";
    document.body.style.backgroundColor = "#000"; // fallback

    return () => {
      document.body.style.backgroundImage = prevBg;
      document.body.style.backgroundSize = prevSize;
      document.body.style.backgroundPosition = prevPos;
      document.body.style.backgroundRepeat = prevRepeat;
      document.body.style.backgroundAttachment = prevAttachment;
      document.body.style.backgroundColor = prevColor;
    };
  }, []);

  const [paso, setPaso] = useState(1);
  const [grupoActual, setGrupoActual] = useState(0);
  const [resultados, setResultados] = useState({});
  const [mejoresTerceros, setMejoresTerceros] = useState([]);
  const [predicciones, setPredicciones] = useState({});
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [elimWinners, setElimWinners] = useState({});
  const [summaryText, setSummaryText] = useState("");
  const [showSummary, setShowSummary] = useState(false);

  const grupo = grupos[grupoActual];

  // --- Fase de grupos
  const seleccionar = (equipo) => {
    setResultados((prev) => {
      const actual = prev[grupo.nombre] || [];
      if (actual.includes(equipo) || actual.length >= 4) return prev;
      return { ...prev, [grupo.nombre]: [...actual, equipo] };
    });
  };

  const resetGrupo = () => {
    setResultados((prev) => {
      const copy = { ...prev };
      delete copy[grupo.nombre];
      return copy;
    });
  };

  const siguienteGrupo = () => {
    if (!resultados[grupo.nombre] || resultados[grupo.nombre].length !== 4) {
      return alert("Debes seleccionar los 4 equipos en orden antes de continuar.");
    }
    if (grupoActual < grupos.length - 1) setGrupoActual((g) => g + 1);
    else setPaso(3);
  };

  // --- Mejores terceros
  const tercerosDisponibles = Object.values(resultados).map((g) => g?.[2]).filter(Boolean);

  const toggleTercero = (eq) => {
    setMejoresTerceros((prev) => {
      if (prev.includes(eq)) return prev.filter((e) => e !== eq);
      if (prev.length >= 8) return prev;
      return [...prev, eq];
    });
  };

  // --- Eliminatorias: recibe winners desde Eliminatorias.jsx
  const handleWinnersChange = (winners) => {
    setElimWinners(winners);
  };

  const eliminatoriasCompletas = () => {
    const numericWins = Object.keys(elimWinners)
      .filter((k) => !isNaN(parseInt(k, 10)))
      .map((k) => parseInt(k, 10));
    const has16 = numericWins.filter((n) => n >= 73 && n <= 88).length === 16;
    const has8 = numericWins.filter((n) => n >= 89 && n <= 96).length === 8;
    const has4 = numericWins.filter((n) => n >= 97 && n <= 100).length === 4;
    const has2 = numericWins.filter((n) => n >= 101 && n <= 102).length === 2;
    const hasFinals = !!elimWinners["champion"] && !!elimWinners["third"];
    return has16 && has8 && has4 && has2 && hasFinals;
  };

  // --- Construir texto resumen (bien formateado)
  const buildSummaryText = () => {
    const lines = [];
    lines.push(`📋 Porra Mundial 2026 — ${new Date().toLocaleString()}`);
    lines.push(`Participante: ${nombre.trim()} ${apellidos.trim()}`);
    lines.push("");
    lines.push("🏟️ Fase de grupos (orden por grupo):");
    grupos.forEach((g) => {
      const arr = resultados[g.nombre] || [];
      lines.push(`- ${g.nombre}: ${arr.length ? arr.join(" > ") : "No definido"}`);
    });
    lines.push("");
    lines.push("🥉 Mejores terceros (8):");
    lines.push(mejoresTerceros.length ? `- ${mejoresTerceros.join(", ")}` : "- No definidos");
    lines.push("");
    lines.push("🔁 Eliminatorias (ganadores seleccionados):");
    const numericKeys = Object.keys(elimWinners)
      .filter((k) => !isNaN(parseInt(k, 10)))
      .map((k) => parseInt(k, 10))
      .sort((a, b) => a - b);
    if (numericKeys.length) {
      numericKeys.forEach((k) => {
        lines.push(`- Match ${k}: ${elimWinners[k]}`);
      });
    } else {
      lines.push("- No hay resultados de eliminatorias seleccionados");
    }
    if (elimWinners["champion"]) lines.push(`🏆 Campeón (predicción): ${elimWinners["champion"]}`);
    if (elimWinners["third"]) lines.push(`🥉 Tercer puesto (predicción): ${elimWinners["third"]}`);
    lines.push("");
    lines.push("⭐ Predicciones finales (jugadores / equipos):");
    if (Object.keys(predicciones || {}).length === 0) {
      lines.push("- No hay predicciones finales");
    } else {
      Object.entries(predicciones).forEach(([k, v]) => {
        lines.push(`- ${k}: ${v}`);
      });
    }
    lines.push("");
    lines.push("¡Buena suerte! ⚽️");
    return lines.join("\n");
  };

  // --- Copiar al portapapeles
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Texto copiado al portapapeles. Ya puedes pegarlo en WhatsApp u otra app.");
    } catch (err) {
      console.error("Error copiando al portapapeles:", err);
      alert("No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.");
    }
  };

  // --- Abrir WhatsApp con el texto
  const shareViaWhatsApp = (text) => {
    const encoded = encodeURIComponent(text);
    const url = `https://wa.me/?text=${encoded}`;
    window.open(url, "_blank");
  };

  // --- Finalizar: validar, construir texto, mostrar y reiniciar porra para siguiente usuario
  const finalizeAndShowSummary = () => {
    if (!nombre.trim() || !apellidos.trim()) return alert("Introduce nombre y apellidos antes de guardar.");
    for (const g of grupos) {
      if (!resultados[g.nombre] || resultados[g.nombre].length !== 4) {
        setPaso(2);
        return alert(`Completa el ${g.nombre} antes de continuar.`);
      }
    }
    if (mejoresTerceros.length !== 8) {
      setPaso(3);
      return alert("Selecciona los 8 mejores terceros antes de continuar.");
    }
    if (!eliminatoriasCompletas()) {
      setPaso(4);
      return alert("Completa todas las eliminatorias (selecciona ganadores) antes de continuar.");
    }

    const text = buildSummaryText();
    setSummaryText(text);
    setShowSummary(true);

    // Reiniciar porra para el siguiente usuario (mantener summary visible)
    setPaso(1);
    setGrupoActual(0);
    setResultados({});
    setMejoresTerceros([]);
    setPredicciones({});
    setNombre("");
    setApellidos("");
    setElimWinners({});
  };

  return (
    <div className="app-root" style={styles.page}>
      <h1 style={styles.title}>🏆 Porra Mundial 2026</h1>

      <div style={{ maxWidth: 1000, margin: "0 auto 18px", display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={() => setPaso(1)} style={styles.headerBtn}>1. Identidad</button>
        <button onClick={() => setPaso(2)} style={styles.headerBtn}>2. Fase de Grupos</button>
        <button onClick={() => setPaso(3)} style={styles.headerBtn}>3. Mejores Terceros</button>
        <button onClick={() => setPaso(4)} style={styles.headerBtn}>4. Eliminatorias</button>
        <button onClick={() => setPaso(5)} style={styles.headerBtn}>5. Preguntas Finales</button>
        <button onClick={() => setPaso(6)} style={styles.headerBtn}>6. Resumen</button>
      </div>

      {/* PASOS */}
      {paso === 1 && (
        <div style={styles.card}>
          <h2>1. Identifícate</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 220px" }}>
              <label style={styles.smallLabel}>Nombre</label>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} style={styles.smallInput} placeholder="Tu nombre" />
            </div>
            <div style={{ flex: "1 1 220px" }}>
              <label style={styles.smallLabel}>Apellidos</label>
              <input value={apellidos} onChange={(e) => setApellidos(e.target.value)} style={styles.smallInput} placeholder="Tus apellidos" />
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <button onClick={() => {
              if (!nombre.trim() || !apellidos.trim()) return alert("Introduce nombre y apellidos para continuar.");
              setPaso(2);
            }} style={styles.btnPrimary}>Continuar a Fase de Grupos →</button>
          </div>
        </div>
      )}

      {paso === 2 && grupo && (
        <div style={styles.card}>
          <h2>{grupo.nombre} - Predice el orden</h2>
          <p style={{ textAlign: "center", marginBottom: 15 }}>Haz clic en los equipos en el orden (1º → 4º)</p>
          <div style={styles.grid}>
            {grupo.equipos.map((eq) => {
              const orden = resultados[grupo.nombre] || [];
              const index = orden.indexOf(eq);
              return (
                <div key={eq} onClick={() => seleccionar(eq)} style={{ ...styles.box, background: index !== -1 ? posColor(index) : "#07311a", border: index !== -1 ? "2px solid #fff" : "1px solid #2b6b2b" }}>
                  <img src={banderas[eq]} style={styles.flag} alt={eq} />
                  <div>{eq}</div>
                  {index !== -1 && <div style={styles.badge}>{index + 1}</div>}
                </div>
              );
            })}
          </div>

          <div style={styles.buttons}>
            <button onClick={resetGrupo} style={styles.btnSecondary}>🔄 Reset Grupo</button>
            <div>
              <button onClick={() => setPaso(1)} style={styles.btnSecondary}>← Volver</button>
              <button
                disabled={!resultados[grupo.nombre] || resultados[grupo.nombre].length !== 4}
                onClick={siguienteGrupo}
                style={{ ...styles.btnNextBig, marginLeft: 8 }}
              >
                {grupoActual < grupos.length - 1 ? "Siguiente Grupo" : "Ir a Mejores Terceros"}
              </button>
            </div>
          </div>
        </div>
      )}

      {paso === 3 && (
        <div style={styles.card}>
          <h2>3. Selecciona los 8 Mejores Terceros</h2>
          <p>{mejoresTerceros.length}/8</p>
          <div style={styles.thirdGrid}>
            {tercerosDisponibles.map((eq) => (
              <div key={eq} onClick={() => toggleTercero(eq)} style={{ ...styles.thirdBox, background: mejoresTerceros.includes(eq) ? "#fcd34d" : "#0b3a1f" }}>
                <img src={banderas[eq]} style={styles.flagSmall} alt={eq} />
                <div>{eq}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>
            <button onClick={() => setPaso(2)} style={styles.btnSecondary}>← Volver a Grupos</button>
            <button disabled={mejoresTerceros.length !== 8} onClick={() => setPaso(4)} style={{ marginLeft: 8 }}>Ir a Eliminatorias</button>
          </div>
        </div>
      )}

      {paso === 4 && (
        <div style={{ maxWidth: 1100, margin: "20px auto" }}>
          <h2 style={{ textAlign: "center", marginBottom: 12 }}>4. Eliminatorias</h2>
          <Eliminatorias resultados={resultados} terceros={mejoresTerceros} onWinnersChange={handleWinnersChange} />
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}>
            <button onClick={() => setPaso(3)} style={styles.btnSecondary}>← Volver a Terceros</button>
            <button onClick={() => {
              if (!eliminatoriasCompletas()) return alert("Debes seleccionar todos los ganadores de las eliminatorias antes de continuar.");
              setPaso(5);
            }} style={styles.btnPrimary}>Siguiente: Preguntas Finales →</button>
          </div>
        </div>
      )}

      {paso === 5 && (
        <Predicciones initial={predicciones} onSave={(data) => { setPredicciones(data); setPaso(6); }} onBack={() => setPaso(4)} />
      )}

      {paso === 6 && (
        <div style={styles.card}>
          <h2>Resumen de tu predicción</h2>
          <p><strong>{nombre} {apellidos}</strong> — {new Date().toLocaleString()}</p>

          <div style={{ marginTop: 12 }}>
            <h3>Fase de grupos</h3>
            <div>{grupos.map(g => <div key={g.nombre}><strong>{g.nombre}:</strong> {(resultados[g.nombre] || []).join(" > ") || "—"}</div>)}</div>

            <h3 style={{ marginTop: 12 }}>Mejores terceros</h3>
            <div>{(mejoresTerceros || []).join(", ") || "—"}</div>

            <h3 style={{ marginTop: 12 }}>Predicciones finales</h3>
            <div>{Object.entries(predicciones || {}).length === 0 ? "—" : <ul>{Object.entries(predicciones).map(([k,v]) => <li key={k}><strong>{k}:</strong> {v}</li>)}</ul>}</div>
          </div>

          <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
            <button onClick={() => setPaso(5)} style={styles.btnSecondary}>← Editar</button>
            <button onClick={finalizeAndShowSummary} style={styles.btnPrimary}>Generar texto y compartir →</button>
          </div>

          <p style={{ marginTop: 12, opacity: 0.9 }}>
            Al generar el texto podrás copiarlo y compartirlo por WhatsApp o cualquier otra app.
          </p>
        </div>
      )}

      {/* Modal / panel con el texto resumen listo para copiar/compartir */}
      {showSummary && (
        <div style={styles.summaryOverlay}>
          <div style={styles.summaryCard}>
            <h3 style={{ marginTop: 0 }}>Tu texto listo para compartir</h3>
            <textarea readOnly value={summaryText} style={styles.summaryTextarea} />
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={() => copyToClipboard(summaryText)} style={styles.btnPrimary}>Copiar al portapapeles</button>
              <button onClick={() => shareViaWhatsApp(summaryText)} style={styles.btnSecondary}>Abrir WhatsApp</button>
              <button onClick={() => { setShowSummary(false); setSummaryText(""); }} style={styles.btnDanger}>Cerrar</button>
            </div>
            <p style={{ marginTop: 10, opacity: 0.85 }}>Si quieres, pega el texto en un chat o guárdalo en tus notas.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* Helpers y estilos */
function posColor(index) {
  if (index === 0 || index === 1) return "rgba(16,185,129,0.95)";
  if (index === 2) return "rgba(250,204,21,0.95)";
  return "rgba(239,68,68,0.85)";
}

const styles = {
  page: { minHeight: "100vh", color: "white", padding: 20, position: "relative", fontFamily: "Inter, system-ui, Arial" },
  title: { textAlign: "center", marginBottom: 10, fontSize: "2.6rem", color: "#f8fafc", textShadow: "0 6px 20px rgba(0,0,0,0.8)" },
  headerBtn: { background: "rgba(6,95,70,0.95)", color: "#fef3c7", padding: "8px 12px", borderRadius: 8, border: "1px solid rgba(249,115,22,0.15)", cursor: "pointer" },
  card: { maxWidth: 1000, margin: "auto", background: "linear-gradient(180deg, rgba(2,6,23,0.6), rgba(2,6,23,0.75))", padding: 25, borderRadius: 16, border: "1px solid rgba(34,197,94,0.12)" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  box: { padding: 16, borderRadius: 12, cursor: "pointer", textAlign: "center", position: "relative" },
  flag: { width: 80, height: 55, objectFit: "cover", borderRadius: 4, marginBottom: 8 },
  badge: { position: "absolute", top: 8, right: 8, background: "#052e1f", color: "#fef3c7", padding: "2px 10px", borderRadius: 999, fontSize: "0.9rem" },
  buttons: { display: "flex", justifyContent: "space-between", marginTop: 20 },
  btnNextBig: { background: "#f59e0b", color: "#071022", padding: "14px 22px", borderRadius: 10, border: "none", fontSize: "1.05rem", cursor: "pointer" },
  btnPrimary: { background: "#16a34a", color: "#071022", padding: "10px 14px", borderRadius: 8, border: "none", cursor: "pointer" },
  btnSecondary: { background: "#0b3a1f", color: "white", padding: "10px 14px", borderRadius: 8, border: "1px solid #2b6b2b", cursor: "pointer" },
  btnDanger: { background: "#ef4444", color: "white", padding: "10px 14px", borderRadius: 8, border: "none", cursor: "pointer" },
  thirdGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 },
  thirdBox: { padding: 12, borderRadius: 10, textAlign: "center", cursor: "pointer" },
  flagSmall: { width: 50, height: 35, objectFit: "cover", borderRadius: 4 },
  smallLabel: { display: "block", fontSize: 12, marginBottom: 6, opacity: 0.9 },
  smallInput: { padding: "8px 10px", borderRadius: 8, border: "1px solid #2b6b2b", background: "#07220f", color: "white", width: "220px" },

  /* Summary overlay */
  summaryOverlay: {
    position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(0,0,0,0.55)", zIndex: 60, padding: 20
  },
  summaryCard: {
    width: "min(980px, 96%)", background: "#071022", padding: 18, borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)"
  },
  summaryTextarea: {
    width: "100%", minHeight: 260, background: "#021018", color: "#e6f4ea", padding: 12, borderRadius: 8, border: "1px solid #123a2a", fontFamily: "monospace", fontSize: 14
  }
};