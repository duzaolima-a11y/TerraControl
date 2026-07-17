import AdminLayout from "../../../components/AdminLayout";
import VendasLista from "../../../components/vendas/VendasLista";

export default function VendasPage() {
  return (
    <AdminLayout title="Vendas">
      <VendasLista />
    </AdminLayout>
  );
}