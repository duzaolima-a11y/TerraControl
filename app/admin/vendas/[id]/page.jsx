import AdminLayout from "../../../../components/AdminLayout";
import VendaDetalhes from "../../../../components/vendas/VendasDetalhes";
import { buscarVendaCompleta } from "../../../../lib/vendas/buscarVendaCompleta";
import { serializarPrisma } from "../../../../lib/utils/serializarPrisma";

export default async function VendaDetalhesPage({ params }) {
  const { id } = await params;

  const venda = await buscarVendaCompleta(id);
  const vendaSerializada = serializarPrisma(venda);

  return (
    <AdminLayout title="Detalhes da Venda">
      <VendaDetalhes venda={vendaSerializada} />
    </AdminLayout>
  );
}