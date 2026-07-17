import AdminLayout from "../../../../../components/AdminLayout";
import ClienteEditar from "../../../../../components/clientes/ClienteEditar";

export default async function ClienteEditarPage({ params }) {
  const { id } = await params;

  return (
    <AdminLayout title="Editar Cliente">
      <ClienteEditar id={id} />
    </AdminLayout>
  );
}