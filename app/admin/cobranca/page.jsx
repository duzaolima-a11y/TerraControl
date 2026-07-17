import AdminLayout from "../../../components/AdminLayout";
import CentralCobranca from "../../../components/financeiro/CentralCobranca";
import { buscarCentralCobranca } from "../../../lib/financeiro/buscarCentralCobranca";
import { serializarPrisma } from "../../../lib/utils/serializarPrisma";

export default async function CobrancaPage() {
  const parcelas = await buscarCentralCobranca();
  const parcelasSerializadas = serializarPrisma(parcelas);

  return (
    <AdminLayout title="Central de Cobrança">
      <CentralCobranca parcelas={parcelasSerializadas} />
    </AdminLayout>
  );
}