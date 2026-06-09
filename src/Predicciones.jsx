// Predicciones.jsx
import { useMemo, useState } from "react";
import { grupos } from "./grupos";

export default function Predicciones({ initial = {}, onSave, onBack }) {
  const equipos = useMemo(() => {
    return grupos.flatMap(g => g.equipos);
  }, []);

  const [form, setForm] = useState({
    maxGoleador: initial.maxGoleador || "",
    mejorJugador: initial.mejorJugador || "",
    maxAsistente: initial.maxAsistente || "",
    equipoMasGoleador: initial.equipoMasGoleador || "",
    equipoMasGoleado: initial.equipoMasGoleado || "",
    equipoMenosGoleado: initial.equipoMenosGoleado || "",
    primeraRoja: initial.primeraRoja || "",
    primerAutogol: initial.primerAutogol || "",
    primerGoleadorTorneo: initial.primerGoleadorTorneo || "",
    campeon: initial.campeon || ""
  });

  const handleText = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));
  const handleSelect = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const submit = () => {
    // validación mínima: al menos rellenar algo
    onSave(form);
  };

  return (
    <div style={styles.card}>
      <h2 style={{ textAlign: "center" }}>📋 Predicciones Mundial 2026</h2>

      <section style={styles.section}>
        <h3 style={styles.h3}>Predicciones por jugador (escribe el nombre)</h3>

        <label style={styles.label}>Máximo goleador</label>
        <input value={form.maxGoleador} onChange={handleText("maxGoleador")} style={styles.input} placeholder="Ej: Lionel Messi" />

        <label style={styles.label}>Mejor jugador del torneo</label>
        <input value={form.mejorJugador} onChange={handleText("mejorJugador")} style={styles.input} placeholder="Ej: Kylian Mbappé" />

        <label style={styles.label}>Máximo asistente</label>
        <input value={form.maxAsistente} onChange={handleText("maxAsistente")} style={styles.input} placeholder="Ej: Kevin De Bruyne" />

        <label style={styles.label}>Primer goleador del torneo (jugador)</label>
        <input value={form.primerGoleadorTorneo} onChange={handleText("primerGoleadorTorneo")} style={styles.input} placeholder="Ej: Jugador X" />
      </section>

      <section style={styles.section}>
        <h3 style={styles.h3}>Predicciones por equipo (selecciona)</h3>

        <label style={styles.label}>Equipo más goleador</label>
        <select value={form.equipoMasGoleador} onChange={handleSelect("equipoMasGoleador")} style={styles.select}>
          <option value="">-- Elige un equipo --</option>
          {equipos.map(e => <option key={e} value={e}>{e}</option>)}
        </select>

        <label style={styles.label}>Equipo más goleado</label>
        <select value={form.equipoMasGoleado} onChange={handleSelect("equipoMasGoleado")} style={styles.select}>
          <option value="">-- Elige un equipo --</option>
          {equipos.map(e => <option key={e} value={e}>{e}</option>)}
        </select>

        <label style={styles.label}>Equipo menos goleado</label>
        <select value={form.equipoMenosGoleado} onChange={handleSelect("equipoMenosGoleado")} style={styles.select}>
          <option value="">-- Elige un equipo --</option>
          {equipos.map(e => <option key={e} value={e}>{e}</option>)}
        </select>

        <label style={styles.label}>Equipo que recibe la primera roja</label>
        <select value={form.primeraRoja} onChange={handleSelect("primeraRoja")} style={styles.select}>
          <option value="">-- Elige un equipo --</option>
          {equipos.map(e => <option key={e} value={e}>{e}</option>)}
        </select>

        <label style={styles.label}>Equipo que marca el primer autogol</label>
        <select value={form.primerAutogol} onChange={handleSelect("primerAutogol")} style={styles.select}>
          <option value="">-- Elige un equipo --</option>
          {equipos.map(e => <option key={e} value={e}>{e}</option>)}
        </select>

        <label style={styles.label}>Campeón del Mundial (extra sugerida)</label>
        <select value={form.campeon} onChange={handleSelect("campeon")} style={styles.select}>
          <option value="">-- Elige un equipo --</option>
          {equipos.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </section>

      <div style={styles.actions}>
        <button onClick={onBack} style={styles.btnSecondary}>← Volver</button>
        <button onClick={submit} style={styles.btnPrimary}>Guardar predicciones</button>
      </div>
    </div>
  );
}

const styles = {
  card: { maxWidth: 900, margin: "20px auto", background: "rgba(0,0,0,0.8)", padding: 22, borderRadius: 12, color: "white" },
  section: { marginBottom: 18 },
  h3: { marginBottom: 8 },
  label: { display: "block", marginTop: 10, marginBottom: 6, opacity: 0.9 },
  input: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #333", background: "#0f1720", color: "white" },
  select: { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #333", background: "#0f1720", color: "white" },
  actions: { display: "flex", justifyContent: "space-between", marginTop: 18 },
  btnPrimary: { background: "#f59e0b", color: "#000", padding: "10px 18px", borderRadius: 8, border: "none", cursor: "pointer" },
  btnSecondary: { background: "#111827", color: "white", padding: "10px 18px", borderRadius: 8, border: "1px solid #333", cursor: "pointer" }
};