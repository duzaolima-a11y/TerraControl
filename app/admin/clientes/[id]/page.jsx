import AdminLayout from "../../../../components/AdminLayout";
import ClienteDetalhes from "../../../../components/clientes/ClienteDetalhes";
import { buscarClienteCompleto } from "../../../../lib/clientes/buscarClienteCompleto";
import { serializarPrisma } from "../../../../lib/utils/serializarPrisma";

export default async function ClienteDetalhesPage({ params }) {
  const { id } = await params;

  const cliente = await buscarClienteCompleto(id);
  const clienteSerializado = serializarPrisma(cliente);

  return (
    <AdminLayout title="Cliente">
      <ClienteDetalhes cliente={clienteSerializado} />
    </AdminLayout>
  );
}