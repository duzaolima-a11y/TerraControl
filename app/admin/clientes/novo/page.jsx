import AdminLayout from "../../../../components/AdminLayout";
import ClienteNovo from "../../../../components/clientes/ClienteNovo";

export default function ClienteNovoPage() {
  return (
    <AdminLayout title="Novo Cliente">
      <ClienteNovo />
    </AdminLayout>
  );
}