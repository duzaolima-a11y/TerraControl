import AdminLayout from "../../../../../components/AdminLayout";
import VendaEditar from "../../../../../components/vendas/VendaEditar";

export default async function VendaEditarPage({ params }) {
  const { id } = await params;

  return (
    <AdminLayout title="Editar Venda">
      <VendaEditar id={id} />
    </AdminLayout>
  );
}