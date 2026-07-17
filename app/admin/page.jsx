import AdminLayout from "../../components/AdminLayout";
import DashboardExecutivo from "../../components/dashboard/DashboardExecutivo";
import { buscarDashboardExecutivo } from "../../lib/dashboard/buscarDashboardExecutivo";
import { serializarPrisma } from "../../lib/utils/serializarPrisma";

export default async function AdminPage() {
  const dados = await buscarDashboardExecutivo();
  const dadosSerializados = serializarPrisma(dados);

  return (
    <AdminLayout title="Dashboard">
      <DashboardExecutivo dados={dadosSerializados} />
    </AdminLayout>
  );
}
