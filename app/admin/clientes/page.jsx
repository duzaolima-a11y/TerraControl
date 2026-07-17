import AdminLayout from "../../../components/AdminLayout";
import ClientesLista from "../../../components/clientes/ClientesLista";

export default function ClientesPage() {
  return (
    <AdminLayout title="Clientes">
      <ClientesLista />
    </AdminLayout>
  );
}