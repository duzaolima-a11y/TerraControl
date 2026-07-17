import AdminLayout from "../../../components/AdminLayout";
import ReservasPendentes from "../../../components/ReservasPendentes";

export default function ReservasPage() {
  return (
    <AdminLayout title="Reservas Pendentes">
      <ReservasPendentes />
    </AdminLayout>
  );
}
