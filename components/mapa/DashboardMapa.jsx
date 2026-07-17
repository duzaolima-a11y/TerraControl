import CardResumo from "./CardResumo";
import { cores, styles } from "./styles";

export default function DashboardMapa({ resumo }) {
  return (
    <section style={styles.dashboard}>
      <CardResumo titulo="Total" valor={resumo.total} cor="#111827" />
      <CardResumo titulo="Disponíveis" valor={resumo.disponiveis} cor={cores.disponivel} />
      <CardResumo titulo="Vendidos" valor={resumo.vendidos} cor={cores.vendido} />
      <CardResumo titulo="Reservados" valor={resumo.reservados} cor={cores.reservado} />
      <CardResumo titulo="Bloqueados" valor={resumo.bloqueados} cor={cores.bloqueado} />
    </section>
  );
}
