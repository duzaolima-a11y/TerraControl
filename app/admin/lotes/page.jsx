import AdminLayout from "../../../components/AdminLayout";
import MapaLotes from "../../../components/MapaLotes";

export default function LotesPage() {
  return (
    <AdminLayout title="Mapa Administrativo">
      <MapaLotes modoInicial="admin" />
    </AdminLayout>
  );
}
